import { C, card, s, Bar, ago, parseJSON } from "./lib/theme.jsx";

// ── Position on screen ─────────────────────────
export const className = card("top: 40px; left: 740px;");
export const command = "./JamfDeck.widget/bin/jamf.sh os";
export const refreshFrequency = 30 * 60 * 1000; // 30 min

const NAMES = { 27: "Golden Gate", 26: "Tahoe", 15: "Sequoia", 14: "Sonoma", 13: "Ventura", 12: "Monterey", 11: "Big Sur", 10: "Catalina or older" };

export const render = ({ output, error }) => {
  const res = parseJSON(output);
  if (error || !res) return <div className={s.err}>macOS versions: loading…</div>;
  if (res.error) return <div className={s.err}>⚠︎ {res.error}</div>;

  const byMajor = {};
  const byModel = {};
  let total = 0;
  for (const r of res.data) {
    const major = /^\d+/.test(r.os_version || "") ? parseInt(r.os_version, 10) : "?";
    byMajor[major] = (byMajor[major] || 0) + r.count;
    if (r.model && r.model !== "Unknown") byModel[r.model] = (byModel[r.model] || 0) + r.count;
    total += r.count;
  }
  const majors = Object.keys(byMajor).filter((k) => k !== "?").map(Number).sort((a, b) => b - a);
  const latest = majors[0] || 0;
  // N = latest major, N-1 previous release, N-2 still supported, older = out of support
  const rank = (mj) => majors.indexOf(mj);
  const hue = (mj) => [C.green, C.blue, C.amber][rank(mj)] || C.red;
  const onLatest = total ? Math.round(((byMajor[latest] || 0) / total) * 100) : 0;
  const outdated = majors.filter((mj) => rank(mj) > 2).reduce((a, mj) => a + byMajor[mj], 0);
  const models = Object.entries(byModel).sort((a, b) => b[1] - a[1]).slice(0, 3);

  return (
    <div>
      <div className={s.head}>
        <div className={s.title}>macOS Versions</div>
        <div className={s.sub}>{total} Macs</div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
        <div className={s.big} style={{ color: C.green }}>{onLatest}%</div>
        <div className={s.sub}>on macOS {latest} {NAMES[latest] || ""}</div>
      </div>
      {outdated > 0 && (
        <div style={{ color: C.red, fontSize: 11, marginTop: 6 }}>{outdated} Mac{outdated > 1 ? "s" : ""} on unsupported releases</div>
      )}

      <div className={s.divider} />
      {[...majors, ...(byMajor["?"] ? ["?"] : [])].map((mj) => (
        <div className={s.row} style={{ gap: 10 }}>
          <span style={{ width: 92, whiteSpace: "nowrap" }}>
            {mj === "?" ? "Unknown" : <span><b>{mj}</b> <span className={s.sub}>{NAMES[mj] || ""}</span></span>}
          </span>
          <Bar pct={(byMajor[mj] / total) * 100} color={mj === "?" ? C.dim : hue(mj)} />
          <span style={{ width: 22, textAlign: "right" }}>{byMajor[mj]}</span>
        </div>
      ))}

      {models.length > 0 && <div className={s.divider} />}
      {models.map(([name, c]) => (
        <div className={s.row} style={{ padding: "2px 0" }}>
          <span className={s.sub} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 250 }}>{name}</span>
          <span>{c}</span>
        </div>
      ))}

      <div className={s.foot}>
        <span>{res.stale ? "⚠︎ offline — cached" : "live"}</span>
        <span>updated {ago(res.at)}</span>
      </div>
    </div>
  );
};
