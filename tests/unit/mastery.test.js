import { describe, it, expect } from 'vitest';
import { topics, level, average, weakest, tally, LEVELS } from '../../src/lib/mastery.js';
import { build, score, clock } from '../../src/lib/exam.js';
const bank = [
  { id: 'a1', k: 'open', n: 'gl', cl: 'fin', q: 'Q1', a: 'A1' }, { id: 'a2', k: 'open', n: 'gl', cl: 'fin', q: 'Q2', a: 'A2' },
  { id: 'b1', k: 'open', n: 'ap', cl: 'fin', q: 'Q3', a: 'A3' }, { id: 'b2', k: 'open', n: 'ap', cl: 'fin', q: 'Q4', a: 'A4' },
  { id: 'c1', k: 'open', n: 'mm', cl: 'log', q: 'Q5', a: 'A5' }, { id: 'c2', k: 'open', n: 'sd', cl: 'log', q: 'Q6', a: 'A6' },
  { id: 't1', k: 'tcode', n: 'gl', cl: 'fin', q: 'Post', a: 'FB50', pool: ['FB60', 'FB70', 'F-02', 'MIRO'] },
];
describe('mastery', () => {
  it('levels and labels', () => {
    expect(LEVELS).toHaveLength(5);
    expect([null, 0, 0.3, 0.7, 0.9].map(level)).toEqual([0, 1, 2, 3, 4]);
  });
  it('combines recall, tests and cases; untouched topics stay null, visited ones start at 0', () => {
    const IVS = { a1: { r: 1 }, a2: { r: 0.5 } };
    const st = topics(['gl', 'ap', 'mm', 'sd'], { bank, IVS, recall: (x) => x.r, tests: { ap: [4, 2] }, cases: { mm: [1, 1] }, seen: new Set(['sd']) });
    expect(st.gl.q).toEqual({ n: 3, practised: 2, rec: 1.5 }); expect(st.gl.m).toBeCloseTo(0.5);
    expect(st.ap.m).toBeCloseTo((0 * 3 + 0.5) / 4); // questions not practised count 0, tests 2 of 4
    expect(st.mm.m).toBeCloseTo((0 * 3 + 1) / 4);
    expect(st.sd.m).toBe(0); expect(st.sd.lv).toBe(1);
    expect(average(st, ['gl', 'sd'])).toBeCloseTo(0.25);
    expect(weakest(st, 2)).toEqual(['ap', 'mm']);
    expect(topics(['gl'], { bank }).gl.m).toBeNull();
  });
  it('tally', () => { const T = {}; tally(T, 'gl', true); tally(T, 'gl', false); expect(T).toEqual({ gl: [2, 1] }); });
});
describe('mock exam', () => {
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  it('builds multiple choice questions in scope with the right answer among four distinct options', () => {
    const qs = build(bank, { ids: new Set(['gl', 'ap']), n: 5, rnd });
    expect(qs.length).toBe(5);
    for (const q of qs) { expect(['gl', 'ap']).toContain(q.n); expect(q.opts).toContain(q.a); expect(new Set(q.opts).size).toBe(q.opts.length); expect(q.opts.length).toBe(4); }
  });
  it('scores by area and topic and counts unanswered', () => {
    const qs = [{ a: 'x', cl: 'fin', n: 'gl' }, { a: 'y', cl: 'fin', n: 'ap' }, { a: 'z', cl: 'log', n: 'mm' }];
    const r = score(qs, ['x', 'n', null]);
    expect(r).toMatchObject({ n: 3, ok: 1, pct: 33, wrong: [1, 2], unanswered: 1 });
    expect(r.byCl).toEqual({ fin: [2, 1], log: [1, 0] }); expect(r.byNode.gl).toEqual([1, 1]);
  });
  it('clock', () => { expect(clock(65)).toBe('1:05'); expect(clock(-3)).toBe('0:00'); });
});
