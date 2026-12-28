import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import * as PJ from '../../src/lib/project.js';
const KG = JSON.parse(readFileSync(new URL('../../guides/sap/data/sap-knowledge-graph.json', import.meta.url)));
const ph = (id) => KG.project.phases.find((p) => p.id === id);

describe('project simulation', () => {
  it('expands tasks against path and modules', () => {
    const g = PJ.fresh('greenf', ['fin']), c = PJ.fresh('conv', ['fin', 'log']);
    const dep = (s) => PJ.items(KG, ph('deploy'), s).map((i) => i.key);
    expect(dep(g).some((k) => k.includes('dmcload'))).toBe(true);
    expect(dep(g).some((k) => k.includes('convsand'))).toBe(false);
    expect(dep(c).some((k) => k.includes('convsand'))).toBe(true);
    expect(dep(c).filter((k) => k.startsWith('deploy:exam')).length).toBe(2);
    const cfg = PJ.items(KG, ph('realize'), g).filter((i) => i.k === 'config');
    const groups = KG.nodes.filter((n) => n.cluster === 'fin').reduce((a, n) => a + ((n.topic && n.topic.config) || []).length, 0);
    expect(cfg.length).toBe(groups);
    expect(new Set(PJ.items(KG, ph('realize'), c).map((i) => i.key)).size).toBe(PJ.items(KG, ph('realize'), c).length);
  });
  it('counts manual ticks and automatic checks', () => {
    const s = PJ.fresh('greenf', ['fin']);
    const it = PJ.items(KG, ph('prepare'), s);
    const org = it.find((i) => i.k === 'org');
    expect(PJ.isDone(org, s, { orgOk: () => true })).toBe(true);
    expect(PJ.isDone(org, s, {})).toBe(false);
    s.done[it[0].key] = 1;
    expect(PJ.isDone(it[0], s)).toBe(true);
  });
  it('scores gates and open tasks, clamps, and gives a verdict', () => {
    const s = PJ.fresh('greenf', ['fin']);
    expect(PJ.health(KG, s).h).toBe(PJ.START_HEALTH);
    const cs = KG.cases.find((c) => c.id === ph('prepare').gate);
    s.gates.prepare = cs.options.findIndex((o) => o.fit === 2);
    const req = PJ.items(KG, ph('prepare'), s).filter((i) => !i.opt).length;
    expect(PJ.health(KG, s).h).toBe(PJ.START_HEALTH + 10 - 2 * req);
    PJ.items(KG, ph('prepare'), s).forEach((i) => { s.done[i.key] = 1; });
    expect(PJ.health(KG, s).h).toBe(PJ.START_HEALTH + 10);
    expect(PJ.verdict(85)).toBe('Smooth go-live'); expect(PJ.verdict(40)).toBe('Troubled go-live');
    expect(PJ.finished(KG, s)).toBe(false);
  });
  it('exports a Markdown plan and loads saved state safely', () => {
    const s = PJ.fresh('sdt', ['ctrl']);
    const md = PJ.toMarkdown(KG, s);
    expect(md).toContain('# Project plan: Selective data transition');
    expect(md).toContain('## Realize');
    expect(PJ.load('junk')).toBe(null);
    expect(PJ.load(JSON.stringify(s)).path).toBe('sdt');
  });
});
