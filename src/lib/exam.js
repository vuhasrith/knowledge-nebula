// Timed mock exam (Plan 11.5): certification-style format (timed, multiple choice, no feedback until
// the end) built only from the guide's own question bank. Open questions become multiple choice with
// three distractors taken from other answers in the same area.
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** Questions for an exam. bank items {id,k,n,cl,q,a,s,pool?,qq?}; ids = Set of topic ids or null for all;
 *  text(b) = question text for a multiple-choice drill item. About 60% concept questions, the rest drills. */
export function build(bank, { ids = null, n = 20, rnd = Math.random, text = (b) => b.qq || b.q } = {}) {
  const inScope = bank.filter((b) => !ids || ids.has(b.n));
  const open = inScope.filter((b) => b.k === 'open'), mcq = inScope.filter((b) => b.k !== 'open' && b.pool && b.pool.length >= 3);
  const allOpen = bank.filter((b) => b.k === 'open');
  const nOpen = Math.min(open.length, Math.max(n - mcq.length, Math.round(n * 0.6)));
  const pick = [...shuffle(open.slice(), rnd).slice(0, nOpen), ...shuffle(mcq.slice(), rnd).slice(0, n - nOpen)];
  return shuffle(pick, rnd).map((b) => {
    let wrong;
    if (b.k === 'open') {
      // distractors: same kind of question (id prefix) in the same area if possible, closest in length, so the right
      // answer does not stand out by its shape
      const kind = (x) => x.id.split(':')[0], uniq = (xs) => [...new Set(xs.filter((x) => x.a !== b.a).map((x) => x.a))];
      const tiers = [uniq(allOpen.filter((x) => x.cl === b.cl && kind(x) === kind(b) && x.n !== b.n)), uniq(allOpen.filter((x) => x.cl === b.cl && x.n !== b.n)), uniq(allOpen.filter((x) => kind(x) === kind(b))), uniq(allOpen)];
      const pool = tiers.find((t) => t.length >= 3) || tiers[3];
      const near = pool.slice().sort((x, y) => Math.abs(x.length - b.a.length) - Math.abs(y.length - b.a.length)).slice(0, 6);
      wrong = shuffle(near, rnd).slice(0, 3);
    } else wrong = shuffle(b.pool.filter((x) => x !== b.a), rnd).slice(0, 3);
    return { id: b.id, n: b.n, cl: b.cl, k: b.k, q: b.k === 'open' ? b.q : text(b), a: b.a, opts: shuffle([b.a, ...wrong], rnd), s: b.s || [] };
  });
}

/** Score answers (array of chosen option text or null). */
export function score(qs, answers) {
  const byCl = {}, byNode = {}, wrong = [];
  let ok = 0;
  qs.forEach((q, i) => {
    const good = answers[i] != null && answers[i] === q.a;
    if (good) ok++; else wrong.push(i);
    for (const [T, k] of [[byCl, q.cl], [byNode, q.n]]) { const r = (T[k] = T[k] || [0, 0]); r[0]++; if (good) r[1]++; }
  });
  const n = qs.length;
  return { n, ok, pct: n ? Math.round((ok / n) * 100) : 0, byCl, byNode, wrong, unanswered: answers.filter((a, i) => i < n && a == null).length + Math.max(0, n - answers.length) };
}

/** mm:ss for a number of seconds. */
export const clock = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
