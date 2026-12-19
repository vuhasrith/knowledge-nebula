import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { score, verdict, adr, load, fitLabel } from '../../src/lib/caselab.js';
const KG = JSON.parse(readFileSync(new URL('../../guides/sap/data/sap-knowledge-graph.json', import.meta.url)));
const C = Object.fromEntries((KG.cases || []).map((c) => [c.id, c]));
describe('case lab', () => {
  it('every case has one best option, drivers, a model answer, a known scenario and known sources', () => {
    const scn = new Set(KG.scenarios.map((s) => s.id));
    expect(KG.cases.length).toBeGreaterThanOrEqual(10);
    for (const c of KG.cases) {
      expect(c.options.filter((o) => o.fit === 2)).toHaveLength(1);
      expect(c.drivers.length).toBeGreaterThan(0); expect(c.model.length).toBeGreaterThan(40);
      expect(scn.has(c.ref)).toBe(true);
      for (const s of c.s) expect(KG.sources[s]).toBeTruthy();
    }
  });
  it('the model answer covers most of its own drivers (drivers are written from it)', () => {
    for (const c of KG.cases) expect(score(c, 0, c.model).share, c.id).toBeGreaterThanOrEqual(0.5);
  });
  it('scores the pick and the reasoning', () => {
    const c = C.coarea;
    const good = score(c, 1, 'No. It needs the same operational chart of accounts and fiscal year variant; CO needs one period calendar. Design first: very hard to change after postings.');
    expect(good.fit).toBe(2); expect(good.best).toBe(1); expect(good.share).toBe(1);
    expect(verdict(good)).toMatch(/^Best fit, and your reasoning covers every driver/);
    const bad = score(c, 0, 'Group reporting is nicer');
    expect(bad.fit).toBe(0); expect(bad.covered).toBe(0); expect(verdict(bad)).toMatch(/^Weak fit/);
    expect(verdict(score(c, undefined, ''))).toMatch(/Pick an option/);
    expect(fitLabel(1)).toBe('Possible');
  });
  it('writes a decision record with all sections', () => {
    const md = adr(C.idocroute, { pick: 0, why: 'New SM59 destination, WE21 port, WE20 partner profile' }, '2026-12-19', [['H_IDOC', 'SAP Help: IDoc', 'https://x']]);
    for (const h of ['# Decision record:', '## Context', '## Options considered', '## Decision', '## Reasoning', '## Consequences', '## Risks to watch', '## Decision drivers', '## Sources']) expect(md).toContain(h);
    expect(md).toContain('(chosen)'); expect(md).toContain('- [x] New tRFC port in WE21'); expect(md).toContain('<https://x>');
    expect(adr(C.path, {}, 'd', [])).toContain('Status: Open');
  });
  it('load ignores bad input', () => {
    expect(load('nope')).toEqual({}); expect(load('[1]')).toEqual({}); expect(load('{"a":{"pick":1}}')).toEqual({ a: { pick: 1 } });
  });
});
