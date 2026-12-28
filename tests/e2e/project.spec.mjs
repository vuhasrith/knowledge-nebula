import { test, expect, url } from './fixtures.mjs';
const G = 'guides/sap/index.html';

test('project simulation: start, tick, open a task, close gates, verdict, export, start over', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#pjbtn');
  await page.click('#pjbtn');
  await page.check('#pj input[name=pjpath][value=conv]');
  await page.check('#pj input[name=pjmod][value=log]');
  await page.click('#pjstart');
  await expect(page.locator('#pj .pjph h3')).toHaveText('Prepare');
  const first = page.locator('#pj input[data-pjk]').first();
  await first.check();
  await expect(page.locator('#pj .pjtasks li.ok').first()).toBeVisible();
  for (let i = 0; i < 5; i++) {
    await page.locator('#pj input[name=pjopt]').first().check();
    await page.click('#pjgate');
    await expect(page.locator('#pj .clverd')).toBeVisible();
    if (i < 4) await page.locator('#pj .pjgate button[data-pjph]').click();
  }
  await page.click('#pjend');
  await expect(page.locator('#pj .pjph h3')).toContainText('Go-live verdict');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#pjmd')]);
  expect(dl.suggestedFilename()).toBe('project-plan.md');
  await page.reload(); await page.waitForSelector('#pjbtn'); await page.click('#pjbtn');
  await expect(page.locator('#pj .pjsteps button.done')).toHaveCount(5);
  await page.click('#pjnew'); await page.click('#pjnew');
  await expect(page.locator('#pjstart')).toBeVisible();
});

test('project simulation: a task button opens the guide content', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#pjbtn');
  await page.click('#pjbtn'); await page.click('#pjstart');
  await page.locator('#pj .pjtasks li', { hasText: 'organizational structure' }).locator('button[data-pjgo]').click();
  await expect(page.locator('#os')).toHaveClass(/show/);
});
