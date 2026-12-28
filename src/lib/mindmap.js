// Mind maps: the guide as a branching tree. Guide → modules (areas) → topics → what each topic holds
// (key ideas, process steps, T-codes, tables, setup, scenarios, watch-outs, links to other topics).
// Built only from the guide's own data, so every leaf points back to sourced content. Pure functions, no DOM.

const cut = (s, n = 60) => { s = String(s ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const uniq = (a) => [...new Set(a)];
const codesOf = (s) => String(s || '').split(/\s*(?:\/|,|;| or )\s*/).map((x) => x.trim()).filter(Boolean);

/** Build the whole tree. Every node: { id, label, kind, color?, act?: { t: 'topic'|'card'|'table'|'url', v }, kids: [] } */
export function build(KG, { maxItems = 12 } = {}) {
  const TC = KG.tcodes || {}, SCN = KG.scenarios || [], T = KG.tables || {};
  const title = (KG.meta && KG.meta.ui && KG.meta.ui.title) || 'Guide';
  const byId = Object.fromEntries(KG.nodes.map((n) => [n.id, n]));
  const root = { id: 'mm', label: title, kind: 'root', kids: [] };
  for (const c of KG.clusters) {
    if (c.ghost) continue;
    const nodes = KG.nodes.filter((n) => n.cluster === c.id);
    if (!nodes.length) continue;
    const color = Array.isArray(c.color) ? c.color[0] : c.color;
    const mod = { id: 'm:' + c.id, label: c.title, kind: 'module', color, kids: [], act: c.link ? { t: 'url', v: c.link } : null };
    for (const n of nodes) {
      const t = n.topic || {}, tp = { id: 't:' + n.id, label: n.title, kind: 'topic', color, act: n.link && !n.topic?.blocks ? { t: 'url', v: n.link } : { t: 'topic', v: n.id }, kids: [] };
      const grp = (key, label, items) => {
        items = items.filter((x) => x && x.label);
        if (!items.length) return;
        const more = items.length - maxItems;
        const kids = items.slice(0, maxItems).map((x, i) => ({ id: tp.id + ':' + key + ':' + i, kind: 'item', color, ...x, label: cut(x.label), kids: [] }));
        if (more > 0) kids.push({ id: tp.id + ':' + key + ':more', label: `${more} more in the topic`, kind: 'item', color, act: { t: 'topic', v: n.id }, kids: [] });
        tp.kids.push({ id: tp.id + ':' + key, label, kind: 'group', color, kids });
      };
      // Nebula home: an area lists its topics as links into the guide
      if (Array.isArray(n.links)) grp('links', 'Topics', n.links.map(([l, u]) => ({ label: l, act: { t: 'url', v: u } })));
      grp('ideas', 'Key ideas', (t.blocks || []).map((b) => ({ label: b[0], act: { t: 'topic', v: n.id } })));
      const steps = t.how && Array.isArray(t.how.steps) ? t.how.steps : [];
      grp('steps', 'Process', steps.map((s, i) => ({ label: `${i + 1}. ${s[0]}`, act: { t: 'topic', v: n.id } })));
      const codes = uniq((t.where || []).flatMap((r) => codesOf(r[1])));
      grp('tc', 'T-codes', (t.where || []).flatMap((r) => codesOf(r[1]).map((k) => ({ code: k, task: r[0] })))
        .filter((x, i, a) => a.findIndex((y) => y.code === x.code) === i)
        .map((x) => ({ label: `${x.code}: ${x.task}`, act: TC[x.code] ? { t: 'card', v: x.code } : { t: 'topic', v: n.id } })));
      const tabs = uniq(codes.flatMap((k) => ((TC[k] && TC[k].tb) || []).map((r) => r[0]))).filter((x) => T[x]);
      grp('tb', 'Tables', tabs.map((x) => ({ label: `${x}: ${T[x].t || ''}`, act: { t: 'table', v: x } })));
      grp('cfg', 'Setup', (t.config || []).map((g) => ({ label: g.g, act: { t: 'topic', v: n.id } })));
      grp('scn', 'Scenarios', SCN.filter((s) => s.node === n.id).map((s) => ({ label: s.title, act: { t: 'topic', v: n.id, tab: 's' } })));
      grp('ex', 'Examples', (t.examples || []).map((x) => ({ label: (x.code || '').split('\n')[0], act: { t: 'topic', v: n.id } })));
      grp('work', 'Watch out', (t.work || []).map((w) => ({ label: w.t || w, act: { t: 'topic', v: n.id } })));
      const links = uniq((KG.edges || []).flatMap((e) => (e.from === n.id ? [e.to] : e.to === n.id ? [e.from] : []))).filter((x) => byId[x]);
      grp('link', 'Connected to', links.map((x) => ({ label: byId[x].title, act: { t: 'topic', v: x } })));
      mod.kids.push(tp);
    }
    root.kids.push(mod);
  }
  return root;
}

export function find(root, id) { if (root.id === id) return root; for (const k of root.kids) { const f = find(k, id); if (f) return f; } return null; }
export function count(n) { return 1 + n.kids.reduce((a, k) => a + count(k), 0); }

/** Ids to open so every node whose label contains q is visible. Returns { open: Set, hits: Set }. */
export function search(root, q) {
  const open = new Set(), hits = new Set(); q = String(q || '').trim().toLowerCase();
  if (!q) return { open, hits };
  const walk = (n, path) => {
    if (n.label.toLowerCase().includes(q)) { hits.add(n.id); path.forEach((p) => open.add(p)); }
    n.kids.forEach((k) => walk(k, [...path, n.id]));
  };
  walk(root, []);
  return { open, hits };
}

/** Tidy left-to-right layout of the visible part (children shown only for ids in open).
 *  Returns { items: [{ n, x, y, w, depth, parent, open, kids }], W, H }. */
export function layout(root, open, { rowH = 30, gap = 46, charW = 7.6, pad = 14, minW = 60 } = {}) {
  const depthW = [];
  const vis = (n, d) => {
    const w = Math.max(minW, Math.ceil(n.label.length * charW * (d === 0 ? 1.25 : d === 1 ? 1.1 : 1)) + 28);
    depthW[d] = Math.max(depthW[d] || 0, w);
    if (open.has(n.id)) n.kids.forEach((k) => vis(k, d + 1));
  };
  vis(root, 0);
  const X = [pad]; for (let i = 1; i < depthW.length; i++) X[i] = X[i - 1] + depthW[i - 1] + gap;
  const items = []; let row = 0;
  const place = (n, d, parent) => {
    const it = { n, depth: d, x: X[d], w: Math.max(minW, Math.ceil(n.label.length * charW * (d === 0 ? 1.25 : d === 1 ? 1.1 : 1)) + 24), parent, open: open.has(n.id) && n.kids.length > 0, kids: n.kids.length };
    items.push(it);
    if (it.open) {
      const first = items.length;
      n.kids.forEach((k) => place(k, d + 1, it));
      const ch = items.filter((x, i) => i >= first && x.parent === it);
      it.y = (ch[0].y + ch[ch.length - 1].y) / 2;
    } else it.y = pad + rowH / 2 + row++ * rowH;
  };
  place(root, 0, null);
  return { items, W: X[X.length - 1] + depthW[depthW.length - 1] + pad, H: pad * 2 + Math.max(1, row) * rowH };
}

/** Markdown outline (nested bullets), which most mind-map apps can import. */
export function toMarkdown(n, d = 0) {
  const line = d === 0 ? `# ${n.label}\n\n` : `${'  '.repeat(d - 1)}- ${n.label}\n`;
  return line + n.kids.map((k) => toMarkdown(k, d + 1)).join('');
}

const xa = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** OPML 2.0 outline (opens in XMind, MindNode, SimpleMind, Freeplane and outliners). */
export function toOPML(n) {
  const o = (x, d) => `${'  '.repeat(d)}<outline text="${xa(x.label)}"${x.kids.length ? `>\n${x.kids.map((k) => o(k, d + 1)).join('')}${'  '.repeat(d)}</outline>\n` : '/>\n'}`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0">\n<head><title>${xa(n.label)}</title></head>\n<body>\n${o(n, 1)}</body>\n</opml>\n`;
}
