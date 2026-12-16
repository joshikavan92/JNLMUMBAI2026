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
