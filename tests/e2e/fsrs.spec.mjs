import { test, expect, url } from './fixtures.mjs';
const G = 'guides/sap/index.html';
const DAY = 864e5;

test('FSRS: rate an explain-it answer, progress saved with an FSRS card', async ({ page }) => {
  await page.goto(url(G, '#mode-interview')); await page.waitForSelector('#ivgo');
  await page.selectOption('#ivkind', 'open'); await page.click('#ivgo');
  await page.click('#ivshow');
  const rate = page.locator('.ivrate button');
  await expect(rate).toHaveCount(4);
  await expect(page.locator('#ivgood small')).toHaveText(/\d+ (min|hours?|days?)/);
  await page.click('#ivgood');
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('sapkg-iv')));
  const e = Object.values(st)[0];
  expect(e.f && e.f.due > Date.now()).toBeTruthy();
  await expect(page.locator('.ivbx')).toContainText('Learning');
});

// a real question id: answer one question, read the key it was saved under
async function oneId(page) {
  await page.goto(url(G, '#mode-interview')); await page.waitForSelector('#ivgo');
  await page.selectOption('#ivkind', 'open'); await page.click('#ivgo'); await page.click('#ivshow'); await page.click('#ivgood');
  return Object.keys(await page.evaluate(() => JSON.parse(localStorage.getItem('sapkg-iv'))))[0];
}
const seed = (page, v) => page.evaluate((v) => { localStorage.clear(); for (const [k, x] of Object.entries(v)) localStorage.setItem(k, typeof x === 'string' ? x : JSON.stringify(x)); }, v);

test('FSRS: older box progress carries over, is due, and a backup is kept', async ({ page }) => {
  const id = await oneId(page);
  const t = new Date(); t.setHours(0, 0, 0, 0);
  await seed(page, { 'sapkg-iv': { [id]: { b: 3, due: +t - DAY, seen: +t - 4 * DAY } } });
  await page.reload(); await page.waitForSelector('#ivgo');
  expect(await page.evaluate(() => !!localStorage.getItem('sapkg-iv-leitner'))).toBe(true);
  await expect(page.locator('.ivbx')).toContainText(/1\s*Due today/);
  await page.selectOption('#ivkind', 'open'); await page.click('#ivgo');
  await page.click('#ivshow'); await page.click('#ivgood');
  const e = (await page.evaluate(() => JSON.parse(localStorage.getItem('sapkg-iv'))))[id];
  expect(e.f.s).toBeGreaterThan(3); // stability grew from the old box-3 interval
});

test('FSRS: interview date shows a recall forecast', async ({ page }) => {
  await oneId(page);
  await page.reload(); await page.waitForSelector('#ivday');
  const d = new Date(Date.now() + 30 * DAY).toISOString().slice(0, 10);
  await page.fill('#ivday', d); await page.locator('#ivday').dispatchEvent('change');
  await expect(page.locator('.ivfc')).toContainText(/recall about \d+%/);
  expect(await page.evaluate(() => localStorage.getItem('sapkg-ivday'))).toBe(d);
});

test('10.30: Tables and fields questions offer 4 options and check the answer', async ({ page }) => {
  await page.goto(url(G, '#mode-interview')); await page.waitForSelector('#ivgo');
  await page.selectOption('#ivkind', 'table'); await page.click('#ivgo');
  await expect(page.locator('.ivcard h3')).toContainText(/which (table stores|field holds)/);
  const opts = page.locator('.ivopts button'); await expect(opts).toHaveCount(4);
  await opts.first().click();
  await expect(page.locator('.ivcard .ans')).toContainText(/Right|Not quite/);
});
