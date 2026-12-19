// Data model explorer: links between the guide's SAP tables.
// - check-table links come from KG.tables[t].ck (field -> check table, from the data dictionary mirror);
// - trail links come from scenarios: tables of one step and the next that store the same field names.
const GENERIC = new Set(['MANDT', 'CLIENT', 'RCLNT', 'MANDANT']);
// fields too general to say that one step's record leads to the next (company code, year, dates, amounts, units)
const NOCARRY = new Set([...GENERIC, 'BUKRS', 'RBUKRS', 'GJAHR', 'BUDAT', 'BLDAT', 'CPUDT', 'POPER', 'MENGE', 'MEINS', 'RUNIT', 'WAERS', 'RTCUR', 'RHCUR', 'DMBTR', 'WRBTR', 'HSL', 'TSL', 'KSL', 'SHKZG', 'DRCRK', 'BLART', 'BWART', 'BUZEI', 'ZEILE', 'DOCLN', 'POSNR', 'SPRAS', 'LANGU', 'ERDAT', 'ERNAM', 'USNAM', 'AEDAT', 'BEGDA', 'ENDDA', 'DATAB', 'DATBI', 'KOKRS', 'WERKS', 'LGORT', 'EKORG', 'VKORG', 'VTWEG', 'SPART']);
const CKONLY = new Set(['BELNR', 'BELNR_D', 'AWREF', 'AWKEY', 'XBLNR']);
const STOP = new Set(['number', 'document', 'the', 'for', 'and', 'with', 'example', 'line', 'code', 'key', 'from', 'this', 'that', 'its']);
const stems = m => new Set(String(m || '').toLowerCase().match(/[a-z]{3,}/g)?.filter(w => !STOP.has(w)).map(w => w.slice(0, 5)) || []);
// same field name AND (the data dictionary says one checks against the other, or the two meanings share a word)
export function sameField(T, a, b, f) {
  if (NOCARRY.has(f)) return false;
  if ((T[a].ck || {})[f] === b || (T[b].ck || {})[f] === a) return true;
  const ma = (T[a].f.find(x => x[0] === f) || [])[1], mb = (T[b].f.find(x => x[0] === f) || [])[1];
  const A = stems(ma); for (const w of stems(mb)) if (A.has(w)) return true;
  return false;
}
export function build(KG) {
  const T = KG.tables || {}, names = Object.keys(T).sort();
  const writers = {}, steps = {}, out = {}, inn = {}, trail = {}, fields = {};
  const push = (o, k, v) => { (o[k] = o[k] || []).push(v); };
  for (const n of names) {
    for (const [f, m] of T[n].f) push(fields, f, [n, m]);
    for (const [f, c] of Object.entries(T[n].ck || {})) if (T[c] && !GENERIC.has(f)) { push(out, n, [f, c]); push(inn, c, [n, f]); }
  }
  for (const [code, c] of Object.entries(KG.tcodes || {})) for (const r of c.tb || []) if (T[r[0]]) push(writers, r[0], [code, c.t]);
  const scen = [];
  for (const s of KG.scenarios || []) {
    const tr = trailOf(s, T);
    if (tr.filter(x => x.tb.length).length >= 2) scen.push({ id: s.id, title: s.title });
    s.steps.forEach((st, i) => { for (const r of st.tb || []) if (T[r[0]]) push(steps, r[0], [s.id, i, st.t, st.tc || '']); });
    for (const x of tr) for (const l of x.links) {
      const k = [l.from, l.to].sort().join('|');
      const e = trail[k] || (trail[k] = { a: l.from, b: l.to, via: new Set(), n: 0 }); l.via.forEach(v => e.via.add(v)); e.n++;
    }
  }
  return { T, names, writers, steps, out, inn, trail, fields, scen };
}
// steps of a scenario with their tables, and which fields carry a record from an earlier step into this one.
// A field is carried from table A to table B when the data dictionary says B checks it against A, or when it is part of
// A's key (A's own identity), is not part of B's key (so in B it is a reference) and the two meanings match.
export function carried(T, a, b) {
  const kb = new Set(T[b].key || []), ka = new Set(T[a].key || []), out = [];
  for (const [f] of T[b].f) {
    if (GENERIC.has(f) || !T[a].f.some(x => x[0] === f)) continue;
    if ((T[b].ck || {})[f] === a) { out.push(f); continue; }
    // document numbers like BELNR are generated per document: only the data dictionary may link them
    if (ka.has(f) && !kb.has(f) && !CKONLY.has(f) && sameField(T, a, b, f)) out.push(f);
  }
  return out;
}
export function trailOf(s, T) {
  const seen = new Map(); const res = []; let step = 0; // table -> last step it appeared in
  for (const st of s.steps || []) {
    step++;
    const tb = (st.tb || []).filter(r => T[r[0]]).map(r => ({ t: r[0], f: r[1] || [], note: r[2] || '' }));
    const links = [];
    for (const b of tb) {
      // candidate sources: earlier tables and the fields each carries; take the one covering most fields first
      let cand = [...seen].filter(([a]) => a !== b.t).map(([a, at]) => ({ a, at, via: carried(T, a, b.t) })).filter(x => x.via.length);
      const got = new Set();
      while (cand.length) {
        cand.sort((x, y) => y.via.length - x.via.length || y.at - x.at || (T[x.a].key || []).length - (T[y.a].key || []).length || x.a.localeCompare(y.a));
        const c = cand.shift(); links.push({ from: c.a, to: b.t, via: c.via }); c.via.forEach(f => got.add(f));
        cand = cand.map(x => ({ ...x, via: x.via.filter(f => !got.has(f)) })).filter(x => x.via.length);
      }
    }
    res.push({ t: st.t, tc: st.tc || '', tb, links });
    for (const x of tb) seen.set(x.t, step);
  }
  return res;
}
// all tables linked to one table: check-table links both ways, then trail links (most used first)
export function neighbors(M, n) {
  const res = new Map();
  const add = (t, kind, via) => { if (t === n) return; const e = res.get(t) || { t, kinds: new Set(), via: new Set() }; e.kinds.add(kind); via.forEach(v => e.via.add(v)); res.set(t, e); };
  for (const [f, c] of M.out[n] || []) add(c, 'out', [f]);
  for (const [t, f] of M.inn[n] || []) add(t, 'in', [f]);
  const tr = Object.values(M.trail).filter(e => e.a === n || e.b === n).sort((x, y) => y.n - x.n);
  for (const e of tr) add(e.a === n ? e.b : e.a, 'trail', [...e.via]);
  return [...res.values()].map(e => ({ t: e.t, kinds: [...e.kinds], via: [...e.via] }));
}
export function findField(M, q) {
  q = String(q || '').trim().toUpperCase(); if (!q) return [];
  const exact = M.fields[q] ? [[q, M.fields[q]]] : [];
  const part = Object.entries(M.fields).filter(([f]) => f !== q && f.includes(q)).sort((a, b) => a[0].localeCompare(b[0])).slice(0, 30);
  return exact.concat(part);
}
