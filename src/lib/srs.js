// Spaced repetition for Interview practice: FSRS-6 (ts-fsrs, MIT) behind a small, pure API.
// Stored entry per question (localStorage 'sapkg-iv'): { b, due, seen, f }
//   b, due, seen: the older Leitner fields (box 0-5, due day in ms, last seen day). Kept up to date
//                 so older pages and copied progress still read sensibly.
//   f: FSRS card { due, s (stability, days), d (difficulty), st (state), r (reps), l (lapses), lr (last review), sd, ls }
import { fsrs, generatorParameters, createEmptyCard, Rating, State } from 'ts-fsrs';

export const DAY = 864e5;
export const RATING = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy };
const F = fsrs(generatorParameters({ request_retention: 0.9, enable_fuzz: true, enable_short_term: true }));
const LEITNER_DAYS = [0, 0.5, 1, 3, 7, 14]; // interval a Leitner box stood for = FSRS stability at 90% recall

const dayOf = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return +d; };

/** FSRS card for a stored entry; entries from the older Leitner boxes are converted. */
export function toCard(st, now = Date.now()) {
  if (st && st.f) {
    const f = st.f;
    return { due: new Date(f.due), stability: f.s, difficulty: f.d, state: f.st, reps: f.r, lapses: f.l,
      last_review: f.lr ? new Date(f.lr) : undefined, scheduled_days: f.sd || 0, learning_steps: f.ls || 0, elapsed_days: 0 };
  }
  if (!st || !st.b) return createEmptyCard(new Date(now));
  const s = LEITNER_DAYS[Math.min(5, st.b)] || 0.5, due = st.due || now;
  return { due: new Date(due), stability: s, difficulty: 5, state: State.Review, reps: st.b, lapses: 0,
    last_review: new Date(st.seen || due - s * DAY), scheduled_days: Math.round(s), learning_steps: 0, elapsed_days: 0 };
}

function boxFor(c) { // approximate Leitner box, for older pages and the import merge
  if (c.state === State.New) return 0;
  if (c.state !== State.Review) return 1;
  return c.stability < 3 ? 2 : c.stability < 7 ? 3 : c.stability < 21 ? 4 : 5;
}
function store(c, now) {
  return { b: boxFor(c), due: +c.due, seen: dayOf(now),
    f: { due: +c.due, s: c.stability, d: c.difficulty, st: c.state, r: c.reps, l: c.lapses, lr: c.last_review ? +c.last_review : now, sd: c.scheduled_days, ls: c.learning_steps } };
}

/** Record an answer. rating: RATING.again | hard | good | easy. Returns the new stored entry. */
export function review(st, rating, now = Date.now()) {
  return store(F.next(toCard(st, now), new Date(now), rating).card, now);
}

/** When each rating would bring the question back, as short text ("10 min", "3 days"). */
export function preview(st, now = Date.now()) {
  const c = toCard(st, now), out = {};
  for (const [k, r] of Object.entries(RATING)) out[k] = span(+F.next(c, new Date(now), r).card.due - now);
  return out;
}
export function span(ms) {
  const m = Math.max(1, Math.round(ms / 6e4));
  if (m < 60) return m + ' min';
  const h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour' : ' hours');
  const d = Math.round(ms / DAY); if (d < 60) return d + (d === 1 ? ' day' : ' days');
  const mo = Math.round(d / 30); return mo + ' months';
}

/** Due today (anything due before tomorrow starts). */
export const isDue = (st, now = Date.now()) => !!st && (st.f ? st.f.due : st.due) < dayOf(now) + DAY;

/** Chance (0-1) of recalling this question at time `at`; null for a question never answered. */
export function recall(st, at = Date.now()) {
  if (!st || !(st.f || st.b)) return null;
  const c = toCard(st, at);
  if (c.state === State.New) return null;
  return F.retrievability(c, new Date(Math.max(at, +(c.last_review || at))), false);
}

/** Counts for the progress row: new, learning, review due, review not yet due, strong (stability >= 21 days). */
export function summary(ids, IVS, now = Date.now()) {
  const o = { fresh: 0, learning: 0, due: 0, later: 0, strong: 0 };
  for (const id of ids) {
    const st = IVS[id];
    if (!st || !(st.f || st.b)) { o.fresh++; continue; }
    const c = toCard(st, now);
    if (c.state !== State.Review) o.learning++;
    else if (isDue(st, now)) o.due++;
    else if (c.stability >= 21) o.strong++;
    else o.later++;
  }
  return o;
}

/** Interview-day forecast: average recall over practised questions on `day`, and how many fall below 90%. */
export function forecast(ids, IVS, day) {
  let n = 0, sum = 0, weak = 0;
  for (const id of ids) { const r = recall(IVS[id], day); if (r == null) continue; n++; sum += r; if (r < 0.9) weak++; }
  return { practised: n, avg: n ? sum / n : null, weak };
}

/** Merge copied progress into ours: newer review wins. Accepts FSRS and older Leitner entries. */
export function merge(IVS, inc) {
  let n = 0;
  if (!inc || typeof inc !== 'object') return 0;
  for (const [k, v] of Object.entries(inc)) {
    if (!v || typeof v !== 'object' || (typeof v.b !== 'number' && !v.f)) continue;
    const when = (e) => (e && (e.f ? e.f.lr : e.seen)) || 0, o = IVS[k];
    if (!o || when(v) > when(o) || (when(v) === when(o) && (v.b || 0) > (o.b || 0))) {
      const e = { b: Math.max(0, Math.min(5, +v.b || 0)), due: +v.due || 0, seen: +v.seen || 0 };
      if (v.f && typeof v.f === 'object') {
        const f = v.f, num = (x) => (Number.isFinite(+x) ? +x : 0);
        e.f = { due: num(f.due), s: num(f.s), d: num(f.d), st: Math.max(0, Math.min(3, num(f.st))), r: num(f.r), l: num(f.l), lr: num(f.lr), sd: num(f.sd), ls: num(f.ls) };
      }
      IVS[k] = e; n++;
    }
  }
  return n;
}
