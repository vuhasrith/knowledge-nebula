// Guards against build-tool changes that silently break the look (e.g. a CSS minifier
// dropping rules). Compares computed styles of key elements with tests/e2e/style-baseline.json.
// Refresh the baseline on purpose only: UPDATE_STYLES=1 npx playwright test styles
import { test, expect, url } from './fixtures.mjs';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const FILE = new URL('./style-baseline.json', import.meta.url);
const SEL = ['#ttl', '#logbtn', '#abtbtn', '#homeb', '#lw', '#jump', '#crumbs a', 'header .seg', '.ntc'];
const PROPS = ['color', 'backgroundColor', 'borderTopColor', 'borderTopWidth', 'fontSize', 'fontWeight', 'textDecorationLine', 'borderRadius', 'display', 'opacity'];
test('key elements keep their styles', async ({ page }) => {
  await page.goto(url('guides/sap/index.html')); await page.waitForSelector('#jump');
  const got = await page.evaluate(([sel, props]) => Object.fromEntries(sel.map(s => {
    const e = document.querySelector(s); if (!e) return [s, null];
    const cs = getComputedStyle(e); return [s, Object.fromEntries(props.map(p => [p, cs[p]]))];
  })), [SEL, PROPS]);
  if (process.env.UPDATE_STYLES || !existsSync(FILE)) { writeFileSync(FILE, JSON.stringify(got, null, 1)); return; }
  expect(got).toEqual(JSON.parse(readFileSync(FILE, 'utf8')));
});
