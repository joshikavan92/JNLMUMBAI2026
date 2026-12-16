import { C, card, s, Dot, Head, Foot, guard, pctColor, parseJSON } from "./lib/theme.jsx";

// ── Position on screen ─────────────────────────
export const className = card("top: 520px; left: 400px;");
export const command = "./JamfDeck.widget/bin/jamf.sh checkin";
export const refreshFrequency = 15 * 60 * 1000; // 15 min

const BUCKETS = [
  { key: "day", label: "< 24 h", color: C.green, test: (d) => d <= 1 },
  { key: "week", label: "< 7 d", color: C.blue, test: (d) => d <= 7 },
  { key: "month", label: "< 30 d", color: C.amber, test: (d) => d <= 30 },
  { key: "old", label: "30 d +", color: C.red, test: () => true },
];
const fmtDays = (d) => (d >= 365 ? `${(d / 365).toFixed(1)}y` : `${d}d`);

export const render = ({ output, error }) => {
  const res = parseJSON(output);
  const g = guard(res, error, "Check-in health");
  if (g) return g;

  const rows = res.data;
  const counts = { day: 0, week: 0, month: 0, old: 0, never: 0 };
  rows.forEach((r) => {
    const d = parseInt(r.days_since_contact, 10);
    if (isNaN(d)) return counts.never++;
    counts[BUCKETS.find((b) => b.test(d)).key]++;
  });
  const total = rows.length || 1;
  const healthy = Math.round(((counts.day + counts.week) / total) * 100);
  const silent = rows
    .filter((r) => r.managed && !isNaN(parseInt(r.days_since_contact, 10)))
    .sort((a, b) => parseInt(b.days_since_contact, 10) - parseInt(a.days_since_contact, 10))
    .slice(0, 4);

  const segs = [...BUCKETS.map((b) => ({ ...b, n: counts[b.key] })), { key: "never", label: "never", color: "rgba(255,255,255,0.3)", n: counts.never }];

  return (
    <div>
      <Head title="Check-in Health" dot={pctColor(healthy)} right={`${rows.length} Macs`} url={res.url} path="computers.html" />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div className={s.big}>{counts.day}</div>
          <div className={s.label}>checked in today</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className={s.big} style={{ color: pctColor(healthy) }}>{healthy}%</div>
          <div className={s.label}>seen this week</div>
        </div>
      </div>

      <div style={{ display: "flex", height: 10, borderRadius: 5, overflow: "hidden", margin: "14px 0 8px", gap: 2 }}>
        {segs.filter((x) => x.n).map((x) => <div style={{ flex: x.n, background: x.color }} />)}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        {segs.map((x) => (
          <div style={{ display: "flex", gap: 5, alignItems: "center", fontSize: 10, color: C.dim }}>
            <Dot color={x.color} /> {x.label} <b style={{ color: C.text }}>{x.n}</b>
          </div>
        ))}
      </div>

      {silent.length > 0 && <div className={s.divider} />}
      {silent.length > 0 && <div className={s.sub} style={{ marginBottom: 4 }}>Longest silent (managed)</div>}
      {silent.map((r) => (
        <div className={s.row} style={{ padding: "3px 0" }}>
          <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", maxWidth: 200 }}>{r.name}</span>
          <span style={{ color: parseInt(r.days_since_contact, 10) > 30 ? C.red : C.amber }}>{fmtDays(parseInt(r.days_since_contact, 10))}</span>
        </div>
      ))}

      <Foot res={res} />
    </div>
  );
};
