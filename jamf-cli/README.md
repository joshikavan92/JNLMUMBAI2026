<p align="center"><img width="96" alt="jamf-cli" src="../Images/icons/jamf-cli.png"></p>

<h1 align="center">jamf-cli and desktop widgets</h1>

<p align="center">
  The commands from the JNL Mumbai 2026 session, and how to turn them into live widgets on your Mac desktop.
</p>

<p align="center">
  <a href="#jamfdeck-the-widgets-from-the-session">JamfDeck</a> ·
  <a href="#set-up-jamf-cli">Set up</a> ·
  <a href="#commands-from-the-session">Commands</a> ·
  <a href="#build-your-own-widget">Build a widget</a> ·
  <a href="#troubleshooting">Troubleshooting</a> ·
  <a href="../README.md">← Back to the session page</a>
</p>

## JamfDeck: the widgets from the session

<p align="center"><img width="860" alt="Six JamfDeck widgets on a desktop, showing sample data" src="../Images/jamfdeck-preview.png"></p>
<p align="center"><sub>Sample data, not a real fleet.</sub></p>

| Widget | jamf-cli command | Refresh |
|---|---|---|
| [Jamf Pro fleet](JamfDeck.widget/fleet.jsx) | `pro overview` | 10 min |
| [macOS versions](JamfDeck.widget/os.jsx) | `pro report inventory-summary` | 30 min |
| [Security posture](JamfDeck.widget/security.jsx) | `pro report security` | 30 min |
| [Check-in health](JamfDeck.widget/checkin.jsx) | `pro report device-compliance` | 15 min |
| [Patch radar](JamfDeck.widget/patch.jsx) | `pro report patch-status` | 1 h |
| [Deployment health](JamfDeck.widget/health.jsx) | `pro report profile-status`, `app-status`, `policy-status`, `update-status` | 20 min |

### Install

First [set up jamf-cli](#set-up-jamf-cli) and [install Übersicht](#build-your-own-widget) (step 1), then:

```bash
git clone https://github.com/joshikavan92/JNLMUMBAI2026.git
bash JNLMUMBAI2026/jamf-cli/JamfDeck.widget/install.sh
```

### How it fits together

| File | Purpose |
|---|---|
| [`bin/jamf.sh`](JamfDeck.widget/bin/jamf.sh) | Runs jamf-cli for every widget and saves the last good result |
| [`lib/theme.jsx`](JamfDeck.widget/lib/theme.jsx) | Shared colours, card style, rings and bars |
| [`config.sh`](JamfDeck.widget/config.sh) | Which jamf-cli profile to use |
| `*.jsx` | One file per widget |

If Jamf Pro can't be reached, the widgets show the last good result marked "offline — cached". That copy is stored on
your Mac in `~/Library/Caches/JamfDeck` and can include device names and serial numbers.

### Customise

The installed files are in `~/Library/Application Support/Übersicht/widgets/JamfDeck.widget`.

- **Use another tenant:** set `JAMF_PROFILE` in `config.sh`. `jamf-cli config list` shows your profiles.
- **Move a widget:** change `card("top: …; left: …;")` near the top of its `.jsx` file.
- **Remove a widget:** delete its `.jsx` file.
- **Change the colours:** edit `lib/theme.jsx`.

## Set up jamf-cli

[jamf-cli](https://github.com/Jamf-Concepts/jamf-cli) is the Jamf Concepts command line tool for Jamf Pro, Protect,
School and the Jamf Platform.

```bash
brew install Jamf-Concepts/tap/jamf-cli
jamf-cli pro setup --url https://YOURTENANT.jamfcloud.com
jamf-cli doctor
```

`pro setup` asks for an API client ID and secret (in Jamf Pro: **Settings > API roles and clients**) and stores them
in your Keychain. Everything on this page only reads data, so a read-only API role is enough.

## Commands from the session

**1. See the whole instance:** health, alerts, expiring tokens, inventory and object counts.

```bash
jamf-cli pro overview
```

**2. Check fleet security:** FileVault, Gatekeeper, SIP and firewall rates, plus the Macs that need attention.

```bash
jamf-cli pro report security -o table
```

**3. Look at one Mac:** hardware, OS, security, user, MDM commands and policy logs. Use a serial number, name or
Jamf Pro ID.

```bash
jamf-cli pro device YOUR_SERIAL
```

**4. Create an HTML fleet report** and open it in your browser.

```bash
report_dir="$(mktemp -d)" && jamf-cli dashboard --out-file "$report_dir/Jamf-Fleet.html" && open "$report_dir/Jamf-Fleet.html"
```

The report goes into a temporary folder. To keep it, use a path such as `--out-file ~/Desktop/Jamf-Fleet.html`.

> [!NOTE]
> The output can include device names, serial numbers and user details. Check it before you share it or present it.

## Build your own widget

[Übersicht](https://tracesof.net/uebersicht/) is a free app that runs a command on a schedule and draws the result on
your desktop. jamf-cli can print JSON, so the two fit together well:

```text
jamf-cli … -o json  →  Übersicht runs it on a timer  →  a small .jsx file draws the result
```

**Step 1. Install Übersicht** and open it once.

```bash
brew install --cask ubersicht
open -a "Übersicht"
```

**Step 2. Pick a command and look at its JSON.** This shows you which fields you can display.

```bash
jamf-cli pro report security -o json
```

The part we need looks like this:

```json
{ "section": "summary", "data": { "total_devices": 248, "filevault_encrypted_pct": "94.0%" } }
```

**Step 3. Create the widget file.** Save this as
`~/Library/Application Support/Übersicht/widgets/filevault.jsx`, or copy [examples/filevault.jsx](examples/filevault.jsx).

```jsx
// Smallest useful jamf-cli widget: FileVault coverage on your desktop.
// Copy to: ~/Library/Application Support/Übersicht/widgets/filevault.jsx

// 1. The command. Übersicht has a minimal PATH, so use the full path to jamf-cli.
//    (Intel Mac: /usr/local/bin/jamf-cli)
export const command =
  "/opt/homebrew/bin/jamf-cli pro report security -o json --no-input --no-hints --no-update-check";

// 2. How often to run it, in milliseconds (30 minutes).
export const refreshFrequency = 30 * 60 * 1000;

// 3. Where it sits and how it looks (plain CSS).
export const className = `
  top: 40px;
  left: 40px;
  width: 220px;
  padding: 18px;
  border-radius: 18px;
  background: rgba(22, 24, 32, 0.7);
  color: white;
  font-family: -apple-system, sans-serif;
`;

// 4. Turn the command's output into something to look at.
export const render = ({ output, error }) => {
  if (error) return <div>⚠︎ jamf-cli failed. Run: jamf-cli doctor</div>;
  if (!output) return <div>Loading…</div>;

  let rows;
  try { rows = JSON.parse(output); } catch (e) { return <div>⚠︎ Unexpected output</div>; }

  const summary = (rows.find((r) => r.section === "summary") || {}).data || {};
  return (
    <div>
      <div style={{ fontSize: 12, opacity: 0.6 }}>FileVault encrypted</div>
      <div style={{ fontSize: 40, fontWeight: 600 }}>{summary.filevault_encrypted_pct || "n/a"}</div>
      <div style={{ fontSize: 12, opacity: 0.6 }}>{summary.total_devices || 0} Macs</div>
    </div>
  );
};
```

Übersicht picks the file up when you save it. The first result appears once the command finishes.

**Step 4. Make it yours.** A widget has four parts:

| Export | What it does |
|---|---|
| `command` | The shell command to run |
| `refreshFrequency` | How often to run it, in milliseconds |
| `className` | CSS for position, size and style |
| `render` | Turns the output into what you see |

To show something else, change `command` and the fields you read in `render`. These also work well as widgets:

```bash
jamf-cli pro overview -o json
jamf-cli pro report inventory-summary -o json
jamf-cli pro report device-compliance -o json
jamf-cli pro report patch-status -o json
```

**Tips**

- Add `--no-input --no-hints --no-update-check`, so the command never waits for an answer and prints no extra messages.
- Every refresh calls your Jamf Pro server. 10 to 60 minutes is plenty for fleet data.
- Never put a client secret in a widget file. jamf-cli reads it from the Keychain.
- Use only reporting commands in widgets, because they run unattended.

## Troubleshooting

| Problem | Try this |
|---|---|
| Widget shows an error | Run `jamf-cli doctor` in Terminal |
| `jamf-cli: command not found` in your own widget | Use the full path. `which jamf-cli` shows it |
| Nothing appears | Check that Übersicht is running, then choose **Refresh All Widgets** from its menu bar icon |
| Widget is off screen | Lower the `left` and `top` values. JamfDeck needs a screen about 1,400 points wide |
| Clicking a widget does nothing | Check that widget interaction is turned on in Übersicht's preferences |

---

<p align="center"><sub>jamf-cli is a <a href="https://concepts.jamf.com">Jamf Concepts</a> project. Übersicht is a separate open source app, not made by Jamf.</sub></p>
