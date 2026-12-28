import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as MM from '../../src/lib/mindmap.js';
const KG = JSON.parse(readFileSync(new URL('../../guides/sap/data/sap-knowledge-graph.json', import.meta.url)));
const PY = JSON.parse(readFileSync(new URL('../../guides/python/data/python-knowledge-graph.json', import.meta.url)));

describe('mind map', () => {
  const T = MM.build(KG);
  it('has one branch per module and every topic under its module', () => {
    expect(T.kids.map((m) => m.id.slice(2))).toEqual(KG.clusters.filter((c) => !c.ghost && KG.nodes.some((n) => n.cluster === c.id)).map((c) => c.id));
    const topics = T.kids.flatMap((m) => m.kids.map((t) => t.id.slice(2)));
    expect(new Set(topics)).toEqual(new Set(KG.nodes.map((n) => n.id)));
  });
  it('leaves point at real T-codes, tables and topics', () => {
    const gl = MM.find(T, 't:gl');
    const tc = gl.kids.find((g) => g.label === 'T-codes');
    expect(tc.kids.some((x) => x.act && x.act.t === 'card' && x.act.v === 'FB08')).toBe(true);
    const walk = (n, f) => { f(n); n.kids.forEach((k) => walk(k, f)); };
    walk(T, (n) => {
      if (!n.act) return;
      if (n.act.t === 'card') expect(KG.tcodes[n.act.v]).toBeTruthy();
      if (n.act.t === 'table') expect(KG.tables[n.act.v]).toBeTruthy();
      if (n.act.t === 'topic') expect(KG.nodes.some((x) => x.id === n.act.v)).toBe(true);
    });
  });
  it('works for a guide without T-codes', () => {
    const P = MM.build(PY);
    expect(P.kids.length).toBeGreaterThan(3);
    expect(P.kids[0].kids[0].kids.some((g) => g.label === 'Key ideas')).toBe(true);
    expect(P.kids.flatMap((m) => m.kids).some((t) => t.kids.some((g) => g.label === 'T-codes'))).toBe(false);
  });
  it('searches, opening the path to each match', () => {
    const r = MM.search(T, 'fb08');
    expect(r.hits.size).toBeGreaterThan(0);
    expect(r.open.has('mm')).toBe(true);
    expect(r.open.has('m:fin')).toBe(true);
  });
  it('lays out only open branches, parents centred on their children', () => {
    const R = MM.find(T, 'm:fin');
    const L = MM.layout(R, new Set([R.id]));
    expect(L.items.length).toBe(1 + R.kids.length);
    const kids = L.items.filter((i) => i.parent === L.items[0]);
    expect(L.items[0].y).toBeCloseTo((kids[0].y + kids[kids.length - 1].y) / 2);
    expect(kids.every((k) => k.x > L.items[0].x + L.items[0].w)).toBe(true);
  });
  it('exports Markdown and OPML outlines', () => {
    const R = MM.find(T, 't:gl');
    const md = MM.toMarkdown(R);
    expect(md.startsWith('# General Ledger\n')).toBe(true);
    expect(md).toContain('- T-codes\n');
    const op = MM.toOPML(R);
    expect(op).toContain('<opml version="2.0">');
    expect((op.match(/<outline /g) || []).length).toBe(MM.count(R));
  });
});
