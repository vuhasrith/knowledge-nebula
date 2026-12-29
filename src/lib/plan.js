// Daily study plan: a role path (KG.roles) spread over N days. Topic days teach one topic (read, practise its questions,
// build one of its journal entries); every 7th day reviews; the last two days are mock-exam days. Built only from the
// guide's own content. Pure functions, no DOM.
export const DAY = 864e5;
const dkey = (t) => new Date(t).toISOString().slice(0, 10);
export const dayStart = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };

export const fresh = (role, days, now = Date.now()) => ({ v: 1, role, days, start: dayStart(now), done: {} });
export function load(text) {
  try {
    const s = JSON.parse(text || 'null');
    if (!s || s.v !== 1 || typeof s.role !== 'string' || !(s.days > 0) || !Number.isFinite(s.start)) return null;
    return { v: 1, role: s.role, days: Math.min(90, Math.round(s.days)), start: s.start, done: s.done && typeof s.done === 'object' ? s.done : {} };
  } catch { return null; }
}

const posting = (sc) => sc.sim && (sc.sim.entries || []).some((e) => !e.msg);

/** Days: [{ n, kind: 'topic'|'review'|'exam', nodes: [ids taught so far or today], items: [{ key, t, act, auto? }] }] */
export function build(KG, role, days) {
  const ro = (KG.roles || []).find((r) => r.id === role); if (!ro) return [];
  const byId = Object.fromEntries(KG.nodes.map((n) => [n.id, n])), SC = KG.scenarios || [];
  const topics = ro.nodes.filter((x) => byId[x]), cases = ro.cases || [], twins = ro.twins || [];
  const reviewDays = new Set(), examDays = new Set([days - 1, days].filter((x) => x >= 1));
  for (let d = 7; d <= days - 2; d += 7) reviewDays.add(d);
  const topicDays = []; for (let d = 1; d <= days; d++) if (!reviewDays.has(d) && !examDays.has(d)) topicDays.push(d);
  // spread topics evenly over topic days; extra topic days become 'go deeper' days on the topic before (never day 1-2)
  const assign = {}; topicDays.forEach((d, i) => { assign[d] = topics[Math.min(topics.length - 1, Math.floor(((i + 1) * topics.length) / Math.max(1, topicDays.length)))]; });
  const out = []; const learned = []; let ci = 0, ti = 0;
  for (let d = 1; d <= days; d++) {
    const items = [], k = (s) => `d${d}:${s}`;
    if (examDays.has(d)) {
      items.push({ key: k('exam'), t: d === days ? `Final mock exam: ${ro.title}` : 'Practise your weakest topics', act: d === days ? { t: 'exam', v: 'r:' + role } : { t: 'weak' }, auto: d === days ? { t: 'exam', v: 'r:' + role } : null });
      if (d !== days) items.push({ key: k('due'), t: 'Clear your due review questions', act: { t: 'iv', v: ro.nodes } });
      out.push({ n: d, kind: 'exam', nodes: [...learned], items }); continue;
    }
    if (reviewDays.has(d)) {
      items.push({ key: k('rev'), t: `Review questions of the ${learned.length} topics so far`, act: { t: 'iv', v: [...learned] } });
      if (cases.length && ci < cases.length) items.push({ key: k('case'), t: 'Design case', act: { t: 'case', v: cases[ci++] }, auto: { t: 'case', v: cases[ci - 1] } });
      else if (twins.length) { const tw = twins[ti++ % twins.length]; items.push({ key: k('twin'), t: 'Run a process twin end to end', act: { t: 'twin', v: tw }, auto: { t: 'twin', v: tw } }); }
      items.push({ key: k('mini'), t: `Mock exam: ${ro.title}`, act: { t: 'exam', v: 'r:' + role } });
      out.push({ n: d, kind: 'review', nodes: [...learned], items }); continue;
    }
    const id = assign[d], n = byId[id], again = learned.includes(id);
    if (!again) learned.push(id);
    items.push({ key: k('read'), t: again ? `Go deeper: ${n.title} (setup, Run and Build tabs)` : `Read: ${n.title}`, act: { t: 'topic', v: id } });
    items.push({ key: k('q'), t: `Practise the questions of ${n.title}`, act: { t: 'iv', v: [id] } });
    const sc = SC.find((s) => s.node === id && posting(s));
    if (sc) items.push({ key: k('chal'), t: `Build a journal entry: ${sc.title}`, act: { t: 'chal', v: sc.id }, auto: { t: 'chal', v: id } });
    out.push({ n: d, kind: 'topic', nodes: [id], items });
  }
  return out;
}

/** Plan day number for time now (1-based; may be < 1 before start or > days after the end). */
export const dayNo = (st, now = Date.now()) => Math.floor((dayStart(now) - st.start) / DAY) + 1;
export const dateOf = (st, n) => st.start + (n - 1) * DAY;

export function isDone(it, st, ctx = {}) {
  if (st.done[it.key]) return true;
  const a = it.auto; if (!a) return false;
  try {
    if (a.t === 'case') return !!(ctx.caseDone && ctx.caseDone(a.v));
    if (a.t === 'twin') return !!(ctx.twinDone && ctx.twinDone(a.v));
    if (a.t === 'chal') return !!(ctx.chalDone && ctx.chalDone(a.v));
    if (a.t === 'exam') return !!(ctx.examDone && ctx.examDone(a.v));
  } catch { return false; }
  return false;
}
export const dayDone = (day, st, ctx) => day.items.every((it) => isDone(it, st, ctx));

/** Streak: consecutive fully done days, counting back from today (today counts only when done). */
export function streak(D, st, now = Date.now(), ctx = {}) {
  let n = Math.min(dayNo(st, now), D.length), s = 0;
  if (n >= 1 && !dayDone(D[n - 1], st, ctx)) n--;
  for (; n >= 1 && dayDone(D[n - 1], st, ctx); n--) s++;
  return s;
}

/** Calendar file (.ics): one all-day event per plan day listing its tasks. */
export function toICS(D, st, title) {
  const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, (m) => '\\' + m).replace(/\n/g, '\\n');
  const ymd = (t) => dkey(t + 12 * 36e5).replace(/-/g, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Knowledge Nebula//Study plan//EN', 'CALSCALE:GREGORIAN'];
  for (const d of D) {
    const t = dateOf(st, d.n);
    L.push('BEGIN:VEVENT', `UID:plan-${st.role}-${st.start}-${d.n}@knowledge-nebula`, `DTSTAMP:${ymd(st.start)}T000000Z`, `DTSTART;VALUE=DATE:${ymd(t)}`, `DTEND;VALUE=DATE:${ymd(t + DAY)}`,
      `SUMMARY:${esc(`${title} · day ${d.n}${d.kind === 'review' ? ' (review)' : d.kind === 'exam' ? ' (exam)' : ''}`)}`, `DESCRIPTION:${esc(d.items.map((i) => '• ' + i.t).join('\n'))}`, 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
