// Process twin: one set of inputs runs through every stage of an end-to-end process.
import { evalX, XF } from './core.js';
const lineVals = (e, V) => e.lines.map((l) => [l[0], l[1] ? XF.round(evalX(l[1], V)) : 0, l[2] ? XF.round(evalX(l[2], V)) : 0])
  .map((l) => (l[1] < 0 ? [l[0], 0, -l[1]] : l[2] < 0 ? [l[0], -l[2], 0] : l)).filter((l) => l[1] || l[2]);
export const defaults = (tw) => Object.fromEntries(tw.inputs.map((i) => [i.k, i.v]));
/** { V, stages: [{ stage, ents: [{ i, when, lines }], bal: {acct: balance after this stage} }], bal, docs } */
export function run(tw, V0) {
  const V = { ...defaults(tw), ...V0 };
  (tw.vars || []).forEach(([k, f]) => { V[k] = evalX(f, V); });
  const bal = {}; let docs = 0;
  const stages = tw.stages.map((s) => {
    const ents = [];
    for (const i of s.e) {
      const e = tw.entries[i]; if (e.if && !evalX(e.if, V)) continue;
      const lines = lineVals(e, V); if (!lines.length) continue;
      for (const [a, dr, cr] of lines) bal[a] = XF.round((bal[a] || 0) + dr - cr);
      ents.push({ i, when: e.when, lines }); docs++;
    }
    return { stage: s, ents, bal: { ...bal } };
  });
  return { V, stages, bal, docs };
}
/** accounts whose balance is not zero at the end, in first-posted order */
export const open = (r) => Object.entries(r.bal).filter(([, b]) => Math.abs(b) >= 0.005);
/** revenue minus cost of goods sold, when the twin has both accounts */
export function margin(r) {
  const rev = -(r.bal['Revenue'] || 0), cogs = r.bal['Cost of goods sold'] || 0;
  return 'Revenue' in r.bal && 'Cost of goods sold' in r.bal ? { rev, cogs, m: XF.round(rev - cogs) } : null;
}
/** sanity warnings on inputs (data rule: you cannot sell more than you received) */
export function warnings(tw, V) {
  const w = [];
  if ('sq' in V && 'qty' in V && V.sq > V.qty) w.push('You sell more than you bought: stock would go negative.');
  if ('sq' in V && 'q' in V && V.sq > V.q) w.push('You sell more than production received: stock would go negative.');
  return w;
}
