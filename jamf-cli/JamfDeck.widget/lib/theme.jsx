import { css, run } from "uebersicht";

// Open a Jamf Pro page in the default browser (url comes from the active jamf-cli profile)
export const openJamf = (base, path = "") => {
  if (base && /^https:\/\/[\w.-]+(:\d+)?$/.test(base)) run(`open '${base}/${path}'`);
};

// Card header: title on the left (clickable when a link is given), detail on the right
export const Head = ({ title, dot, right, url, path }) => (
  <div className={s.head}>
    <div className={s.title} style={{ cursor: url ? "pointer" : "default" }} onClick={() => openJamf(url, path)}>
      {dot && <Dot color={dot} pulse />} {title}{url ? <span style={{ opacity: 0.5 }}>↗</span> : null}
    </div>
    <div className={s.sub}>{right}</div>
  </div>
);

// Progress ring with the percentage in the middle
export const Ring = ({ pct, color, label, size = 58 }) => {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return (
    <div style={{ textAlign: "center", width: size + 6 }}>
      <svg width={size} height={size} style={{ display: "block", margin: "0 auto" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.10)" strokeWidth="6" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="6" fill="none" strokeLinecap="round"
          strokeDasharray={`${(Math.max(0, Math.min(100, pct)) / 100) * c} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`} />
        <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle" fill="rgba(255,255,255,0.92)"
          style={{ fontSize: 13, fontWeight: 600 }}>{Math.round(pct)}%</text>
      </svg>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.55)", marginTop: 5 }}>{label}</div>
    </div>
  );
};

// Shared footer
export const Foot = ({ res }) => (
  <div className={s.foot}>
    <span>{res.stale ? "⚠︎ offline — cached" : "live"}</span>
    <span>updated {ago(res.at)}</span>
  </div>
);

// Shared guard: returns an element to render early, or null when data is ready
export const guard = (res, error, name) => {
  if (error || !res) return <div className={s.err}>{name}: loading…</div>;
  if (res.error) return <div className={s.err}>⚠︎ {name}: {res.error}</div>;
  return null;
};

export const pctColor = (p) => (p >= 90 ? C.green : p >= 60 ? C.amber : C.red);

// Shared look for every JamfDeck card. Files in lib/ are not loaded as widgets.
export const C = {
  text: "rgba(255,255,255,0.92)",
  dim: "rgba(255,255,255,0.55)",
  faint: "rgba(255,255,255,0.10)",
  green: "#34d399",
  amber: "#fbbf24",
  red: "#f87171",
  blue: "#60a5fa",
  violet: "#a78bfa",
};

export const card = (pos) => `
  position: absolute;
  ${pos}
  width: 320px;
  box-sizing: border-box;
  padding: 16px 18px 14px;
  border-radius: 20px;
  background: rgba(22, 24, 32, 0.58);
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  backdrop-filter: blur(24px) saturate(160%);
  border: 1px solid rgba(255,255,255,0.09);
  box-shadow: 0 12px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06);
  color: ${C.text};
  font-family: -apple-system, "SF Pro Text", "Helvetica Neue", sans-serif;
  font-size: 12px;
  -webkit-font-smoothing: antialiased;
  -webkit-user-select: none; user-select: none;
  font-variant-numeric: tabular-nums;
`;

export const s = {
  head: css`display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;`,
  title: css`font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:${C.dim};display:flex;align-items:center;gap:7px;`,
  sub: css`font-size:11px;color:${C.dim};`,
  big: css`font-size:30px;font-weight:600;letter-spacing:-.02em;line-height:1;`,
  label: css`font-size:11px;color:${C.dim};margin-top:4px;`,
  row: css`display:flex;align-items:center;justify-content:space-between;padding:5px 0;`,
  divider: css`height:1px;background:${C.faint};margin:10px 0;`,
  foot: css`margin-top:10px;font-size:10px;color:${C.dim};display:flex;justify-content:space-between;`,
  err: css`color:${C.amber};font-size:11px;line-height:1.4;`,
  mono: css`font-family:"SF Mono",Menlo,monospace;font-size:11px;`,
};

export const Dot = ({ color, pulse }) => (
  <span
    style={{
      width: 7, height: 7, borderRadius: 4, background: color, display: "inline-block",
      boxShadow: `0 0 ${pulse ? 8 : 0}px ${color}`,
    }}
  />
);

export const Bar = ({ pct, color, h = 6 }) => (
  <div style={{ height: h, borderRadius: h, background: C.faint, overflow: "hidden", flex: 1 }}>
    <div style={{ width: `${Math.max(2, Math.min(100, pct))}%`, height: "100%", borderRadius: h, background: color }} />
  </div>
);

export const ago = (sec) => {
  const d = Math.max(0, Math.round(Date.now() / 1000 - sec));
  if (d < 60) return "just now";
  if (d < 3600) return `${Math.round(d / 60)}m ago`;
  if (d < 86400) return `${Math.round(d / 3600)}h ago`;
  return `${Math.round(d / 86400)}d ago`;
};

export const parseJSON = (output) => {
  try { return JSON.parse(output); } catch (e) { return null; }
};
