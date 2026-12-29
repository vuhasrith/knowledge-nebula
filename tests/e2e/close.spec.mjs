import { test, expect, url } from './fixtures.mjs';
const G = 'guides/sap/index.html';

async function runAll(page) {
  for (let i = 0; i < 60; i++) {
    const fix = page.locator('#cz [data-czfix]').first();
    if (await fix.count()) { await fix.click(); continue; }
    const run = page.locator('#cz [data-czrun]').first();
    if (!(await run.count())) break;
    await run.click();
  }
}

test('close simulation: month-end runs phase by phase, posts to the ledger, exports the runbook', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#czbtn');
  await page.click('#czbtn'); await page.click('#czstart');
  await expect(page.locator('#cz .czph')).toHaveCount(5);
  await expect(page.locator('#cz .czph').nth(2).locator('[data-czrun]')).toHaveCount(0);
  await runAll(page);
  await expect(page.locator('#cz .czfin h3')).toHaveText('Period closed');
  await expect(page.locator('#cz .czdet').first()).toBeVisible();
  await expect(page.locator('#cz .cz-done', { hasText: 'trial balance' })).toContainText('balanced');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#czmd')]);
  expect(dl.suggestedFilename()).toBe('close-runbook.md');
  await page.click('#czled');
  await expect(page.locator('#led')).toHaveClass(/show/);
  await expect(page.locator('#ledbody')).toContainText('Close:');
  await page.reload(); await page.waitForSelector('#czbtn'); await page.click('#czbtn');
  await expect(page.locator('#cz .czfin')).toBeVisible();
  await page.click('#cznew'); await page.click('#cznew');
  await expect(page.locator('#czstart')).toBeVisible();
});

test('close simulation: year-end adds the year-end phase; a T-code opens its card', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#czbtn');
  await page.click('#czbtn'); await page.check('#cz input[name=czmode][value=year]'); await page.click('#czstart');
  await expect(page.locator('#cz .czph')).toHaveCount(6);
  await expect(page.locator('#cz .czph').last()).toContainText('FAGLGVTR');
  await page.click('#cz [data-cztc="OB52"]');
  await expect(page.locator('#tcd')).toHaveClass(/show/);
});
