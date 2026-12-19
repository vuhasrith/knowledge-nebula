// Mastery per topic (Plan 11.5): combines what the learner has done on this device, no AI.
//  q: interview questions of the topic, each counted by its current FSRS recall (0 if never practised)
//  t: test answers for the topic (ledger challenges and mock exam questions), share right
//  k: architect cases of the topic, share answered with the best-fit option
// m = weighted mean (q 3, t 1, k 1) of the parts that apply; null when nothing was done or visited.
export const LEVELS = ['Not started', 'Started', 'Learning', 'Strong', 'Mastered'];
export const level = (m) => (m == null ? 0 : m < 0.25 ? 1 : m < 0.6 ? 2 : m < 0.85 ? 3 : 4);

/** bank [{id,n}], IVS {id:state}, recall(state)->0..1|null, tests/cases {node:[n,good]}, seen Set of visited ids. */
export function topics(nodeIds, { bank = [], IVS = {}, recall = () => null, tests = {}, cases = {}, seen = new Set() } = {}) {
  const out = {};
  for (const id of nodeIds) out[id] = { q: { n: 0, practised: 0, rec: 0 }, t: { n: 0, ok: 0 }, k: { n: 0, best: 0 }, seen: seen.has(id), m: null };
  for (const b of bank) {
    const o = out[b.n]; if (!o) continue;
    o.q.n++;
    const st = IVS[b.id];
    if (st) { const r = recall(st); o.q.practised++; o.q.rec += r == null ? 0 : r; }
  }
  for (const [id, [n, ok]] of Object.entries(tests || {})) if (out[id] && n > 0) { out[id].t.n += n; out[id].t.ok += Math.min(ok, n); }
  for (const [id, [n, best]] of Object.entries(cases || {})) if (out[id] && n > 0) { out[id].k.n += n; out[id].k.best += Math.min(best, n); }
  for (const o of Object.values(out)) {
    const parts = [];
    if (o.q.n && (o.q.practised || o.t.n || o.k.n)) parts.push([o.q.rec / o.q.n, 3]);
    if (o.t.n) parts.push([o.t.ok / o.t.n, 1]);
    if (o.k.n) parts.push([o.k.best / o.k.n, 1]);
    const w = parts.reduce((a, p) => a + p[1], 0);
    o.m = w ? parts.reduce((a, p) => a + p[0] * p[1], 0) / w : o.seen ? 0 : null;
    o.lv = level(o.m);
  }
  return out;
}

/** Average mastery of a set of topics (topics not started count as 0). */
export function average(stats, ids) {
  const xs = ids.filter((i) => stats[i]);
  return xs.length ? xs.reduce((a, i) => a + (stats[i].m || 0), 0) / xs.length : 0;
}

/** Topics with practice data, weakest first. */
export function weakest(stats, k = 5) {
  return Object.entries(stats).filter(([, o]) => o.q.practised || o.t.n || o.k.n).sort((a, b) => a[1].m - b[1].m).slice(0, k).map(([id]) => id);
}

/** Add one result to a {node:[n,good]} tally. */
export function tally(T, node, good) { const r = (T[node] = T[node] || [0, 0]); r[0]++; if (good) r[1]++; return T; }
