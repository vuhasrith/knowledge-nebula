import { test, expect, url, KG } from './fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';
const G = 'guides/sap/index.html';
const sc = KG.scenarios.find((s) => s.id === 'p2pvar');

async function postP2P(page) {
  await page.goto(url(G, '#topic-' + sc.node)); await page.waitForSelector('[data-tab=s]');
  await page.click('[data-tab=s]');
  const el = page.locator('#scn-' + sc.id);
  if (!(await el.evaluate((e) => e.open))) await el.locator('summary').first().click();
  await el.locator('button[data-post]').click();
  await expect(el.locator('.simledn')).toContainText('Posted documents 1000000001 to 1000000003');
  return el;
}

test('ledger: post a scenario, trial balance, line items, reversal, paths, export', async ({ page }) => {
  const el = await postP2P(page);
  await el.locator('button[data-ledopen]').click();
  await expect(page.locator('#led')).toHaveClass(/show/);
  await expect(page.locator('#ledbody .ldoc')).toHaveCount(3);
  await page.click('#led [data-lt=t]');
  await expect(page.locator('#ledbody .bal.ok')).toBeVisible();
  await page.click('#ledbody button[data-lacc="GR/IR clearing"]');
  await expect(page.locator('#ledbody')).toContainText('Line items: GR/IR clearing');
  await page.click('#led [data-lt=j]');
  await page.click('#ledbody button[data-lrev="1000000001"]');
  await expect(page.locator('#ledbody .ldoc')).toHaveCount(4);
  await expect(page.locator('#ledbody')).toContainText('reversed by 1000000004');
  await page.click('#led [data-lt=p]');
  await expect(page.locator('#ledbody .lsteps')).toContainText('Reversal of Goods receipt');
  await page.click('#led [data-lt=x]');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#ledocel')]);
  expect(dl.suggestedFilename()).toBe('practice-ledger.ocel.json');
  const o = JSON.parse(await (await dl.createReadStream()).toArray().then((c) => Buffer.concat(c).toString()));
  expect(o.events.length).toBe(4);
  const a11y = await new AxeBuilder({ page }).include('#led').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(a11y.violations.map((v) => v.id)).toEqual([]);
});

test('ledger: saved across reloads, cleared with two taps', async ({ page }) => {
  await postP2P(page);
  await page.reload(); await page.waitForSelector('#ledbtn');
  await page.click('#ledbtn');
  await expect(page.locator('#ledbody .ldoc')).toHaveCount(3);
  await page.click('#led [data-lt=x]'); await page.click('#ledclr'); await page.click('#ledclr');
  await page.click('#led [data-lt=j]');
  await expect(page.locator('#ledbody')).toContainText('Nothing posted yet');
});

test('ledger: process map from postings, practice runs, step details, SVG export', async ({ page }) => {
  await postP2P(page);
  await page.click('#ledbtn');
  await page.click('#led [data-lt=p]');
  await expect(page.locator('#ledbody .pmsvg')).toBeVisible();
  await expect(page.locator('#ledbody .pmstats')).toContainText('1 cases');
  await page.selectOption('#pmgsc', sc.id);
  await page.click('#pmgen');
  await expect(page.locator('#pmmsg')).toContainText('Posted 20 practice runs');
  await expect(page.locator('#ledbody .pmstats')).toContainText('21 cases');
  await expect(page.locator('#pmscn')).toHaveValue(sc.id);
  const node = page.locator('#ledbody g[data-pmn][role=button]').first();
  await node.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#ledbody .pmdet')).toBeVisible();
  await expect(page.locator('#ledbody .pmdet')).toContainText('Went to:');
  await page.selectOption('#pmmin', '5');
  await expect(page.locator('#ledbody .pmsvg')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#pmsvgdl')]);
  expect(dl.suggestedFilename()).toBe('process-map.svg');
  const svg = (await (await dl.createReadStream()).toArray().then((c) => Buffer.concat(c).toString()));
  expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg"');
  const a11y = await new AxeBuilder({ page }).include('#led').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(a11y.violations.map((v) => v.id)).toEqual([]);
});
