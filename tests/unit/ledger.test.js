import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as LG from '../../src/lib/ledger.js';
const KG = JSON.parse(readFileSync('guides/sap/data/sap-knowledge-graph.json', 'utf8'));
const defaults = (sc) => Object.fromEntries(sc.sim.inputs.map((i) => [i.k, +i.v]));
const p2p = KG.scenarios.find((s) => s.id === 'p2pvar');

describe('practice ledger', () => {
  it('every scenario posts balanced documents with default inputs', () => {
    const L = LG.empty();
    for (const sc of KG.scenarios) if (sc.sim) LG.post(L, sc, defaults(sc));
    expect(L.docs.length).toBeGreaterThan(80);
    for (const d of L.docs) expect(LG.balanced(d.lines), d.title + ' / ' + d.when).toBe(true);
    for (const [cur, tb] of Object.entries(LG.trialBalance(L))) expect(tb.dr, cur).toBeCloseTo(tb.cr, 2);
  });
  it('P2P with price variance: GR/IR clears to zero after goods receipt and invoice', () => {
    const L = LG.empty(); LG.post(L, p2p, defaults(p2p));
    const rows = LG.trialBalance(L)[p2p.cur].rows, by = Object.fromEntries(rows.map((r) => [r.acct, r.bal]));
    expect(by['GR/IR clearing']).toBe(0);
    expect(by['Supplier']).toBe(0); // paid in full
    expect(by['Price difference']).toBeCloseTo(10 * (100 - 95) + 10 * (104 - 100), 2);
  });
  it('reversal brings the account back and cannot be done twice', () => {
    const L = LG.empty(); const [first] = LG.post(L, p2p, defaults(p2p));
    const before = LG.lineItems(L, 'Stock', p2p.cur).at(-1).run;
    const r = LG.reverse(L, first);
    expect(r).toBeTruthy();
    expect(LG.reverse(L, first)).toBeNull();
    expect(LG.reverse(L, r)).toBeNull();
    expect(LG.lineItems(L, 'Stock', p2p.cur).at(-1).run).toBeCloseTo(before - 950, 2);
  });
  it('process paths count runs per scenario', () => {
    const L = LG.empty(); LG.post(L, p2p, defaults(p2p)); LG.post(L, p2p, defaults(p2p));
    const v = LG.variants(L).find((x) => x.scn === 'p2pvar');
    expect(v.runs).toBe(2); expect(v.paths[0]).toEqual({ steps: ['Goods receipt', 'Invoice', 'Payment'], n: 2 });
  });
  it('exports CSV and a well-formed OCEL 2.0 log', () => {
    const L = LG.empty(); LG.post(L, p2p, defaults(p2p));
    const csv = LG.toCSV(L).trim().split('\n');
    expect(csv[0]).toContain('document,line,posted');
    expect(csv.length).toBe(1 + L.docs.reduce((a, d) => a + d.lines.length, 0));
    const o = LG.toOCEL(L), ids = new Set(o.objects.map((x) => x.id));
    expect(Object.keys(o)).toEqual(['objectTypes', 'eventTypes', 'objects', 'events']);
    expect(o.events.length).toBe(L.docs.length);
    for (const e of o.events) { expect(o.eventTypes.some((t) => t.name === e.type)).toBe(true); for (const r of e.relationships) expect(ids.has(r.objectId)).toBe(true); }
  });
  it('load() survives junk', () => {
    expect(LG.load('nonsense').docs).toEqual([]);
    expect(LG.load(JSON.stringify({ v: 1, docs: [{ no: 'x', lines: [['a', 'NaN', 0]] }] })).docs).toEqual([]);
  });
});
