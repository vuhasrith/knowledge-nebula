import { test, expect, url } from './fixtures.mjs';
for (const rel of ['index.html', 'guides/python/index.html', 'guides/mysql/index.html']) {
  test('loads ' + rel, async ({ page }) => {
    await page.goto(url(rel)); await page.waitForSelector('#jump');
    await expect(page.locator('#ver')).not.toBeEmpty();
  });
}
