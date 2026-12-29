// Ledger challenges: the learner builds a journal entry for one step of a sourced scenario and
// it is checked line by line against what that scenario's simulator posts.
import { simulate } from './ledger.js';
import { XF } from './core.js';

const KEEP = /%|year|month|headcount|tolerance|life/i, KEEP_START = /^(rate at\b|quantity|units?\b(?! cost| price)|qty|book quantity|counted|hours|approved hours|days|rate on|closing rate)/i;
/** Inputs for a challenge: the scenario defaults, or (factor != 1) amounts scaled together so their relations hold. */
export function inputs(sc, factor = 1) {
  const V = {};
  for (const i of sc.sim.inputs) {
    const v = +i.v;
    V[i.k] = factor !== 1 && !i.opts && v > 0 && !KEEP.test(i.l || '') && !KEEP_START.test(i.l || '') ? XF.round(v * factor) : v;
  }
  return V;
}

/** Steps of a scenario that post something with these inputs. */
export function steps(sc, V) {
  return simulate(sc.sim, V).map((e, i) => ({ ...e, i })).filter((e) => e.lines.length);
}

/** Every account the scenario uses (all steps, default inputs) plus up to `extra` accounts from other scenarios. */
export function accountChoices(sc, all, extra = 3, rnd = Math.random) {
  const own = [...new Set(sc.sim.entries.flatMap((e) => e.lines.map((l) => l[0])))];
  const others = [...new Set(all.filter((s) => s !== sc && s.sim && (s.cur || '') === (sc.cur || '')).flatMap((s) => s.sim.entries.flatMap((e) => e.lines.map((l) => l[0]))))].filter((a) => !own.includes(a));
  for (let i = others.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; }
  return [...own, ...others.slice(0, extra)].sort((a, b) => a.localeCompare(b));
}

const net = (lines) => { const m = new Map(); for (const [a, dr, cr] of lines) { if (!a) continue; m.set(a, XF.round((m.get(a) || 0) + (+dr || 0) - (+cr || 0))); } return m; };

/** Check an answer against the expected lines. Lines are [account, debit, credit]; accounts are compared on their net amount.
 *  Returns { ok, balanced, rows: [{ acct, want, got, verdict }] } with verdict right | side | amount | missing | extra. */
export function check(expected, answer) {
  const W = net(expected), G = net(answer.filter((l) => l[0] && ((+l[1] || 0) || (+l[2] || 0))));
  const rows = [];
  for (const [acct, want] of W) {
    if (Math.abs(want) < 0.005) continue;
    const got = G.has(acct) ? G.get(acct) : null;
    let verdict = 'right';
    if (got == null || Math.abs(got) < 0.005) verdict = 'missing';
    else if (Math.sign(got) !== Math.sign(want)) verdict = 'side';
    else if (Math.abs(got - want) > 0.01) verdict = 'amount';
    rows.push({ acct, want, got, verdict });
  }
  for (const [acct, got] of G) if ((!W.has(acct) || Math.abs(W.get(acct)) < 0.005) && Math.abs(got) >= 0.005) rows.push({ acct, want: 0, got, verdict: 'extra' });
  const tot = answer.reduce((a, l) => a + (+l[1] || 0) - (+l[2] || 0), 0);
  return { ok: rows.every((r) => r.verdict === 'right'), balanced: Math.abs(tot) < 0.005, rows };
}

/** Plain-language feedback for one checked row. amt formats a number. */
export function say(r, amt) {
  const side = (v) => (v > 0 ? 'debit' : 'credit');
  switch (r.verdict) {
    case 'right': return `${r.acct}: right (${side(r.want)} ${amt(Math.abs(r.want))}).`;
    case 'side': return `${r.acct} belongs on the ${side(r.want)} side, not the ${side(r.got)} side.`;
    case 'amount': return `${r.acct} is on the right side, but the amount should be ${amt(Math.abs(r.want))}, not ${amt(Math.abs(r.got))}.`;
    case 'missing': return `${r.acct} is missing: ${side(r.want)} ${amt(Math.abs(r.want))}.`;
    default: return `${r.acct} is not part of this entry.`;
  }
}
