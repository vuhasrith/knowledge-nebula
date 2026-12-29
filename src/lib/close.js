// Close simulation (10.48): a closing cockpit over KG.close. Phases open in order; posting tasks run the guide's
// scenario simulators (only the named entries) with amounts scaled for the learner's company; a run can fail with one
// of that scenario's own common problems (an incident) that must be fixed before running again. Pure functions, no DOM.
import { simulate, balanced } from './ledger.js';
import { inputs } from './challenge.js';

export const INCIDENT_CHANCE = 0.35;
const FACTORS = [0.5, 1, 2, 3, 5];

export function fresh(mode, rnd = Math.random, now = Date.now()) {
  return { v: 1, mode: mode === 'year' ? 'year' : 'month', f: FACTORS[Math.floor(rnd() * FACTORS.length)], st: {}, inc: 0, t0: now, t1: null };
}
export function load(text) {
  try {
    const s = JSON.parse(text || 'null');
    if (!s || s.v !== 1 || !['month', 'year'].includes(s.mode) || !(s.f > 0) || typeof s.st !== 'object') return null;
    return { v: 1, mode: s.mode, f: s.f, st: s.st || {}, inc: +s.inc || 0, t0: +s.t0 || 0, t1: s.t1 ? +s.t1 : null };
  } catch { return null; }
}

/** Phases in scope for the mode, each with its tasks in scope. */
export function phases(KG, st) {
  const yr = st.mode === 'year';
  return (KG.close?.phases || []).filter((p) => yr || !p.year).map((p) => ({ ...p, tasks: p.tasks.filter((t) => yr || !t.year) })).filter((p) => p.tasks.length);
}
const phaseDone = (p, st) => p.tasks.every((t) => st.st[t.id]?.s === 'done');
/** Index of the first phase that is not done (= the open phase); phases.length when all are done. */
export function openPhase(KG, st) { const P = phases(KG, st); const i = P.findIndex((p) => !phaseDone(p, st)); return i < 0 ? P.length : i; }

/** 'waiting' | 'ready' | 'error' | 'done' */
export function status(KG, st, id) {
  const P = phases(KG, st), pi = P.findIndex((p) => p.tasks.some((t) => t.id === id));
  const s = st.st[id]?.s;
  if (s === 'done') return 'done';
  if (s === 'err') return 'error';
  return pi <= openPhase(KG, st) ? 'ready' : 'waiting';
}

export const findTask = (KG, id) => { for (const p of KG.close?.phases || []) for (const t of p.tasks) if (t.id === id) return t; return null; };

/** The entries a posting task makes for this close (scaled amounts). [{ when, lines }] */
export function entries(KG, st, t) {
  const sc = (KG.scenarios || []).find((s) => s.id === t.sc); if (!sc) return [];
  return simulate(sc.sim, inputs(sc, st.f)).filter((e) => t.when.includes(e.when) && e.lines.length && balanced(e.lines));
}

/**
 * Run a task. Returns { ok: true, ents } for a posting task (caller posts ents and calls done()),
 * { ok: true } for a status/check task, { ok: false, incident: [title, fix] } when the run fails,
 * or { ok: false, waiting: true } when its phase is not open yet.
 */
export function run(KG, st, id, rnd = Math.random) {
  const t = findTask(KG, id); if (!t) return { ok: false };
  const s = status(KG, st, id);
  if (s === 'waiting') return { ok: false, waiting: true };
  if (s === 'error' || s === 'done') return { ok: false };
  if (t.kind === 'post') {
    const sc = (KG.scenarios || []).find((x) => x.id === t.sc), errs = sc?.errors || [], had = st.st[id]?.had;
    if (errs.length && !had && rnd() < INCIDENT_CHANCE) {
      const i = Math.floor(rnd() * errs.length);
      st.st[id] = { s: 'err', inc: i, had: 1 }; st.inc++;
      return { ok: false, incident: errs[i] };
    }
    return { ok: true, ents: entries(KG, st, t) };
  }
  return { ok: true };
}
export function done(KG, st, id, docs = [], now = Date.now()) {
  const prev = st.st[id] || {};
  st.st[id] = { s: 'done', docs, ...(prev.had ? { had: 1, inc: prev.inc } : {}) };
  if (openPhase(KG, st) >= phases(KG, st).length && !st.t1) st.t1 = now;
}
/** Fix an incident: the task is ready again (no second incident for it). */
export function fix(st, id) { const p = st.st[id]; if (p?.s === 'err') st.st[id] = { had: 1, inc: p.inc }; }

export const finished = (KG, st) => openPhase(KG, st) >= phases(KG, st).length;

export function summary(KG, st) {
  const P = phases(KG, st), T = P.flatMap((p) => p.tasks);
  const docs = T.flatMap((t) => st.st[t.id]?.docs || []);
  return { tasks: T.length, done: T.filter((t) => st.st[t.id]?.s === 'done').length, incidents: st.inc, docs: docs.length, mins: st.t1 ? Math.max(1, Math.round((st.t1 - st.t0) / 6e4)) : null };
}

/** Runbook (Markdown): phases, tasks with their T-code or app, status, documents and incidents met. */
export function toMarkdown(KG, st) {
  const P = phases(KG, st), S = summary(KG, st), SC = Object.fromEntries((KG.scenarios || []).map((s) => [s.id, s]));
  const L = [`# ${st.mode === 'year' ? 'Year-end' : 'Month-end'} close runbook`, '', `Tasks done: ${S.done} of ${S.tasks} · documents posted: ${S.docs} · incidents: ${S.incidents}${S.mins ? ` · time: ${S.mins} min` : ''}`, ''];
  P.forEach((p, i) => {
    L.push(`## ${i + 1}. ${p.t}`, '', p.what, '');
    for (const t of p.tasks) {
      const x = st.st[t.id] || {}, code = t.tc || t.app || '';
      L.push(`- [${x.s === 'done' ? 'x' : ' '}] ${t.t}${code ? ` (${code})` : ''}${x.docs?.length ? ` · documents ${x.docs.join(', ')}` : ''}`);
      if (x.had && SC[t.sc]?.errors?.[x.inc]) { const e = SC[t.sc].errors[x.inc]; L.push(`  - Incident: ${e[0]}. Fix: ${e[1]}`); }
    }
    L.push('');
  });
  if (KG.close?.note) L.push(`_${KG.close.note}_`, '');
  return L.join('\n');
}
