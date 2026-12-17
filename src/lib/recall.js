// "Type your answer first": split a model answer into key points, see which ones a typed answer
// covers, and suggest an FSRS rating from the share covered. Plain word matching, no AI: the
// learner can always tick or untick points themselves.
const STOP = new Set('the a an and or of to in on for by with from is are be its it as at this that each which into than then can not but also when where who what how their there only per via'.split(' '));

/** Key points of a model answer: split on semicolons, arrows and sentence ends. */
export function keyPoints(answer) {
  const s = String(answer || '').trim();
  const parts = s.split(/;\s+|\s+→\s+|\.\s+(?=[A-Z0-9])/).map((p) => p.trim().replace(/[.;]+$/, '')).filter((p) => p.length > 1);
  const real = parts.filter((p) => words(p).length); // drop bare 'No.' / 'Yes.' openers
  return real.length ? real : [s];
}

const norm = (w) => w.toLowerCase().replace(/^[^a-z0-9#/]+|[^a-z0-9#/]+$/g, '');
const stem = (w) => (/^[a-z]+$/.test(w) && w.length > 5 ? w.slice(0, 5) : w);
/** Content words of a text, stemmed (codes such as FBZP, 2L, F-28 kept whole). */
export function words(text) {
  return [...new Set(String(text || '').split(/[\s,()'"“”:]+/).map(norm).filter((w) => w && (w.length > 2 || /\d/.test(w)) && !STOP.has(w)).map(stem))];
}

/** Share (0-1) of a point's content words found in the typed answer. */
export function cover(typed, point) {
  const T = new Set(words(typed)), P = words(point);
  if (!P.length) return 0;
  return P.filter((w) => T.has(w) || [...T].some((t) => t.length > 3 && w.length > 3 && (t.startsWith(w) || w.startsWith(t)))).length / P.length;
}
/** Points the typed answer covers (at least half of the point's words; all of them for a one- or two-word point). */
export function covered(typed, points) {
  return points.map((p) => { const c = cover(typed, p), n = words(p).length; return n <= 2 ? c >= 0.99 : c >= 0.5; });
}
/** Suggested rating from ticks: all → good, at least half → hard, else again. */
export function suggest(ticks) {
  if (!ticks.length) return null;
  const f = ticks.filter(Boolean).length / ticks.length;
  return f >= 0.999 ? 'good' : f >= 0.5 ? 'hard' : 'again';
}
