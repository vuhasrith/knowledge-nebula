import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import * as P from '../../src/lib/plan.js';
const KG = JSON.parse(fs.readFileSync('guides/sap/data/sap-knowledge-graph.json', 'utf8'));
describe('study plan', () => {
  it('covers every role topic, review and exam days', () => {
    for (const r of KG.roles) for (const days of [14, 30, 60]) {
      const D = P.build(KG, r.id, days);
      expect(D.length).toBe(days);
      const taught = new Set(D.filter((d) => d.kind === 'topic').flatMap((d) => d.nodes));
      const ids = r.nodes.filter((x) => KG.nodes.some((n) => n.id === x));
      if (days >= ids.length + 4) expect(ids.every((x) => taught.has(x))).toBe(true);
      expect(D[days - 1].kind).toBe('exam');
      if (days >= 14) expect(D[6].kind).toBe('review');
      const keys = D.flatMap((d) => d.items.map((i) => i.key));
      expect(new Set(keys).size).toBe(keys.length);
      for (const d of D) for (const it of d.items) if (it.act.t === 'chal') expect(KG.scenarios.some((s) => s.id === it.act.v)).toBe(true);
    }
  });
  it('ticks, days and streak', () => {
    const now = new Date(2027, 0, 10, 15).getTime();
    const st = P.fresh('fi', 30, now - 3 * P.DAY);
    const D = P.build(KG, 'fi', 30);
    expect(P.dayNo(st, now)).toBe(4);
    for (const n of [2, 3]) for (const it of D[n - 1].items) st.done[it.key] = 1;
    expect(P.streak(D, st, now)).toBe(2);
    for (const it of D[3].items) st.done[it.key] = 1;
    expect(P.streak(D, st, now)).toBe(4 - 1);
    const ex = D[29].items.find((i) => i.auto && i.auto.t === 'exam');
    expect(P.isDone(ex, st, { examDone: (s) => s === 'r:fi' })).toBe(true);
    expect(P.load(JSON.stringify(st)).role).toBe('fi');
    expect(P.load('{"v":2}')).toBe(null);
  });
  it('calendar file', () => {
    const st = P.fresh('arch', 14, new Date(2027, 0, 1, 9).getTime());
    const ics = P.toICS(P.build(KG, 'arch', 14), st, 'Guide');
    expect(ics.match(/BEGIN:VEVENT/g).length).toBe(14);
    expect(ics).toContain('DTSTART;VALUE=DATE:20270101');
    expect(ics.split('\r\n').every((l) => !/[\n]/.test(l))).toBe(true);
  });
});
