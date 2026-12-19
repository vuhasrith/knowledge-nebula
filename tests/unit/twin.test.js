import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { run, open, margin, warnings, defaults } from '../../src/lib/twin.js';
import * as LG from '../../src/lib/ledger.js';
const KG = JSON.parse(readFileSync(new URL('../../guides/sap/data/sap-knowledge-graph.json', import.meta.url)));
const T = Object.fromEntries((KG.twins || []).map((t) => [t.id, t]));
describe('process twin', () => {
  it('every twin balances at every stage and every entry is a balanced journal entry', () => {
    for (const tw of KG.twins) {
      const r = run(tw, {});
      for (const s of r.stages) for (const e of s.ents) expect(LG.balanced(e.lines)).toBe(true);
      expect(Object.values(r.bal).reduce((a, b) => a + b, 0)).toBeCloseTo(0, 2);
    }
  });
  it('buy-stock-sell, standard price: GR/IR and supplier clear, small payment difference written off', () => {
    const r = run(T.buysell, {});
    expect(r.bal['GR/IR clearing']).toBe(0); expect(r.bal['Supplier']).toBe(0); expect(r.bal['Customer']).toBe(0);
    expect(r.bal['Price difference']).toBe(90); // 50 at receipt + 40 at invoice
    expect(r.bal['Stock']).toBe(950 - 760);
    expect(r.bal['Payment differences']).toBe(16);
    expect(margin(r)).toEqual({ rev: 1200, cogs: 760, m: 440 });
  });
  it('moving average: variance goes to stock and COGS uses the invoice price; short payment leaves a residual item', () => {
    const r = run(T.buysell, { pc: 0, paid: 1300 });
    expect(r.bal['Price difference']).toBeUndefined();
    expect(r.bal['Stock']).toBe(1040 - 8 * 104);
    expect(r.bal['Customer (residual item)']).toBe(116);
    expect(open(r).map(([a]) => a)).toContain('Customer (residual item)');
    expect(r.stages.at(-1).ents[0].when).toMatch(/residual/);
  });
  it('make-to-stock: settlement variance = actual minus standard; zero variance posts nothing', () => {
    expect(run(T.makesell, { a: 15000 }).stages.find((s) => s.stage.t === 'Settle the order').ents).toEqual([]);
    const r = run(T.makesell, {});
    expect(r.stages.find((s) => s.stage.t === 'Settle the order').ents[0].lines).toEqual([['Price difference', 2000, 0], ['Inventory change', 0, 2000]]);
    expect(margin(r)).toEqual({ rev: 32000, cogs: 22000, m: 10000 });
  });
  it('warns when selling more than received; posts a case as one ledger run', () => {
    expect(warnings(T.buysell, { ...defaults(T.buysell), sq: 11 })).toHaveLength(1);
    const L = LG.empty(); const r = run(T.buysell, {});
    const made = LG.postCase(L, 'buysell', T.buysell.title, 'INR', r.stages.flatMap((s) => s.ents));
    expect(made).toHaveLength(6); expect(new Set(L.docs.map((d) => d.run)).size).toBe(1);
    expect(LG.variants(L)[0].paths[0].steps.at(-1)).toMatch(/written off/);
  });
});
