#!/bin/bash
# Usage: jamf.sh <mode>
#   overview | os | security | checkin | patch | health
# Prints {"stale":bool,"at":epoch,"url":"https://…","data":…} from jamf-cli.
# On failure, falls back to the last good result so widgets keep working offline.
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/go/bin:$HOME/.local/bin:/usr/bin:/bin:$PATH"
DIR="$(cd "$(dirname "$0")/.." && pwd)"
source "$DIR/config.sh"
CACHE="$HOME/Library/Caches/JamfDeck"; mkdir -p "$CACHE"
MODE="$1"

if ! command -v jamf-cli >/dev/null 2>&1; then
  echo '{"error":"jamf-cli not found. Install: brew install Jamf-Concepts/tap/jamf-cli"}'; exit 0
fi

PFLAG=(); [ -n "$JAMF_PROFILE" ] && PFLAG=(--profile "$JAMF_PROFILE")
J() { jamf-cli "${PFLAG[@]}" "$@" -o json --no-input --no-hints --no-update-check; }

# Jamf Pro URL of the active profile (for click-through links), cached for a day
URLF="$CACHE/url.${JAMF_PROFILE:-default}"
if [ ! -s "$URLF" ] || [ -n "$(find "$URLF" -mtime +1 2>/dev/null)" ]; then
  jamf-cli config list -o json 2>/dev/null | /usr/bin/osascript -l JavaScript -e '
    function run(a){ const p=JSON.parse(a[0]); const want=a[1];
      const x=p.find(r=> want ? r.name===want : r.default) || p[0] || {}; return x.url||""; }' \
    "$(jamf-cli config list -o json 2>/dev/null)" "$JAMF_PROFILE" > "$URLF" 2>/dev/null
fi
URL="$(tr -d '\n"' < "$URLF")"

fetch() {
  case "$MODE" in
    overview) J pro overview ;;
    os)       J pro report inventory-summary ;;
    security) J pro report security ;;
    checkin)  J pro report device-compliance ;;
    patch)    J pro report patch-status ;;
    health)   # four reports in parallel, merged into one object
      T="$(mktemp -d)"
      for r in profile-status app-status policy-status update-status; do J pro report "$r" > "$T/$r" 2>/dev/null & done; wait
      for r in profile-status app-status policy-status update-status; do [ "$(head -c1 "$T/$r")" = "[" ] || echo "[]" > "$T/$r"; done
      printf '[{"profiles":%s,"apps":%s,"policies":%s,"updates":%s}]' \
        "$(cat "$T/profile-status")" "$(cat "$T/app-status")" "$(cat "$T/policy-status")" "$(cat "$T/update-status")"
      rm -rf "$T" ;;
    *) return 1 ;;
  esac
}

OUT="$(fetch 2>"$CACHE/$MODE.err")"
if [ $? -eq 0 ] && [ "${OUT:0:1}" = "[" ]; then
  printf '%s' "$OUT" > "$CACHE/$MODE.json"
  printf '{"stale":false,"at":%s,"url":"%s","data":%s}' "$(date +%s)" "$URL" "$OUT"
elif [ -s "$CACHE/$MODE.json" ]; then
  printf '{"stale":true,"at":%s,"url":"%s","data":%s}' "$(stat -f %m "$CACHE/$MODE.json")" "$URL" "$(cat "$CACHE/$MODE.json")"
else
  MSG="$(head -c 300 "$CACHE/$MODE.err" | tr -d '"\\\n')"
  printf '{"error":"jamf-cli failed: %s"}' "${MSG:-no output — run: jamf-cli doctor}"
fi
