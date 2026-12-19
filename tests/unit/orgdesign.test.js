import { describe, it, expect } from 'vitest';
import { example, empty, check, layout, load } from '../../src/lib/orgdesign.js';
const R = ['ids', 'cc_ca', 'ca_same', 'ca_oc', 'oc_many', 'pl_cc', 'pl_sl', 'po_pl', 'po_cc', 'so_cc', 'so_sa', 'so_pl'].map(id => ({ id, lv: 'error' }));
const bad = (d) => Object.fromEntries(check(d, R).filter(x => !x.ok).map(x => [x.rule.id, x.items]));
describe('org designer', () => {
  it('example passes everything except the UK sales org gaps', () => {
    expect(Object.keys(bad(example())).sort()).toEqual(['so_pl', 'so_sa']);
  });
  it('flags a company code with another chart of accounts in the same controlling area', () => {
    const d = example(); d.cc[1].coa = 'GBCO';
    expect(bad(d).ca_same[0]).toMatch(/charts of accounts differ/);
  });
  it('flags plants without company code or storage location, and cross-company purchasing', () => {
    const d = example(); d.pl.push({ id: '3100', name: 'X' }); d.po[0].pl.push('2100');
    const b = bad(d);
    expect(b.pl_cc).toEqual(['Plant 3100 has no company code.']);
    expect(b.pl_sl).toEqual(['Plant 3100 has no storage location.']);
    expect(b.po_cc[0]).toMatch(/plant 2100 of company code 2000/);
  });
  it('storage location codes only need to be unique per plant', () => {
    expect(bad(example()).ids).toBeUndefined();
    const d = example(); d.sl.push({ id: '0001', name: 'dup', pl: '1100' });
    expect(bad(d).ids).toEqual(['Code 0001 is used twice.']);
  });
  it('lays out every object and assignment', () => {
    const L = layout(example());
    expect(L.nodes.length).toBe(1 + 1 + 1 + 2 + 2 + 3 + 1 + 2);
    expect(L.edges.length).toBe(1 + 4 + 2 + 3 + 2 + 3);
    expect(L.nodes.every(n => n.x >= 0 && n.x + L.BW <= L.w)).toBe(true);
  });
  it('loads safely', () => { expect(load('nope')).toEqual(empty()); expect(load(JSON.stringify(example())).cc.length).toBe(2); });
});
