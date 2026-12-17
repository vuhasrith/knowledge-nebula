import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { esc, evalX, tcSplit } from '../../src/lib/core.js';

describe('esc', () => {
  it('escapes every HTML-significant character', () => expect(esc(`<a href="x" onclick='y'>&</a>`)).toBe('&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;'));
  it('handles null and numbers', () => { expect(esc(null)).toBe(''); expect(esc(0)).toBe('0'); });
});

describe('tcSplit', () => {
  const codes = (x) => tcSplit(x).filter((p, i) => i % 2 === 0 && p.trim());
  it('splits on " / " and commas', () => expect(codes('FB50 / FB01, F-02')).toEqual(['FB50', 'FB01', 'F-02']));
  it('keeps codes that contain a slash', () => { expect(codes('V/08')).toEqual(['V/08']); expect(codes('/IWFND/MAINT_SERVICE')).toEqual(['/IWFND/MAINT_SERVICE']); });
});

describe('evalX', () => {
  it('follows operator precedence and brackets', () => expect(evalX('2+3*4-(1+1)', {})).toBe(12));
  it('reads variables and functions', () => expect(evalX('round(max(a,b)/3)', { a: 10, b: 20 })).toBe(6.67));
  it('compares', () => { expect(evalX('a>=5', { a: 5 })).toBe(1); expect(evalX('a<5', { a: 5 })).toBe(0); });
  it('refuses anything outside the grammar', () => {
    for (const bad of ['alert(1)', 'a.constructor', 'x', '2 2', 'window']) expect(() => evalX(bad, { a: 1 })).toThrow();
  });
  it('gives the same results as the Python build for every scenario formula', () => {
    const KG = JSON.parse(readFileSync('guides/sap/data/sap-knowledge-graph.json', 'utf8'));
    const cases = [];
    for (const sc of KG.scenarios) {
      if (!sc.sim) continue;
      const V = Object.fromEntries(sc.sim.inputs.map((i) => [i.k, +i.v]));
      for (const [k, f] of sc.sim.vars || []) { cases.push([f, { ...V }]); V[k] = evalX(f, V); }
      for (const e of sc.sim.entries) for (const l of e.lines) for (const f of [l[1], l[2], e.if]) if (f) cases.push([f, { ...V }]);
    }
    expect(cases.length).toBeGreaterThan(100);
    const py = JSON.parse(execFileSync('python3', ['-c', `import json,sys;sys.path.insert(0,'tools');import build;print(json.dumps([build.eval_expr(f,v) for f,v in json.load(sys.stdin)]))`], { input: JSON.stringify(cases) }).toString());
    cases.forEach(([f, v], i) => expect(evalX(f, v), f).toBeCloseTo(py[i], 6));
  });
});

import { readKG } from '../../src/lib/core.js';
describe('readKG', () => {
  it('reads plain JSON and the packed form made by tools/build.py', async () => {
    expect(await readKG('{"a":1}')).toEqual({ a: 1 });
    const packed = execFileSync('python3', ['-c', `import sys;sys.path.insert(0,'tools');import build;print(build.pack({"a":[1,"é<\/x>"]}))`]).toString();
    expect(packed.startsWith('gz:')).toBe(true);
    expect(await readKG(packed)).toEqual({ a: [1, 'é</x>'] });
  });
});
