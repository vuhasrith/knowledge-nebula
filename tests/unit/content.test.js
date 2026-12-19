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

// 11.6: a third-party (tier 4) source is never the only support for a statement, except table field names
// (SAP does not publish its data dictionary openly, so tables rest on dictionary mirrors) and archived notes.
// Tier 5 items are allowed: the page marks them unverified.
import { describe as d2, it as i2, expect as e2 } from 'vitest';
import { readFileSync as rf2 } from 'node:fs';
d2('source tiers', () => {
  i2('no statement rests only on tier 4 sources', () => {
    const KG = JSON.parse(rf2(new URL('../../guides/sap/data/sap-knowledge-graph.json', import.meta.url)));
    const S = KG.sources, bad = [];
    // exempt: statements about tables that rest on data dictionary mirrors (Q_*, S_*), and the contributed project
    // documents (BBP, BBPC) the owner accepted as sources for generic standard settings; those may not grow
    const dict = (ks) => ks.every((k) => /^[QS]_/.test(k)), contrib = (ks) => ks.every((k) => k === 'BBP' || k === 'BBPC');
    let nContrib = 0;
    const only4 = (ks) => { if (!(ks.length && ks.every((k) => S[k] && S[k].tier === 4)) || dict(ks)) return false; if (contrib(ks)) { nContrib++; return false; } return true; };
    const walk = (o, path) => {
      if (Array.isArray(o)) {
        if (o.length && o.every((x) => typeof x === 'string' && S[x])) { if (only4(o)) bad.push(path); return; }
        o.forEach((x, i) => walk(x, path + '/' + i));
      } else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (k === 'archive' || k === 'tb') continue; walk(v, path + '/' + k); }
    };
    walk(KG.nodes, 'nodes'); walk(KG.scenarios, 'scenarios'); walk(KG.tcodes, 'tcodes'); walk(KG.cases || [], 'cases'); walk(KG.orgdesign || {}, 'orgdesign');
    e2(bad).toEqual([]);
    e2(nContrib).toBeLessThanOrEqual(26);
  });
});
