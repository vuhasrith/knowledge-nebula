import { test, expect, url } from './fixtures.mjs';
const G = 'guides/sap/index.html';

test('type your answer first: key points ticked, rating suggested', async ({ page }) => {
  await page.goto(url(G, '#mode-interview')); await page.waitForSelector('#ivgo');
  await page.selectOption('#ivkind', 'open'); await page.click('#ivgo');
  await page.fill('#ivtype', 'zzz nothing relevant');
  await page.keyboard.type(' t f l'); // letters must not trigger page shortcuts while typing
  await page.click('#ivshow');
  await expect(page.locator('.ivyou')).toContainText('zzz nothing relevant');
  const boxes = page.locator('.ivpts input[type=checkbox]');
  const n = await boxes.count(); expect(n).toBeGreaterThan(0);
  await expect(page.locator('.ivrate .pri')).toHaveAttribute('data-rate', 'again');
  for (let i = 0; i < n; i++) await boxes.nth(i).check();
  await expect(page.locator('.ivrate .pri')).toHaveAttribute('data-rate', 'good');
  await page.locator('.ivrate .pri').click();
  await expect(page.locator('#ivtype')).toHaveValue('');
});

