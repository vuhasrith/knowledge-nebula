// Project simulation: an S/4HANA project run phase by phase (SAP Activate). Phases, tasks and gates come from KG.project;
// tasks expand against the chosen transition path and modules into concrete items that point at existing guide content.
// The health score is a game rule of this simulation, not an SAP measure. Pure functions, no DOM.

export const START_HEALTH = 70;
export const GATE_POINTS = [-15, 0, 10]; // by the chosen option's fit (0 poor, 1 partly, 2 best)
export const SKIP_POINTS = -2;           // per required task left open when a phase gate is decided

export const fresh = (path, mods) => ({ v: 1, path, mods: [...mods], ph: 0, done: {}, gates: {} });

/** Read saved state safely (junk gives null). */
export function load(text) {
  try {
    const s = JSON.parse(text || 'null');
    if (!s || s.v !== 1 || typeof s.path !== 'string' || !Array.isArray(s.mods)) return null;
    return { v: 1, path: s.path, mods: s.mods.filter((x) => typeof x === 'string'), ph: Math.max(0, +s.ph || 0), done: s.done && typeof s.done === 'object' ? s.done : {}, gates: s.gates && typeof s.gates === 'object' ? s.gates : {} };
  } catch { return null; }
}

const roleOf = (mod) => (mod === 'log' ? 'log' : 'fi');

/** Concrete items of one phase for state st:
 *  [{ key, t, k, v, group, opt, act: { t: 'topic'|'case'|'org'|'twin'|'scn'|'exam'|'card'|'mm'|'chal', v, tab? }, auto?: { t, v } }] */
export function items(KG, ph, st) {
  const out = [], byId = Object.fromEntries(KG.nodes.map((n) => [n.id, n])), CL = Object.fromEntries(KG.clusters.map((c) => [c.id, c]));
  const mods = st.mods.filter((x) => CL[x]);
  const add = (o) => out.push({ group: '', opt: false, ...o });
  for (const t of ph.tasks) {
    if (t.path && !t.path.includes(st.path)) continue;
    const base = ph.id + ':' + t.k + ':' + t.v, opt = !!t.opt;
    if (t.k === 'topic') add({ key: base, t: t.t, k: t.k, v: t.v, opt, act: { t: 'topic', v: t.v } });
    else if (t.k === 'case') add({ key: base, t: t.t, k: t.k, v: t.v, opt, act: { t: 'case', v: t.v }, auto: { t: 'case', v: t.v } });
    else if (t.k === 'org') add({ key: base, t: t.t, k: t.k, v: '', opt, act: { t: 'org' }, auto: { t: 'org' } });
    else if (t.k === 'twin') add({ key: base, t: t.t, k: t.k, v: t.v, opt, act: { t: 'twin', v: t.v }, auto: { t: 'twin', v: t.v } });
    else if (t.k === 'scn') { const sc = (KG.scenarios || []).find((s) => s.id === t.v); add({ key: base, t: t.t, k: t.k, v: t.v, opt, act: { t: 'topic', v: sc ? sc.node : '', tab: 's' } }); }
    else if (t.k === 'card') add({ key: base, t: `${t.t} (${t.v})`, k: t.k, v: t.v, opt, act: { t: 'card', v: t.v } });
    else if (t.k === 'exam') {
      for (const r of [...new Set(mods.map(roleOf))]) {
        const ro = (KG.roles || []).find((x) => x.id === r); if (!ro) continue;
        add({ key: base + ':' + r, t: `${t.t}: ${ro.title}`, k: t.k, v: r, opt, act: { t: 'exam', v: 'r:' + r }, auto: { t: 'exam', v: 'r:' + r } });
      }
    } else for (const mo of mods) {
      const c = CL[mo], nodes = KG.nodes.filter((n) => n.cluster === mo);
      if (t.k === 'modtopics') nodes.forEach((n) => add({ key: base + ':' + n.id, t: n.title, k: t.k, v: n.id, group: `${t.t}: ${c.title}`, opt, act: { t: 'topic', v: n.id } }));
      else if (t.k === 'backlog') {
        const g = nodes.flatMap((n) => (n.topic && n.topic.config) || []), rows = g.reduce((a, x) => a + x.rows.length, 0);
        add({ key: base + ':' + mo, t: `${c.title}: ${g.length} setup groups, ${rows} steps`, k: t.k, v: mo, group: t.t, opt, act: { t: 'mm', v: 'm:' + mo } });
      } else if (t.k === 'config') nodes.forEach((n) => ((n.topic && n.topic.config) || []).forEach((g, i) =>
        add({ key: base + ':' + n.id + ':' + i, t: `${n.title} › ${g.g} (${g.rows.length})`, k: t.k, v: n.id, group: `${t.t}: ${c.title}`, opt, act: { t: 'topic', v: n.id, tab: 'k' } })));
      else if (t.k === 'unit') {
        const sc = (KG.scenarios || []).filter((s) => s.sim && byId[s.node] && byId[s.node].cluster === mo && (s.sim.entries || []).some((e) => !e.msg));
        if (sc.length) add({ key: base + ':' + mo, t: `${c.title}: get one scenario entry right`, k: t.k, v: mo, group: t.t, opt, act: { t: 'chal', v: mo }, auto: { t: 'unit', v: mo } });
      }
    }
  }
  return out;
}

/** Is an item done? Manual tick, or an automatic check through ctx: { orgOk(), caseDone(id), twinDone(id), unitDone(mod), examDone(scope) } */
export function isDone(it, st, ctx = {}) {
  if (st.done[it.key]) return true;
  const a = it.auto; if (!a) return false;
  try {
    if (a.t === 'org') return !!(ctx.orgOk && ctx.orgOk());
    if (a.t === 'case') return !!(ctx.caseDone && ctx.caseDone(a.v));
    if (a.t === 'twin') return !!(ctx.twinDone && ctx.twinDone(a.v));
    if (a.t === 'unit') return !!(ctx.unitDone && ctx.unitDone(a.v));
    if (a.t === 'exam') return !!(ctx.examDone && ctx.examDone(a.v));
  } catch { return false; }
  return false;
}

/** Health: start, plus gate points, minus required tasks left open in phases whose gate is decided. */
export function health(KG, st, ctx = {}) {
  const P = KG.project; let h = START_HEALTH; const log = [];
  for (const ph of P.phases) {
    if (!(ph.id in st.gates)) continue;
    const cs = (KG.cases || []).find((c) => c.id === ph.gate), o = cs && cs.options[st.gates[ph.id]];
    if (o) { h += GATE_POINTS[o.fit]; log.push([ph.t, 'gate', GATE_POINTS[o.fit]]); }
    const open = items(KG, ph, st).filter((it) => !it.opt && !isDone(it, st, ctx)).length;
    if (open) { h += SKIP_POINTS * open; log.push([ph.t, 'open', SKIP_POINTS * open, open]); }
  }
  return { h: Math.max(0, Math.min(100, h)), log };
}

export const verdict = (h) => (h >= 80 ? 'Smooth go-live' : h >= 60 ? 'Go-live with issues to fix in hypercare' : 'Troubled go-live');
export const finished = (KG, st) => KG.project.phases.every((ph) => ph.id in st.gates);

/** Project plan with progress as Markdown. */
export function toMarkdown(KG, st, ctx = {}) {
  const P = KG.project, path = P.paths.find((p) => p.id === st.path), mods = st.mods.map((m) => (KG.clusters.find((c) => c.id === m) || {}).title || m);
  const H = health(KG, st, ctx);
  let md = `# Project plan: ${path ? path.t : st.path}\n\nModules in scope: ${mods.join(', ')}\n\nProject health: ${H.h} (${verdict(H.h)}). The score is a rule of this practice simulation, not an SAP measure.\n`;
  for (const ph of P.phases) {
    const its = items(KG, ph, st);
    md += `\n## ${ph.t}\n\n${ph.what}\n\n`;
    let g = null;
    for (const it of its) {
      if (it.group !== g) { g = it.group; if (g) md += `\n**${g}**\n\n`; }
      md += `- [${isDone(it, st, ctx) ? 'x' : ' '}] ${it.t}${it.opt ? ' (optional)' : ''}\n`;
    }
    const cs = (KG.cases || []).find((c) => c.id === ph.gate);
    if (cs) { const o = cs.options[st.gates[ph.id]]; md += `\nQuality gate: ${cs.ask} ${o ? '→ ' + o.t : '(not decided)'}\n`; }
  }
  return md;
}
