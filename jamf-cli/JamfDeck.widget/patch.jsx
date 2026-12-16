import { C, card, s, Bar, Head, Foot, guard, pctColor, parseJSON } from "./lib/theme.jsx";

// ── Position on screen ─────────────────────────
export const className = card("top: 520px; left: 740px;");
export const command = "./JamfDeck.widget/bin/jamf.sh patch";
export const refreshFrequency = 60 * 60 * 1000; // 1 h (slowest report)

export const render = ({ output, error }) => {
  const res = parseJSON(output);
  const g = guard(res, error, "Patch radar");
  if (g) return g;

  // keep titles that are installed somewhere; merge duplicate titles
  const byTitle = {};
  res.data.filter((t) => t.total > 0).forEach((t) => {
    const cur = byTitle[t.title];
    if (!cur || t.total > cur.total) byTitle[t.title] = t;
  });
  const titles = Object.values(byTitle);
  const installs = titles.reduce((a, t) => a + t.total, 0);
  const current = titles.reduce((a, t) => a + t.on_latest, 0);
  const pct = installs ? Math.round((current / installs) * 100) : 100;
  const behind = installs - current;
  const worst = titles.slice().sort((a, b) => b.on_other - a.on_other || a.on_latest - b.on_latest).slice(0, 6);
  const tracked = res.data.length;

  return (
    <div>
      <Head title="Patch Radar" dot={pctColor(pct)} right={`${titles.length} of ${tracked} titles in use`} url={res.url} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div className={s.big} style={{ color: pctColor(pct) }}>{pct}%</div>
          <div className={s.label}>installs on latest</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className={s.big} style={{ color: behind ? C.amber : C.green }}>{behind}</div>
          <div className={s.label}>installs behind</div>
        </div>
      </div>

      <div className={s.divider} />
      {worst.map((t) => {
        const p = t.total ? (t.on_latest / t.total) * 100 : 0;
        return (
          <div style={{ padding: "4px 0" }}>
            <div className={s.row} style={{ padding: 0 }}>
              <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", maxWidth: 190 }}>{t.title}</span>
              <span className={s.sub}>{t.on_latest}/{t.total}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 3 }}>
              <Bar pct={p} color={pctColor(p)} h={4} />
              <span style={{ fontSize: 9, color: C.dim, width: 92, textAlign: "right", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{t.latest}</span>
            </div>
          </div>
        );
      })}

      <Foot res={res} />
    </div>
  );
};
