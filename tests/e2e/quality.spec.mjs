// 11.6: new card tables, and sources that are no longer online say so
import { test, expect, url } from './fixtures.mjs';
const G = 'guides/sap/index.html';
test('11.6: Basis card shows its table', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  await page.click('#tixbtn'); await page.fill('#tixq', 'SM59');
  await page.locator('#tixl button.tc[data-tc="SM59"]').first().click();
  await expect(page.locator('#tcdbody')).toContainText('RFCDES');
  await expect(page.locator('#tcdbody')).toContainText('RFCTYPE');
});
test('11.6: a source that is no longer online is labelled', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  await page.click('#clbtn'); await page.selectOption('#clsel', 'codescope');
  await expect(page.locator('#cl .srcs')).toContainText('page no longer online');
});
