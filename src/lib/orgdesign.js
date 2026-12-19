// Enterprise structure designer: a design is plain data; check() applies the guide's sourced assignment rules.
export const TYPES = ['oc', 'ca', 'co', 'cc', 'pl', 'sl', 'po', 'so'];
export function empty() { return { oc: [], ca: [], co: [], cc: [], pl: [], sl: [], po: [], so: [] }; }
export function example() {
  return {
    oc: [{ id: 'OC01', name: 'Group profitability' }],
    ca: [{ id: 'A000', name: 'Group controlling', oc: 'OC01', coa: 'YCOA', fyv: 'K4' }],
    co: [{ id: 'G100', name: 'Group' }],
    cc: [{ id: '1000', name: 'India company', ca: 'A000', co: 'G100', coa: 'YCOA', fyv: 'K4', cur: 'INR' },
         { id: '2000', name: 'UK company', ca: 'A000', co: 'G100', coa: 'YCOA', fyv: 'K4', cur: 'GBP' }],
    pl: [{ id: '1100', name: 'Pune plant', cc: '1000' }, { id: '2100', name: 'Leeds plant', cc: '2000' }],
    sl: [{ id: '0001', name: 'Raw materials', pl: '1100' }, { id: '0002', name: 'Finished goods', pl: '1100' }, { id: '0001', name: 'Main store', pl: '2100' }],
    po: [{ id: '1000', name: 'India purchasing', cc: '1000', pl: ['1100'] }],
    so: [{ id: '1000', name: 'India sales', cc: '1000', pl: ['1100'], sa: [['10', '00']] }, { id: '2000', name: 'UK sales', cc: '2000', pl: [], sa: [] }],
  };
}
export function load(text) {
  let o; try { o = JSON.parse(text || ''); } catch (e) { o = null; }
  const d = empty(); if (!o || typeof o !== 'object') return d;
  for (const k of TYPES) if (Array.isArray(o[k])) d[k] = o[k].filter(x => x && typeof x === 'object').slice(0, 20).map(x => ({ ...x, id: String(x.id || '').slice(0, 10), name: String(x.name || '').slice(0, 40) }));
  return d;
}
const by = (arr, id) => arr.find(x => x.id === id);
// returns [{rule, level, ok, items:[text]}] for every rule in RULES (data: id, lv = error|warn|info)
export function check(d, rules) {
  const fail = {}; const add = (id, t) => (fail[id] = fail[id] || []).push(t);
  for (const k of TYPES) { const seen = new Set(); for (const x of d[k]) { const key = k === 'sl' ? x.pl + '/' + x.id : x.id; if (!x.id) add('ids', `A ${k.toUpperCase()} object has no code.`); else if (seen.has(key)) add('ids', `Code ${x.id} is used twice.`); seen.add(key); } }
  for (const c of d.cc) { if (!by(d.ca, c.ca)) add('cc_ca', `Company code ${c.id} has no controlling area.`); }
  for (const a of d.ca) {
    const ccs = d.cc.filter(c => c.ca === a.id);
    for (const f of ['coa', 'fyv']) { const vals = new Set([a[f], ...ccs.map(c => c[f])].filter(Boolean)); if (vals.size > 1) add('ca_same', `Controlling area ${a.id}: ${f === 'coa' ? 'charts of accounts' : 'fiscal year variants'} differ (${[...vals].join(', ')}).`); }
    if (!by(d.oc, a.oc)) add('ca_oc', `Controlling area ${a.id} has no operating concern.`);
  }
  if (d.oc.length > 1) add('oc_many', `${d.oc.length} operating concerns: profitability reports cannot combine them.`);
  for (const p of d.pl) {
    if (!by(d.cc, p.cc)) add('pl_cc', `Plant ${p.id} has no company code.`);
    if (!d.sl.some(s => s.pl === p.id)) add('pl_sl', `Plant ${p.id} has no storage location.`);
  }
  for (const s of d.sl) if (!by(d.pl, s.pl)) add('pl_sl', `Storage location ${s.id} is not in a plant.`);
  for (const o of d.po) {
    const pls = (o.pl || []).filter(id => by(d.pl, id));
    if (!pls.length) add('po_pl', `Purchasing organization ${o.id} buys for no plant yet.`);
    if (o.cc) for (const id of pls) { const p = by(d.pl, id); if (p.cc && p.cc !== o.cc) add('po_cc', `Purchasing organization ${o.id} belongs to company code ${o.cc} but buys for plant ${id} of company code ${p.cc}.`); }
  }
  for (const o of d.so) {
    if (!by(d.cc, o.cc)) add('so_cc', `Sales organization ${o.id} has no company code.`);
    if (!(o.sa || []).length) add('so_sa', `Sales organization ${o.id} has no sales area (distribution channel + division).`);
    if (!(o.pl || []).some(id => by(d.pl, id))) add('so_pl', `Sales organization ${o.id} delivers from no plant yet.`);
  }
  const any = TYPES.some(k => d[k].length);
  return rules.map(r => ({ rule: r, level: r.lv, ok: !fail[r.id], items: fail[r.id] || [], always: r.lv === 'info' && r.always && any }));
}
// layered diagram: returns {w, h, nodes:[{k,id,name,x,y}], edges:[[x1,y1,x2,y2,kind]]}
export const ROWS = [['oc'], ['ca', 'co'], ['cc'], ['po', 'so'], ['pl'], ['sl']];
export function layout(d) {
  const BW = 132, BH = 40, GX = 18, GY = 46, nodes = [], pos = {};
  const rows = ROWS.map(ks => ks.flatMap(k => d[k].map((x, i) => ({ k, i, x }))));
  const w = Math.max(360, ...rows.map(r => r.length * (BW + GX) + GX));
  rows.forEach((r, ri) => {
    const tot = r.length * (BW + GX) - GX; let x0 = (w - tot) / 2;
    r.forEach((n, j) => { const x = x0 + j * (BW + GX), y = 16 + ri * (BH + GY); nodes.push({ k: n.k, id: n.x.id, name: n.x.name || '', x, y }); pos[n.k + ':' + n.i] = { x: x + BW / 2, top: y, bot: y + BH }; });
  });
  const P = (k, id, extra) => { const i = d[k].findIndex(x => x.id === id && (!extra || extra(x))); return i < 0 ? null : pos[k + ':' + i]; };
  const edges = []; const link = (a, b, kind) => { if (a && b) edges.push(a.top > b.top ? [a.x, a.top, b.x, b.bot, kind] : [a.x, a.bot, b.x, b.top, kind]); };
  d.ca.forEach((x, i) => link(pos['ca:' + i], P('oc', x.oc), 'a'));
  d.cc.forEach((x, i) => { link(pos['cc:' + i], P('ca', x.ca), 'a'); link(pos['cc:' + i], P('co', x.co), 'a'); });
  d.pl.forEach((x, i) => link(pos['pl:' + i], P('cc', x.cc), 'a'));
  d.sl.forEach((x, i) => link(pos['sl:' + i], P('pl', x.pl), 'a'));
  d.po.forEach((x, i) => { if (x.cc) link(pos['po:' + i], P('cc', x.cc), 'a'); (x.pl || []).forEach(p => link(pos['po:' + i], P('pl', p), 'b')); });
  d.so.forEach((x, i) => { link(pos['so:' + i], P('cc', x.cc), 'a'); (x.pl || []).forEach(p => link(pos['so:' + i], P('pl', p), 'b')); });
  return { w, h: 16 + ROWS.length * (BH + GY) - GY + 16, BW, BH, nodes, edges };
}
