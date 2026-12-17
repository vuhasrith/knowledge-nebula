import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as CH from '../../src/lib/challenge.js';
const KG = JSON.parse(readFileSync('guides/sap/data/sap-knowledge-graph.json', 'utf8'));
const p2p = KG.scenarios.find((s) => s.id === 'p2pvar');

describe('ledger challenges', () => {
  it('every scenario has at least one step to practise, with defaults and with new numbers', () => {
    let with0 = 0;
    for (const sc of KG.scenarios) for (const f of [1, 1.5, 2]) {
      const st = CH.steps(sc, CH.inputs(sc, f));
      const msgOnly = (sc.sim?.entries || []).every((e) => e.msg);
      if (f === 1 && !st.length) { with0++; expect(msgOnly, sc.id + ' has postings but no challenge step').toBe(true); }
      for (const s of st) expect(CH.check(s.lines, s.lines).ok, sc.id + ' ' + s.when).toBe(true);
    }
    expect(with0).toBe(KG.scenarios.filter((sc) => (sc.sim?.entries || []).every((e) => e.msg)).length); // only message-only scenarios post nothing
  });
  it('scaling keeps quantities and rates, scales amounts together', () => {
    const V = CH.inputs(p2p, 2);
    expect(V.qty).toBe(10); expect(V.po).toBe(200); expect(V.std).toBe(190); expect(V.inv).toBe(208);
    const fx = KG.scenarios.find((s) => s.sim.inputs.some((i) => /Rate on invoice/.test(i.l)));
    if (fx) { const k = fx.sim.inputs.find((i) => /Rate on invoice/.test(i.l)).k; expect(CH.inputs(fx, 2)[k]).toBe(fx.sim.inputs.find((i) => i.k === k).v); }
  });
  it('spots wrong side, wrong amount, missing and extra lines', () => {
    const exp = [['Stock', 950, 0], ['Price difference', 50, 0], ['GR/IR clearing', 0, 1000]];
    const r = CH.check(exp, [['Stock', 0, 950], ['Price difference', 60, 0], ['Bank', 10, 0]]);
    const v = Object.fromEntries(r.rows.map((x) => [x.acct, x.verdict]));
    expect(v).toEqual({ Stock: 'side', 'Price difference': 'amount', 'GR/IR clearing': 'missing', Bank: 'extra' });
    expect(r.ok).toBe(false);
    expect(CH.say(r.rows[0], String)).toContain('debit side');
  });
  it('accepts a split line and ignores empty rows', () => {
    const exp = [['Stock', 950, 0], ['GR/IR clearing', 0, 950]];
    const r = CH.check(exp, [['Stock', 500, 0], ['Stock', 450, 0], ['GR/IR clearing', 0, 950], ['', 0, 0]]);
    expect(r.ok).toBe(true); expect(r.balanced).toBe(true);
  });
  it('account choices include every account of the scenario plus distractors', () => {
    const c = CH.accountChoices(p2p, KG.scenarios, 3, () => 0.5);
    for (const a of ['Stock', 'Price difference', 'GR/IR clearing', 'Supplier', 'Bank']) expect(c).toContain(a);
    expect(c.length).toBeGreaterThanOrEqual(8);
  });
});
