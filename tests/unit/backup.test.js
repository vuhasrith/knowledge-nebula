import { describe, it, expect } from 'vitest';
import { collect, restore, fileName } from '../../src/lib/backup.js';
const mem = (o = {}) => { const m = new Map(Object.entries(o)); return { get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), m }; };
describe('progress backup', () => {
  it('collects only app keys and restores them elsewhere', () => {
    const a = mem({ 'sapkg-iv': '{"x":1}', 'kn-ledger:ERP': '[]', other: 'no' });
    const b = collect(a, 'ERP Knowledge Atlas', new Date('2026-12-19T00:00:00Z'));
    expect(Object.keys(b.keys).sort()).toEqual(['kn-ledger:ERP', 'sapkg-iv']);
    const c = mem({ 'sapkg-iv': 'old', keep: '1' });
    expect(restore(c, JSON.stringify(b))).toBe(2);
    expect(c.getItem('sapkg-iv')).toBe('{"x":1}'); expect(c.getItem('keep')).toBe('1');
  });
  it('rejects other files and foreign keys', () => {
    const c = mem();
    expect(() => restore(c, 'hello')).toThrow(/not a progress backup/);
    expect(() => restore(c, '{"kind":"x","keys":{}}')).toThrow();
    expect(restore(c, JSON.stringify({ kind: 'knowledge-nebula-progress', keys: { evil: 'x', 'kn-woke:A': '[]' } }))).toBe(1);
    expect(c.getItem('evil')).toBe(null);
  });
  it('names the file after the guide and date', () => {
    expect(fileName('ERP Knowledge Atlas', new Date('2026-12-19T05:00:00Z'))).toBe('erp-knowledge-atlas-progress-2026-12-19.json');
  });
});
