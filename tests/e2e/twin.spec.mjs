// 11.3: Process twin
import { test, expect, url } from './fixtures.mjs';
const G = 'guides/sap/index.html';
test('11.3: what-if inputs change later stages; the whole case posts as one ledger run', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  await page.click('#ptbtn');
  await expect(page.locator('#pt .pttl > li')).toHaveCount(9);
  await expect(page.locator('#pt .ptsum')).toContainText('440');
  await expect(page.locator('#pt .pttl > li').nth(8)).toContainText('difference written off');
  // moving average: no price difference at the invoice, COGS at 104
  await page.selectOption('#pt [data-ptk="pc"]', '0');
  await expect(page.locator('#pt .pttl > li').nth(2)).not.toContainText('Price difference');
  await expect(page.locator('#pt .pttl > li').nth(6)).toContainText('832');
  // customer pays short beyond tolerance: residual item stays open
  await page.fill('#pt [data-ptk="paid"]', '1300'); await page.locator('#pt [data-ptk="paid"]').press('Tab');
  await expect(page.locator('#pt .pttl > li').nth(8)).toContainText('residual item');
  await page.fill('#pt [data-ptk="sq"]', '12'); await page.locator('#pt [data-ptk="sq"]').press('Tab');
  await expect(page.locator('#pt .ptwarn')).toContainText('stock would go negative');
  await page.click('#pt #ptreset');
  await page.click('#ptpost');
  await expect(page.locator('#ptmsg')).toContainText('Posted 6 documents as one case');
  await page.click('#pt [data-ledopen]');
  await expect(page.locator('#led')).toHaveClass(/show/);
  await expect(page.locator('#led')).toContainText('Buy, stock and sell a trading good');
});
test('11.3: second process shows a settlement variance and table links', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  await page.click('#ptbtn'); await page.click('#pt [data-pti="makesell"]');
  await expect(page.locator('#pt .pttl > li', { hasText: 'Settle the order' })).toContainText('2,000');
  await page.locator('#pt .pttl .dmb[data-dm="AFRU"]').first().click();
  await expect(page.locator('#dm')).toHaveClass(/show/);
});
