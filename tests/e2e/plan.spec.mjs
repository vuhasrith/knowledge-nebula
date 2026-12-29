import { test, expect, url } from './fixtures.mjs';
const G = 'guides/sap/index.html';

test('study plan: start, tick today, calendar, open tasks, export, start over', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#spbtn');
  await page.click('#spbtn');
  await page.check('#sp input[name=sprole][value=log]');
  await page.selectOption('#spdays', '14');
  await page.click('#spstart');
  await expect(page.locator('#sp .spcal button')).toHaveCount(14);
  await expect(page.locator('#sp .pjph h3')).toContainText('Day 1 (today)');
  for (const cb of await page.locator('#sp input[data-spk]:not([disabled])').all()) await cb.check();
  await expect(page.locator('#sp .spcal button').first()).toHaveClass(/ok/);
  await expect(page.locator('#sp .pjhead')).toContainText('streak 1 day');
  await page.click('#sp .spcal [data-spday="7"]');
  await expect(page.locator('#sp .pjph h3')).toContainText('review day');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#spics')]);
  expect(dl.suggestedFilename()).toBe('study-plan.ics');
  await page.click('#sp .spcal [data-spday="1"]');
  await page.locator('#sp [data-spgo]').first().click();
  await expect(page.locator('#sp')).not.toHaveClass(/show/);
  await expect(page.locator('#panel')).toHaveClass(/open|show/);
  await page.reload(); await page.waitForSelector('#spbtn'); await page.click('#spbtn');
  await expect(page.locator('#sp .spcal button.ok')).toHaveCount(1);
  await page.click('#spnew'); await page.click('#spnew');
  await expect(page.locator('#spstart')).toBeVisible();
});

test('study plan: practice task opens interview with the topic questions', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#spbtn');
  await page.click('#spbtn'); await page.click('#spstart');
  await page.locator('#sp .pjtasks li', { hasText: 'Practise the questions' }).locator('button').click();
  await expect(page.locator('#iv')).toHaveClass(/show/);
});
