// Practice ledger ("digital twin" sandbox). A deliberately simple model: journal entries made from the
// guide's sourced scenario simulators, one line table (like a tiny universal journal), reversal,
// trial balance per currency, account line items, the paths postings took, and exports (CSV, OCEL 2.0).
// It is a study model, not SAP's ACDOCA: accounts are the scenario's account names, not G/L numbers.
import { evalX, XF } from './core.js';

/** The entries a scenario simulator makes for inputs V: [{ when, lines: [[account, debit, credit]], msg }] */
export function simulate(sim, V0) {
  const V = { ...V0 }, out = [];
  (sim.vars || []).forEach(([k, f]) => { V[k] = evalX(f, V); });
  for (const e of sim.entries) {
    if (e.if && !evalX(e.if, V)) continue;
    const L = e.lines.map((l) => [l[0], l[1] ? XF.round(evalX(l[1], V)) : 0, l[2] ? XF.round(evalX(l[2], V)) : 0])
      .map((l) => (l[1] < 0 ? [l[0], 0, -l[1]] : l[2] < 0 ? [l[0], -l[2], 0] : l)).filter((l) => l[1] || l[2]);
    out.push({ when: e.when, lines: L, msg: !L.length && !!e.msg });
  }
  return out;
}
export const balanced = (lines) => Math.abs(lines.reduce((a, l) => a + l[1] - l[2], 0)) < 0.005;
export const empty = () => ({ v: 1, next: 1, runs: 0, docs: [] });
const docNo = (n) => String(1000000000 + n);

/** Post every balanced entry of a scenario run. Returns the new document numbers. */
export function post(L, sc, V, now = Date.now()) {
  const run = 'R' + ++L.runs, made = [];
  simulate(sc.sim, V).forEach((e, i) => {
    if (!e.lines.length || !balanced(e.lines)) return;
    const no = docNo(L.next++);
    L.docs.push({ no, t: now + i * 1000, run, scn: sc.id, title: sc.title, when: e.when, cur: sc.cur || '', lines: e.lines });
    made.push(no);
  });
  if (!made.length) L.runs--;
  return made;
}

/** Post a whole process-twin case as one run: ents = [{ when, lines }]. Returns the new document numbers. */
export function postCase(L, id, title, cur, ents, now = Date.now()) {
  const run = 'R' + ++L.runs, made = [];
  ents.forEach((e, i) => {
    if (!e.lines.length || !balanced(e.lines)) return;
    const no = docNo(L.next++);
    L.docs.push({ no, t: now + i * 1000, run, scn: id, title, when: e.when, cur: cur || '', lines: e.lines.map((l) => [...l]) });
    made.push(no);
  });
  if (!made.length) L.runs--;
  return made;
}

/** Post one entry (e.g. a correct challenge answer) as its own run. Returns the document number. */
export function postLines(L, sc, when, lines, now = Date.now()) {
  if (!lines.length || !balanced(lines)) return null;
  const no = docNo(L.next++);
  L.docs.push({ no, t: now, run: 'R' + ++L.runs, scn: sc.id, title: sc.title, when, cur: sc.cur || '', lines: lines.map(([a, d, c]) => [a, XF.round(+d || 0), XF.round(+c || 0)]) });
  return no;
}

/** Reverse a document: a new document with debit and credit swapped (like FB08 / MR8M). */
export function reverse(L, no, now = Date.now()) {
  const d = L.docs.find((x) => x.no === no);
  if (!d || d.revBy || d.rev) return null;
  const r = { no: docNo(L.next++), t: now, run: d.run, scn: d.scn, title: d.title, when: 'Reversal of ' + d.when, cur: d.cur, rev: d.no, lines: d.lines.map(([a, dr, cr]) => [a, cr, dr]) };
  d.revBy = r.no; L.docs.push(r);
  return r.no;
}

/** Trial balance per currency: { INR: { rows: [{ acct, dr, cr, bal }], dr, cr } } */
export function trialBalance(L) {
  const T = {};
  for (const d of L.docs) {
    const c = (T[d.cur] = T[d.cur] || { acc: {}, dr: 0, cr: 0 });
    for (const [a, dr, cr] of d.lines) { const r = (c.acc[a] = c.acc[a] || { acct: a, dr: 0, cr: 0 }); r.dr += dr; r.cr += cr; c.dr += dr; c.cr += cr; }
  }
  const out = {};
  for (const [cur, c] of Object.entries(T)) {
    const rows = Object.values(c.acc).map((r) => ({ ...r, dr: XF.round(r.dr), cr: XF.round(r.cr), bal: XF.round(r.dr - r.cr) })).sort((a, b) => a.acct.localeCompare(b.acct));
    out[cur] = { rows, dr: XF.round(c.dr), cr: XF.round(c.cr) };
  }
  return out;
}

/** Line items of one account (in one currency), oldest first, with a running balance. */
export function lineItems(L, acct, cur) {
  let run = 0; const out = [];
  for (const d of L.docs) {
    if (d.cur !== cur) continue;
    d.lines.forEach(([a, dr, cr], i) => { if (a !== acct) return; run = XF.round(run + dr - cr); out.push({ no: d.no, line: i + 1, when: d.when, title: d.title, dr, cr, run, rev: !!(d.rev || d.revBy) }); });
  }
  return out;
}

/** The paths postings took: per scenario, each distinct order of steps and how many runs followed it. */
export function variants(L) {
  const runs = {};
  for (const d of [...L.docs].sort((a, b) => a.t - b.t)) (runs[d.run] = runs[d.run] || { scn: d.scn, title: d.title, steps: [] }).steps.push(d.when);
  const by = {};
  for (const r of Object.values(runs)) {
    const s = (by[r.scn] = by[r.scn] || { scn: r.scn, title: r.title, runs: 0, paths: {} }); s.runs++;
    const k = r.steps.join(' → '); s.paths[k] = (s.paths[k] || 0) + 1;
  }
  return Object.values(by).map((s) => ({ ...s, paths: Object.entries(s.paths).map(([path, n]) => ({ steps: path.split(' → '), n })).sort((a, b) => b.n - a.n) }));
}

const csvCell = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
/** One row per journal line. */
export function toCSV(L) {
  const rows = [['document', 'line', 'posted', 'scenario', 'step', 'account', 'debit', 'credit', 'currency', 'reverses', 'reversed_by']];
  for (const d of L.docs) d.lines.forEach(([a, dr, cr], i) => rows.push([d.no, i + 1, new Date(d.t).toISOString(), d.title, d.when, a, dr || '', cr || '', d.cur, d.rev || '', d.revBy || '']));
  return rows.map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
}

/** OCEL 2.0 (JSON) event log: one event per posting step, linked to its journal entry, scenario run and accounts. */
export function toOCEL(L) {
  const objs = new Map(), types = new Set();
  const obj = (id, type, attrs = []) => { if (!objs.has(id)) objs.set(id, { id, type, attributes: attrs, relationships: [] }); return objs.get(id); };
  const events = L.docs.map((d) => {
    const t = new Date(d.t).toISOString(); types.add(d.when);
    obj('run:' + d.run, 'scenario run', [{ name: 'scenario', time: t, value: d.title }]);
    obj('je:' + d.no, 'journal entry', [{ name: 'currency', time: t, value: d.cur }, { name: 'amount', time: t, value: XF.round(d.lines.reduce((a, l) => a + l[1], 0)) }]).relationships.push({ objectId: 'run:' + d.run, qualifier: 'part of' });
    const rel = [{ objectId: 'je:' + d.no, qualifier: 'posts' }, { objectId: 'run:' + d.run, qualifier: 'run' }];
    for (const [a] of d.lines) { obj('acct:' + a, 'account', [{ name: 'name', time: t, value: a }]); if (!rel.some((r) => r.objectId === 'acct:' + a)) rel.push({ objectId: 'acct:' + a, qualifier: 'account' }); }
    if (d.rev) rel.push({ objectId: 'je:' + d.rev, qualifier: 'reverses' });
    return { id: 'e' + d.no, type: d.when, time: t, attributes: [{ name: 'document', value: d.no }], relationships: rel };
  });
  return {
    objectTypes: [
      { name: 'journal entry', attributes: [{ name: 'currency', type: 'string' }, { name: 'amount', type: 'float' }] },
      { name: 'scenario run', attributes: [{ name: 'scenario', type: 'string' }] },
      { name: 'account', attributes: [{ name: 'name', type: 'string' }] },
    ],
    eventTypes: [...types].map((name) => ({ name, attributes: [{ name: 'document', type: 'string' }] })),
    objects: [...objs.values()],
    events,
  };
}

/** Read saved ledger safely (junk in storage gives an empty ledger). */
export function load(text) {
  try {
    const L = JSON.parse(text || 'null');
    if (!L || L.v !== 1 || !Array.isArray(L.docs)) return empty();
    L.docs = L.docs.filter((d) => d && typeof d.no === 'string' && Array.isArray(d.lines) && d.lines.every((l) => Array.isArray(l) && typeof l[0] === 'string' && Number.isFinite(l[1]) && Number.isFinite(l[2])));
    L.next = Math.max(+L.next || 1, L.docs.length + 1); L.runs = +L.runs || 0;
    return L;
  } catch { return empty(); }
}
