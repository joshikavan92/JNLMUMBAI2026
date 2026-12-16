import { css } from "uebersicht";
import { C, card, s, Dot, Bar, ago, parseJSON } from "./lib/theme.jsx";

// ── Position on screen ─────────────────────────
export const className = card("top: 40px; left: 400px;");
export const command = "./JamfDeck.widget/bin/jamf.sh overview";
export const refreshFrequency = 10 * 60 * 1000; // 10 min

// overview rows with an empty "resource" continue the previous one
const index = (rows) => {
  const m = {};
  let last = null;
  for (const r of rows) {
    const key = r.resource || last;
    last = key;
    (m[key] = m[key] || []).push({ value: r.value, status: r.status, section: r.section });
  }
  return m;
};
const v = (m, k) => (m[k] && m[k][0] ? m[k][0].value : "");
const n = (m, k) => parseInt(v(m, k), 10) || 0;
const color = (st) => (st === "red" ? C.red : st === "yellow" || st === "amber" ? C.amber : C.green);

const tile = css`flex:1;padding:12px;border-radius:14px;background:rgba(255,255,255,0.05);`;
const trunc = css`overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:190px;text-align:right;`;

const Tile = ({ label, managed, unmanaged, hue }) => {
  const total = managed + unmanaged;
  return (
    <div className={tile}>
      <div className={s.big}>{managed}</div>
      <div className={s.label}>{label} managed</div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
        <Bar pct={total ? (managed / total) * 100 : 0} color={hue} />
        <span className={s.sub}>{unmanaged} un</span>
      </div>
    </div>
  );
};

export const render = ({ output, error }) => {
  const res = parseJSON(output);
  if (error || !res) return <div className={s.err}>Jamf Pro: loading…</div>;
  if (res.error) return <div className={s.err}>⚠︎ {res.error}</div>;

  const m = index(res.data);
  const host = v(m, "Server URL").replace(/^https?:\/\//, "").replace(/\.jamfcloud\.com.*/, "");
  const version = v(m, "Jamf Pro Version").split("-")[0];
  const alerts = (m["Alert Types"] || []).filter((a) => a.value);
  const healthy = v(m, "Health Status") === "ok" && alerts.length === 0;

  const certs = ["APNs Certificate", "ADE Token Expires", "VPP Token Expires", "ADE Sync Status", "Built-in CA Expires"]
    .flatMap((k) => (m[k] || []).filter((x) => x.value).map((x, i) => ({ k: i ? "" : k.replace(" Expires", ""), ...x })));

  const stats = [
    ["Policies", n(m, "Policies")],
    ["Profiles", n(m, "macOS Config Profiles") + n(m, "iOS Config Profiles")],
    ["Patch", n(m, "Patch Titles")],
    ["Smart grp", n(m, "Computer Smart Groups") + n(m, "Mobile Smart Groups")],
  ];

  return (
    <div>
      <div className={s.head}>
        <div className={s.title}>
          <Dot color={healthy ? C.green : C.red} pulse /> Jamf Pro
        </div>
        <div className={s.sub}>{host} · {version}</div>
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <Tile label="Computers" managed={n(m, "Managed Computers")} unmanaged={n(m, "Unmanaged Computers")} hue={C.blue} />
        <Tile label="Mobile" managed={n(m, "Managed Devices")} unmanaged={n(m, "Unmanaged Devices")} hue={C.violet} />
      </div>

      {alerts.length > 0 && (
        <div style={{ marginTop: 12, padding: "8px 10px", borderRadius: 12, background: "rgba(248,113,113,0.12)" }}>
          {alerts.map((a) => (
            <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "2px 0", color: C.red }}>
              <Dot color={C.red} /> {a.value}
            </div>
          ))}
        </div>
      )}

      <div className={s.divider} />
      {certs.map((c) => (
        <div className={s.row} style={{ padding: "3px 0" }}>
          <span className={s.sub}>{c.k}</span>
          <span className={trunc} style={{ color: c.status ? color(c.status) : C.text }}>{c.value}</span>
        </div>
      ))}

      <div className={s.divider} />
      <div style={{ display: "flex", justifyContent: "space-between", textAlign: "center" }}>
        {stats.map(([l, x]) => (
          <div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{x}</div>
            <div className={s.label} style={{ marginTop: 2 }}>{l}</div>
          </div>
        ))}
      </div>

      <div className={s.foot}>
        <span>{res.stale ? "⚠︎ offline — cached" : "live"}</span>
        <span>updated {ago(res.at)}</span>
      </div>
    </div>
  );
};
