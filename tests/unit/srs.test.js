import { describe, it, expect } from 'vitest';
import { review, RATING, isDue, recall, summary, forecast, merge, toCard, preview, DAY } from '../../src/lib/srs.js';
const T0 = new Date('2026-12-17T09:00:00').getTime();

describe('FSRS interview scheduling', () => {
  it('a new question answered Good comes back later, Again comes back within minutes', () => {
    const g = review(undefined, RATING.good, T0), a = review(undefined, RATING.again, T0);
    expect(g.f.due).toBeGreaterThan(a.f.due);
    expect(a.f.due - T0).toBeLessThan(60 * 60e3);
  });
  it('repeated Good answers space out further each time', () => {
    let st, t = T0, gaps = [];
    for (let i = 0; i < 5; i++) { st = review(st, RATING.good, t); gaps.push(st.f.due - t); t = st.f.due; }
    for (let i = 2; i < gaps.length; i++) expect(gaps[i]).toBeGreaterThan(gaps[i - 1]);
    expect(st.b).toBeGreaterThanOrEqual(3);
  });
  it('Easy > Good > Hard > Again in the next interval', () => {
    let st; let t = T0; for (let i = 0; i < 3; i++) { st = review(st, RATING.good, t); t = st.f.due; }
    const due = (r) => review(st, r, t).f.due;
    expect(due(RATING.easy)).toBeGreaterThan(due(RATING.good));
    expect(due(RATING.good)).toBeGreaterThan(due(RATING.hard));
    expect(due(RATING.hard)).toBeGreaterThan(due(RATING.again));
    expect(Object.keys(preview(st, t))).toEqual(['again', 'hard', 'good', 'easy']);
  });
  it('older Leitner progress converts without loss of its due date', () => {
    const old = { b: 4, due: T0 + 2 * DAY, seen: T0 - 5 * DAY };
    const c = toCard(old, T0);
    expect(+c.due).toBe(old.due);
    expect(c.stability).toBe(7);
    expect(isDue(old, T0)).toBe(false);
    expect(isDue(old, T0 + 2 * DAY)).toBe(true);
    expect(recall(old, T0)).toBeGreaterThan(0.85);
    const next = review(old, RATING.good, old.due);
    expect(next.f.s).toBeGreaterThan(7);
  });
  it('recall fades over time and the forecast counts weak questions', () => {
    const st = review(undefined, RATING.good, T0);
    expect(recall(st, T0 + DAY)).toBeGreaterThan(recall(st, T0 + 30 * DAY));
    const IVS = { a: st, b: { b: 5, due: T0 + 14 * DAY, seen: T0 } };
    const f = forecast(['a', 'b', 'c'], IVS, T0 + 30 * DAY);
    expect(f.practised).toBe(2); expect(f.weak).toBeGreaterThanOrEqual(1); expect(f.avg).toBeLessThan(1);
    expect(summary(['a', 'b', 'c'], IVS, T0).fresh).toBe(1);
  });
  it('merge keeps the newer review and ignores junk', () => {
    const mine = { q: review(undefined, RATING.good, T0) };
    const theirs = { q: review(undefined, RATING.again, T0 + DAY), junk: 5, bad: { x: 1 } };
    expect(merge(mine, theirs)).toBe(1);
    expect(mine.q.f.lr).toBe(T0 + DAY);
    expect(mine.junk).toBeUndefined();
  });
});
