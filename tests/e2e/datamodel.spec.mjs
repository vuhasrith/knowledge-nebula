// 11.1: Data model explorer
import { test, expect, url, KG } from './fixtures.mjs';
const G = 'guides/sap/index.html';
test('11.1: table page shows check-table links, writers and a map; trace and field finder work', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  await page.click('#dmbtn');
  await expect(page.locator('#dm .dmlist .dmb')).toHaveCount(Object.keys(KG.tables).length);
  await page.fill('#dmq', 'purchasing document item');
  await page.click('#dm .dmlist .dmb[data-dm="EKPO"]');
  await expect(page.locator('#dm .dmh code')).toHaveText('EKPO');
  await expect(page.locator('#dm svg.dmmap .dmn[data-dm="EKKO"]')).toHaveCount(1);
  await expect(page.locator('#dm h3', { hasText: 'Checks its values against' })).toHaveCount(1);
  await expect(page.locator('#dm button.tc[data-tc="ME21N"]')).toHaveCount(1);
  await page.locator('#dm svg.dmmap .dmn[data-dm="EKKO"]').click();
  await expect(page.locator('#dm .dmh code')).toHaveText('EKKO');
  await page.click('#dm [data-dmt="d"]');
  await page.selectOption('#dmsc', 'p2pvar');
  await expect(page.locator('#dm .dmcarry').first()).toContainText('EKPO');
  await expect(page.locator('#dm .dmcarry', { hasText: 'RSEG refers back to EKPO by EBELN, EBELP' })).toHaveCount(1);
  await page.click('#dm [data-dmt="f"]');
  await page.fill('#dmfq', 'aufnr');
  await expect(page.locator('#dm h3').first()).toContainText('AUFNR');
  await page.keyboard.press('Escape');
  await expect(page.locator('#dm')).not.toHaveClass(/show/);
});
test('11.1: a table name on a T-code card opens the data model', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  await page.evaluate(() => { const b = document.createElement('button'); b.className = 'tc'; b.dataset.tc = 'ME21N'; b.id = 'x'; document.body.appendChild(b); b.click(); });
  await page.click('#tcd .dmlink[data-dm="EKKO"]');
  await expect(page.locator('#dm')).toHaveClass(/show/);
  await expect(page.locator('#dm .dmh code')).toHaveText('EKKO');
});
