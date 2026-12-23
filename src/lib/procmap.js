// Process map (process mining on the practice ledger). Each scenario run is a case, each posted document is an
// event, its step name is the activity. From that event log this builds a directly-follows graph (DFG) with
// counts, variants, rework (reversals) and a layered layout for an SVG drawing. Pure functions, no DOM.
export const START = '▶ Start', END = '■ End';

/** Cases from the ledger: [{ run, scn, title, acts: [activity], docs: [no], rev: bool }], optionally one scenario. */
export function cases(L, scn) {
  const by = new Map();
  for (const d of [...L.docs].sort((a, b) => a.t - b.t || a.no.localeCompare(b.no))) {
    if (scn && d.scn !== scn) continue;
    if (!by.has(d.run)) by.set(d.run, { run: d.run, scn: d.scn, title: d.title, acts: [], docs: [], rev: false });
    const c = by.get(d.run); c.acts.push(d.when); c.docs.push(d.no); if (d.rev) c.rev = true;
  }
  return [...by.values()];
}

/** The scenarios present in the ledger: [{ scn, title, cases }], most cases first. */
export function scenarios(L) {
  const m = new Map();
  for (const c of cases(L)) { const s = m.get(c.scn) || { scn: c.scn, title: c.title, cases: 0 }; s.cases++; m.set(c.scn, s); }
  return [...m.values()].sort((a, b) => b.cases - a.cases || a.title.localeCompare(b.title));
}

/** Directly-follows graph. minN hides edges followed by fewer cases (nodes left without edges are dropped too). */
export function dfg(C, minN = 1) {
  const nodes = new Map(), edges = new Map();
  const node = (a) => { if (!nodes.has(a)) nodes.set(a, { id: a, n: 0, cases: new Set() }); return nodes.get(a); };
  node(START); node(END);
  for (const c of C) {
    const seq = [START, ...c.acts, END];
    seq.forEach((a, i) => {
      const nd = node(a); nd.n++; nd.cases.add(c.run);
      if (i) { const k = seq[i - 1] + '\u0000' + a; const e = edges.get(k) || { from: seq[i - 1], to: a, n: 0 }; e.n++; edges.set(k, e); }
    });
  }
  let E = [...edges.values()].filter((e) => e.n >= minN);
  const keep = new Set([START, END]); E.forEach((e) => { keep.add(e.from); keep.add(e.to); });
  const N = [...nodes.values()].filter((n) => keep.has(n.id)).map((n) => ({ id: n.id, n: n.id === START || n.id === END ? C.length : n.n, cases: n.cases.size, rev: /^Reversal of /.test(n.id) }));
  E = E.sort((a, b) => b.n - a.n);
  return { nodes: N, edges: E };
}

/** Variants: distinct activity sequences, most frequent first, with the share of cases. */
export function variants(C) {
  const m = new Map();
  for (const c of C) { const k = c.acts.join('\u0000'); const v = m.get(k) || { acts: c.acts, n: 0, rev: c.rev }; v.n++; m.set(k, v); }
  return [...m.values()].sort((a, b) => b.n - a.n).map((v) => ({ ...v, share: C.length ? v.n / C.length : 0 }));
}

/** Headline numbers: cases, events, activities, variants, cases with rework (a reversal), events per case. */
export function stats(C) {
  const ev = C.reduce((a, c) => a + c.acts.length, 0), acts = new Set(C.flatMap((c) => c.acts));
  return { cases: C.length, events: ev, activities: acts.size, variants: variants(C).length, rework: C.filter((c) => c.rev).length, perCase: C.length ? Math.round((ev / C.length) * 10) / 10 : 0 };
}

/** Layered layout: rank = longest path from Start over forward edges (back edges found by DFS are ignored),
 *  End always last. Returns { pos: { id: { x, y, w } }, back: Set of edge keys, W, H }. */
export function layout(G, { colW = 190, rowH = 92, boxH = 44, pad = 16 } = {}) {
  const out = new Map(G.nodes.map((n) => [n.id, []]));
  G.edges.forEach((e) => out.get(e.from) && out.get(e.from).push(e));
  const back = new Set(), state = new Map();
  const dfs = (v) => {
    state.set(v, 1);
    for (const e of out.get(v) || []) {
      const s = state.get(e.to);
      if (s === 1) back.add(e.from + '\u0000' + e.to); else if (!s) dfs(e.to);
    }
    state.set(v, 2);
  };
  dfs(START); G.nodes.forEach((n) => { if (!state.get(n.id)) dfs(n.id); });
  const rank = new Map([[START, 0]]);
  const fwd = G.edges.filter((e) => !back.has(e.from + '\u0000' + e.to) && e.to !== END);
  for (let i = 0; i < G.nodes.length; i++) {
    let ch = false;
    for (const e of fwd) { const r = (rank.get(e.from) ?? 0) + 1; if (r > (rank.get(e.to) ?? -1)) { rank.set(e.to, r); ch = true; } }
    if (!ch) break;
  }
  G.nodes.forEach((n) => { if (!rank.has(n.id)) rank.set(n.id, 1); });
  rank.set(END, Math.max(0, ...[...rank.entries()].filter(([k]) => k !== END).map(([, r]) => r)) + 1);
  const rows = [];
  G.nodes.forEach((n) => { const r = rank.get(n.id); (rows[r] = rows[r] || []).push(n); });
  const wide = Math.max(1, ...rows.map((r) => (r ? r.length : 0))), W = wide * colW + pad * 2, pos = {};
  rows.forEach((r, i) => {
    if (!r) return;
    r.sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));
    const off = (W - r.length * colW) / 2;
    r.forEach((n, j) => { pos[n.id] = { x: off + j * colW + 8, y: pad + i * rowH, w: colW - 16, h: boxH, rank: i }; });
  });
  return { pos, back, W, H: pad * 2 + (rows.length - 1) * rowH + boxH };
}

/** Synthetic practice cases for one simulator scenario: n runs with inputs varied around their defaults
 *  (±spread, whole numbers; rates, percentages, days and flags stay as they are) and, with probability pRev, one posted document reversed. rnd is injectable for tests. */
export function practiceInputs(sim, n, { spread = 0.3, rnd = Math.random } = {}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const V = {};
    for (const p of sim.inputs || []) {
      const v = +p.v, fixed = /%|rate|percent|days|period|year|month|flag|\(0|1 =|yes/i.test(p.l || '');
      V[p.k] = !fixed && Number.isInteger(v) && v !== 0 && Math.abs(v) >= 5 ? Math.max(1, Math.round(v * (1 - spread + 2 * spread * rnd()))) : v;
    }
    out.push(V);
  }
  return out;
}
