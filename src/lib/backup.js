// Progress backup: every key this app keeps in localStorage ('sapkg-*' and 'kn-*') in one JSON file.
export const KIND = 'knowledge-nebula-progress';
export const PREFIXES = ['sapkg-', 'kn-'];
const ours = k => PREFIXES.some(p => k.startsWith(p));
export function collect(store, title, now = new Date()) {
  const keys = {};
  for (let i = 0; i < store.length; i++) { const k = store.key(i); if (k && ours(k)) keys[k] = store.getItem(k); }
  return { kind: KIND, v: 1, title: String(title || ''), saved: now.toISOString(), keys };
}
// Returns the number of keys written. Throws Error with a readable message on a bad file.
export function restore(store, text) {
  let o; try { o = JSON.parse(text); } catch (e) { throw new Error('This file is not a progress backup.'); }
  if (!o || o.kind !== KIND || typeof o.keys !== 'object' || !o.keys) throw new Error('This file is not a progress backup.');
  let n = 0;
  for (const [k, v] of Object.entries(o.keys)) { if (ours(k) && typeof v === 'string') { store.setItem(k, v); n++; } }
  return n;
}
export const fileName = (title, now = new Date()) => (String(title || 'guide').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'guide') + '-progress-' + now.toISOString().slice(0, 10) + '.json';
