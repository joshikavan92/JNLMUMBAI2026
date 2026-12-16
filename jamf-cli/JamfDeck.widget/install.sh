#!/bin/bash
# JamfDeck installer. Run on any Mac:  bash install.sh
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/Library/Application Support/Übersicht/widgets/JamfDeck.widget"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

ok()   { printf "  \033[32m✓\033[0m %s\n" "$1"; }
warn() { printf "  \033[33m!\033[0m %s\n" "$1"; }

echo "JamfDeck: checking requirements"
if [ -d "/Applications/Übersicht.app" ]; then ok "Übersicht"
else warn "Übersicht missing → brew install --cask ubersicht"; fi

if command -v jamf-cli >/dev/null; then
  ok "jamf-cli $(jamf-cli --version | head -1 | awk '{print $2}')"
  if jamf-cli config list -o json 2>/dev/null | grep -q '"name"'; then ok "jamf-cli profile configured"
  else warn "No jamf-cli profile yet → run: jamf-cli pro setup --url https://YOURTENANT.jamfcloud.com"; fi
else
  warn "jamf-cli missing → brew install Jamf-Concepts/tap/jamf-cli"
fi

if [ "$SRC" != "$DEST" ]; then
  mkdir -p "$DEST/bin" "$DEST/lib"
  cp "$SRC"/*.jsx "$SRC/install.sh" "$DEST/"
  cp "$SRC"/bin/*.sh "$DEST/bin/"
  cp "$SRC"/lib/*.jsx "$DEST/lib/"
  [ -f "$DEST/config.sh" ] || cp "$SRC/config.sh" "$DEST/"   # keep this Mac's settings
fi
chmod +x "$DEST"/bin/*.sh "$DEST/install.sh"
ok "installed to $DEST"

open -a "Übersicht" 2>/dev/null && osascript -e 'tell application id "tracesOf.Uebersicht" to refresh' 2>/dev/null || true
echo "Done. Edit config.sh in that folder to pick a jamf-cli profile."
