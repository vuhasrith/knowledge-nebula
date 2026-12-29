import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import * as C from '../../src/lib/close.js';
import * as LG from '../../src/lib/ledger.js';
const KG = JSON.parse(fs.readFileSync('guides/sap/data/sap-knowledge-graph.json', 'utf8'));
const never = () => 0.99, always = () => 0;
describe('close simulation', () => {
  it('month-end leaves out year-only tasks and phases', () => {
    const m = C.phases(KG, C.fresh('month', never)), y = C.phases(KG, C.fresh('year', never));
    expect(m.length).toBe(5); expect(y.length).toBe(6);
    expect(m.flatMap((p) => p.tasks).some((t) => t.year)).toBe(false);
    expect(y.flatMap((p) => p.tasks).length).toBeGreaterThan(m.flatMap((p) => p.tasks).length);
  });
  it('phases open in order; every posting task posts balanced entries', () => {
    const st = C.fresh('year', never), L = LG.empty();
    expect(C.status(KG, st, 'fcv')).toBe('waiting');
    expect(C.run(KG, st, 'fcv', never).waiting).toBe(true);
    for (const p of C.phases(KG, st)) for (const t of p.tasks) {
      expect(C.status(KG, st, t.id)).toBe('ready');
      const r = C.run(KG, st, t.id, never); expect(r.ok).toBe(true);
      let docs = [];
      if (t.kind === 'post') { expect(r.ents.length).toBeGreaterThan(0); docs = LG.postCase(L, t.sc, t.t, '', r.ents); expect(docs.length).toBe(r.ents.length); }
      C.done(KG, st, t.id, docs);
    }
    expect(C.finished(KG, st)).toBe(true);
    const S = C.summary(KG, st); expect(S.done).toBe(S.tasks); expect(S.docs).toBe(L.docs.length);
    for (const v of Object.values(LG.trialBalance(L))) expect(Math.abs(v.dr - v.cr)).toBeLessThan(0.005);
    expect(C.toMarkdown(KG, st)).toContain('- [x] Foreign currency valuation');
  });
  it('incidents: a failed run is fixed, then runs without a second incident', () => {
    const st = C.fresh('month', never);
    C.done(KG, st, 'ob52'); C.done(KG, st, 'mmpv');
    const r = C.run(KG, st, 'depr', always);
    expect(r.ok).toBe(false); expect(r.incident[0]).toBeTruthy();
    expect(C.status(KG, st, 'depr')).toBe('error'); expect(st.inc).toBe(1);
    C.fix(st, 'depr'); expect(C.status(KG, st, 'depr')).toBe('ready');
    expect(C.run(KG, st, 'depr', always).ok).toBe(true);
    expect(C.load(JSON.stringify(st)).inc).toBe(1); expect(C.load('{"v":1,"mode":"x"}')).toBe(null);
  });
  it('amounts scale with the company factor', () => {
    const t = C.findTask(KG, 'fcv'), a = C.fresh('month', never), b = { ...a, f: a.f * 2 };
    const x = C.entries(KG, a, t)[0].lines[0][1], y = C.entries(KG, b, t)[0].lines[0][1];
    expect(y).toBeCloseTo(x * 2, 1);
  });
});
