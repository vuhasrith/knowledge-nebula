import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
const KG = JSON.parse(readFileSync('guides/sap/data/sap-knowledge-graph.json', 'utf8'));
describe('content', () => {
  it('no interview question is asked twice (topic quizzes + scenario interview angles)', () => {
    const qs = [...KG.nodes.flatMap((n) => (n.topic?.quiz || []).map((q) => q[0])), ...KG.scenarios.flatMap((s) => (s.interview || []).map((q) => q[0]))];
    const seen = new Set(), dup = [];
    for (const q of qs) { if (seen.has(q)) dup.push(q); seen.add(q); }
    expect(dup).toEqual([]);
  });
  it('every non-concept topic is used by at least one scenario', () => {
    const used = new Set(KG.scenarios.flatMap((s) => [s.node, ...(s.nodes || [])]));
    expect(KG.nodes.filter((n) => n.cluster !== 'acct' && !used.has(n.id)).map((n) => n.id)).toEqual([]);
  });
  it('checked Why texts carry real sources; unchecked ones stay plain text (shown unverified)', () => {
    const W = Object.values(KG.ivwhy || {});
    const checked = W.filter((w) => typeof w === 'object');
    expect(checked.length).toBeGreaterThan(150);
    for (const w of checked) { expect(w.t.length).toBeGreaterThan(0); for (const s of w.s) { expect(KG.sources[s], s).toBeTruthy(); expect(s).not.toBe('RVW'); } }
  });
});
