import { css } from "uebersicht";
import { C, card, s, Dot, Head, Foot, guard, openJamf, parseJSON } from "./lib/theme.jsx";

// ── Position on screen ─────────────────────────
export const className = card("top: 520px; left: 1080px;");
export const command = "./JamfDeck.widget/bin/jamf.sh health";
export const refreshFrequency = 20 * 60 * 1000; // 20 min

const tile = css`padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.05);cursor:pointer;`;
const first = (x) => (Array.isArray(x) && x[0]) || {};

const Tile = ({ n, label, sub, bad, onClick }) => (
  <div className={tile} onClick={onClick}>
    <div style={{ fontSize: 22, fontWeight: 600, color: n ? (bad ? C.red : C.amber) : C.green }}>{n}</div>
    <div className={s.label} style={{ marginTop: 2 }}>{label}</div>
    {sub && <div style={{ fontSize: 9, color: C.dim, marginTop: 2 }}>{sub}</div>}
  </div>
);

export const render = ({ output, error }) => {
  const res = parseJSON(output);
  const g = guard(res, error, "Deployment health");
  if (g) return g;

  const d = res.data[0] || {};
  const prof = first(d.profiles), apps = first(d.apps), pol = first(d.policies), upd = first(d.updates);
  const ps = prof.summary || {}, as = apps.summary || {}, pls = pol.summary || {};
  const planFailed = ((upd.plan_state_summary || []).find((x) => x.state === "PlanFailed") || {}).count || 0;
  const total = (ps.unique_profiles || 0) + (as.unique_apps || 0) + (pls.warnings || 0) + planFailed;

  const issues = [
    ...(prof.failures || []).map((f) => ({ kind: "Profile", name: f.name, err: f.top_error, bad: true })),
    ...(apps.failures || []).filter((f) => !(prof.failures || []).some((p) => p.id === f.id))
      .map((f) => ({ kind: "App", name: f.name, err: f.top_error, bad: true })),
    ...(pol.config_findings || []).filter((f) => f.severity === "warning")
      .map((f) => ({ kind: "Policy", name: f.policy, err: f.detail, bad: false })),
  ].slice(0, 4);

  return (
    <div>
      <Head title="Deployment Health" dot={total ? C.red : C.green} right={`last ${ps.days || 30} days`} url={res.url} path="policies.html" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <Tile n={ps.unique_profiles || 0} label="profiles failing" sub={`${ps.total_errors || 0} errors · ${ps.unique_devices || 0} devices`} bad
          onClick={() => openJamf(res.url, "OSXConfigurationProfiles.html")} />
        <Tile n={as.unique_apps || 0} label="app installs failing" sub={`${as.total_errors || 0} errors`} bad onClick={() => openJamf(res.url)} />
        <Tile n={pls.warnings || 0} label="policy warnings" sub={`${pls.enabled || 0}/${pls.total_policies || 0} enabled · ${pls.info || 0} tips`}
          onClick={() => openJamf(res.url, "policies.html")} />
        <Tile n={planFailed} label="OS update plans failed" sub={`${upd.plan_total || 0} plans total`} bad onClick={() => openJamf(res.url)} />
      </div>

      {issues.length > 0 && <div className={s.divider} />}
      {issues.map((i) => (
        <div style={{ padding: "4px 0" }}>
          <div style={{ display: "flex", gap: 7, alignItems: "center" }}>
            <Dot color={i.bad ? C.red : C.amber} />
            <span style={{ fontSize: 9, color: C.dim, textTransform: "uppercase", letterSpacing: ".06em" }}>{i.kind}</span>
            <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{i.name}</span>
          </div>
          <div style={{ fontSize: 10, color: C.dim, marginLeft: 14, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{i.err}</div>
        </div>
      ))}

      <Foot res={res} />
    </div>
  );
};
