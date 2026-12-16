import { C, card, s, Dot, Ring, Head, Foot, guard, pctColor, parseJSON } from "./lib/theme.jsx";

// ── Position on screen ─────────────────────────
export const className = card("top: 40px; left: 1080px;");
export const command = "./JamfDeck.widget/bin/jamf.sh security";
export const refreshFrequency = 30 * 60 * 1000; // 30 min

const num = (x) => parseFloat(String(x || "0").replace("%", "")) || 0;

export const render = ({ output, error }) => {
  const res = parseJSON(output);
  const g = guard(res, error, "Security posture");
  if (g) return g;

  const sum = (res.data.find((r) => r.section === "summary") || {}).data || {};
  const devices = res.data.filter((r) => r.section === "device");
  const rings = [
    ["FileVault", num(sum.filevault_encrypted_pct)],
    ["Firewall", num(sum.firewall_enabled_pct)],
    ["Gatekeeper", num(sum.gatekeeper_enabled_pct)],
    ["SIP", num(sum.sip_enabled_pct)],
  ];
  const score = Math.round(rings.reduce((a, [, p]) => a + p, 0) / rings.length);

  // devices with known-bad settings (empty values = not reported, not counted)
  const risky = devices
    .map((d) => ({
      name: d.name,
      issues: [
        d.filevault === "UNENCRYPTED" && "FV",
        d.firewall === false && "FW",
        d.sip && d.sip !== "ENABLED" && "SIP",
        d.gatekeeper === "DISABLED" && "GK",
      ].filter(Boolean),
    }))
    .filter((d) => d.issues.length)
    .sort((a, b) => b.issues.length - a.issues.length);

  return (
    <div>
      <Head title="Security Posture" dot={pctColor(score)} right={`${sum.total_devices || 0} Macs`} url={res.url} path="computers.html" />

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 14 }}>
        <div className={s.big} style={{ color: pctColor(score) }}>{score}</div>
        <div className={s.sub}>posture score / 100</div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {rings.map(([l, p]) => <Ring label={l} pct={p} color={pctColor(p)} />)}
      </div>

      {risky.length > 0 && <div className={s.divider} />}
      {risky.length > 0 && <div className={s.sub} style={{ marginBottom: 4 }}>{risky.length} Macs with a setting off</div>}
      {risky.slice(0, 4).map((d) => (
        <div className={s.row} style={{ padding: "3px 0" }}>
          <span style={{ display: "flex", gap: 7, alignItems: "center", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", maxWidth: 170 }}>
            <Dot color={d.issues.length > 1 ? C.red : C.amber} /> {d.name}
          </span>
          <span style={{ display: "flex", gap: 4 }}>
            {d.issues.map((i) => (
              <span style={{ fontSize: 9, fontWeight: 600, padding: "2px 5px", borderRadius: 5, background: "rgba(248,113,113,0.16)", color: C.red }}>{i}</span>
            ))}
          </span>
        </div>
      ))}

      <Foot res={res} />
    </div>
  );
};
