// Architect case lab (Plan 11.4): pick an option for a design case, write the reasoning, then see
// how the pick fits, which decision drivers the reasoning covers (plain word matching from recall.js,
// no AI) and the sourced model answer. Also writes an architecture decision record (Markdown).
import { covered } from './recall.js';

const FIT = ['Weak fit', 'Possible', 'Best fit'];
/** Label of an option's fit (0 weak, 1 possible, 2 best). */
export const fitLabel = (f) => FIT[f] || '';

/** Score a pick and reasoning: fit of the picked option, ticks per driver, share of drivers covered. */
export function score(cs, pick, reasoning) {
  const o = cs.options[pick];
  const ticks = covered(reasoning || '', cs.drivers);
  const n = ticks.filter(Boolean).length;
  return { fit: o ? o.fit : -1, best: cs.options.findIndex((x) => x.fit === 2), ticks, covered: n, share: cs.drivers.length ? n / cs.drivers.length : 0 };
}

/** One-line verdict for a scored answer. */
export function verdict(r) {
  if (r.fit < 0) return 'Pick an option first.';
  const d = r.share >= 0.999 ? 'and your reasoning covers every driver' : r.share >= 0.5 ? 'and your reasoning covers most drivers' : 'but your reasoning misses most drivers';
  return r.fit === 2 ? `Best fit, ${d}.` : r.fit === 1 ? `Possible, but not the best fit, ${d.replace(/^but /, 'and ')}.` : `Weak fit: look at how the options play out.`;
}

const line = (s) => String(s || '').replace(/\s+/g, ' ').trim();
/** Architecture decision record in Markdown. src = [[id, title, url]] of the case's sources. */
export function adr(cs, ans, date, src) {
  const a = ans || {}, o = cs.options[a.pick];
  const out = [`# Decision record: ${line(cs.title)}`, '', `Date: ${date}  `, `Status: ${o ? 'Decided' : 'Open'}`, '', '## Context', '', line(cs.context), '', `Question: ${line(cs.ask)}`, '', '## Options considered', ''];
  cs.options.forEach((x, i) => out.push(`${i + 1}. **${line(x.t)}**${i === a.pick ? ' (chosen)' : ''}: ${line(x.out)} _${fitLabel(x.fit)}._`));
  out.push('', '## Decision', '', o ? line(o.t) : 'Not decided yet.', '', '## Reasoning', '', line(a.why) || '(none written)', '', '## Consequences', '');
  if (o) out.push(line(o.out), '');
  out.push('Model answer from the guide: ' + line(cs.model), '', '## Risks to watch', '');
  (cs.risks || []).forEach((r) => out.push(`- ${line(r[0])}: ${line(r[1])}`));
  if (!(cs.risks || []).length) out.push('- None listed.');
  out.push('', '## Decision drivers', '');
  const t = covered(a.why || '', cs.drivers);
  cs.drivers.forEach((d, i) => out.push(`- [${t[i] ? 'x' : ' '}] ${line(d)}`));
  out.push('', '## Sources', '');
  (src || []).forEach((s) => out.push(`- ${line(s[1])}${s[2] ? ` <${s[2]}>` : ''}`));
  return out.join('\n') + '\n';
}

/** Saved answers: {caseId: {pick, why, done}}; ignores anything malformed. */
export function load(text) {
  try { const o = JSON.parse(text || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; }
}
