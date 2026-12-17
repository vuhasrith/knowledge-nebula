// Safe rendering: put an HTML payload into every text in the guide data, build a page from it,
// open the main views and check the payload never becomes live HTML.
import { test, expect } from './fixtures.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './fixtures.mjs';
const P = '<img src=x onerror="window.__pwn=1">';
const SKIP = new Set(['id', 'from', 'to', 'node', 'cluster', 'kind', 'k', 'tc', 'cur', 'color', 'url', 'checked', 'tier', 'version', 'date', 'guideVersion', 'contentVersion', 'appVersion', 'lastUpdated', 'level', 'type', 'status', 'home', 'repo', 'ico']);
function poison(v, key) {
  if (typeof v === 'string') return SKIP.has(key) || /^[A-Z0-9_\/.-]{2,20}$/.test(v) ? v : v + P;
  if (Array.isArray(v)) return v.map((x) => poison(x, key));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, poison(x, k)]));
  return v;
}
test('no data text can inject HTML', async ({ page }) => {
  test.setTimeout(180_000);
  const data = JSON.parse(readFileSync(path.join(ROOT, 'guides/sap/data/sap-knowledge-graph.json'), 'utf8'));
  const bad = { ...data, nodes: poison(data.nodes), edges: poison(data.edges), flows: poison(data.flows), clusters: poison(data.clusters),
    tcodes: poison(data.tcodes), scenarios: poison(data.scenarios), eccmap: poison(data.eccmap), sources: poison(data.sources),
    meta: { ...data.meta, about: poison(data.meta.about), changelog: poison(data.meta.changelog) } };
  const tpl = readFileSync(path.join(ROOT, 'engine/template.html'), 'utf8');
  const html = tpl.replace('__TITLE__', 'T').replace('__SEARCH__', 'S').replace('__KG__', JSON.stringify(bad).replace(/<\//g, '<\\/'));
  mkdirSync(path.join(ROOT, 'test-results'), { recursive: true });
  const f = path.join(ROOT, 'test-results/xss.html'); writeFileSync(f, html);
  const live = async (where) => expect(await page.evaluate(() => [window.__pwn || 0, document.querySelectorAll('img[src="x"]').length]), where).toEqual([0, 0]);
  await page.goto('file://' + f); await page.waitForSelector('#jump'); await page.waitForTimeout(1500); await live('map');
  await page.goto('file://' + f + '#topic-gl'); await page.waitForTimeout(500);
  expect(await page.locator('#pbody').innerText(), 'payload shows as plain text').toContain('onerror=');
  for (const id of ['gl', 'ar', 'o2c']) {
    for (const tab of ['u', 'c', 'g', 'r', 's', 'q']) {
      await page.goto('file://' + f + '#topic-' + id); await page.waitForTimeout(300);
      const t = page.locator(`[data-tab=${tab}]`); if (await t.count()) { await t.click(); await page.locator('#pbody details summary').evaluateAll((s) => s.forEach((x) => x.click())); }
      await live(id + ' tab ' + tab);
    }
  }
  await page.click('#abtbtn'); await live('about'); await page.keyboard.press('Escape');
  await page.click('#logbtn'); await live('log'); await page.keyboard.press('Escape');
  await page.click('#tixbtn'); await page.fill('#tixq', 'F'); await page.waitForTimeout(300); await live('tcode index');
  await page.locator('#tixl button.tc').first().click(); await live('tcode card'); await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.fill('#jump', 'pay a supplier'); await page.press('#jump', 'Enter'); await page.waitForTimeout(300); await live('ask');
  await page.fill('#jump', 'XK01'); await page.press('#jump', 'Enter'); await page.waitForTimeout(300); await live('ask old code');
  await page.keyboard.press('Escape');
  await page.goto('file://' + f + '#mode-interview'); await page.waitForTimeout(800); await live('interview');
  await page.goto('file://' + f + '#mode-learn'); await page.waitForTimeout(800); await live('learn');
  await page.goto('file://' + f); await page.click('text=Process'); await page.waitForTimeout(500); await live('process list');
});
