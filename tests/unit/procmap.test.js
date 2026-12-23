import { describe, it, expect } from 'vitest';
import * as LG from '../../src/lib/ledger.js';
import * as PM from '../../src/lib/procmap.js';

const sc = { id: 's1', title: 'Buy', cur: 'INR', sim: { inputs: [{ k: 'q', l: 'Quantity', v: 10 }, { k: 'r', l: 'Tax rate %', v: 18 }], entries: [
  { when: 'Goods receipt', lines: [['Stock', 'q*10', ''], ['GR/IR', '', 'q*10']] },
  { when: 'Invoice', lines: [['GR/IR', 'q*10', ''], ['Supplier', '', 'q*10']] }] } };

function ledger() {
  const L = LG.empty();
  LG.post(L, sc, { q: 1 }, 1000);
  LG.post(L, sc, { q: 2 }, 10000);
  const [a] = LG.post(L, sc, { q: 3 }, 20000);
  LG.reverse(L, a, 30000);
  return L;
}

describe('process map', () => {
  it('turns runs into cases in posting order', () => {
    const C = PM.cases(ledger());
    expect(C).toHaveLength(3);
    expect(C[2].acts).toEqual(['Goods receipt', 'Invoice', 'Reversal of Goods receipt']);
    expect(C[2].rev).toBe(true);
  });
  it('builds a directly-follows graph with start and end', () => {
    const G = PM.dfg(PM.cases(ledger()));
    const e = (f, t) => G.edges.find((x) => x.from === f && x.to === t)?.n;
    expect(e(PM.START, 'Goods receipt')).toBe(3);
    expect(e('Goods receipt', 'Invoice')).toBe(3);
    expect(e('Invoice', PM.END)).toBe(2);
    expect(e('Invoice', 'Reversal of Goods receipt')).toBe(1);
    expect(G.nodes.find((n) => n.id === 'Reversal of Goods receipt').rev).toBe(true);
    expect(PM.dfg(PM.cases(ledger()), 2).nodes.some((n) => n.id === 'Reversal of Goods receipt')).toBe(false);
  });
  it('counts variants, rework and stats', () => {
    const C = PM.cases(ledger());
    const V = PM.variants(C);
    expect(V[0].n).toBe(2); expect(V[0].share).toBeCloseTo(2 / 3);
    expect(PM.stats(C)).toEqual({ cases: 3, events: 7, activities: 3, variants: 2, rework: 1, perCase: 2.3 });
    expect(PM.scenarios(ledger())).toEqual([{ scn: 's1', title: 'Buy', cases: 3 }]);
  });
  it('lays out ranks top to bottom with End last and finds back edges', () => {
    const G = { nodes: [PM.START, 'A', 'B', PM.END].map((id) => ({ id, n: 1 })), edges: [
      { from: PM.START, to: 'A', n: 1 }, { from: 'A', to: 'B', n: 1 }, { from: 'B', to: 'A', n: 1 }, { from: 'B', to: PM.END, n: 1 }] };
    const P = PM.layout(G);
    expect(P.pos.A.rank).toBe(1); expect(P.pos.B.rank).toBe(2); expect(P.pos[PM.END].rank).toBe(3);
    expect(P.back.has('B\u0000A')).toBe(true);
    expect(P.W).toBeGreaterThan(0); expect(P.H).toBeGreaterThan(P.pos.B.y);
  });
  it('varies amounts for practice runs but keeps rates', () => {
    let i = 0; const rnd = () => [0, 1, 0.5][i++ % 3];
    const R = PM.practiceInputs(sc.sim, 3, { rnd });
    expect(R.map((v) => v.q)).toEqual([7, 13, 10]);
    expect(R.every((v) => v.r === 18)).toBe(true);
  });
});
