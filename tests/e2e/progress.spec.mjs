// 11.5: My progress, role paths, mock exam
import { test, expect, url } from './fixtures.mjs';
const G = 'guides/sap/index.html';
test('11.5: mock exam runs, scores, feeds mastery and interview practice', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  await page.click('#msbtn');
  await expect(page.locator('#ms .mscell')).toHaveCount(102);
  await expect(page.locator('#ms .msroles li')).toHaveCount(3);
  await page.locator('#ms [data-exopen="r:fi"]').click();
  await expect(page.locator('#ex')).toHaveClass(/show/);
  await expect(page.locator('#exscope')).toHaveValue('r:fi');
  await page.selectOption('#exn', '10');
  await expect(page.locator('#exmin')).toHaveValue('15');
  await page.click('#exgo');
  await expect(page.locator('#extime')).toContainText('left');
  await expect(page.locator('#ex .exnav button')).toHaveCount(10);
  await page.locator('#ex input[name=exo]').first().check();
  await page.check('#exflag');
  await expect(page.locator('#ex .exnav button').first()).toHaveClass(/ans/);
  await expect(page.locator('#ex .exnav button').first()).toHaveClass(/flag/);
  await page.click('#exsub');
  await expect(page.locator('#ex .ptwarn')).toContainText('9 questions are not answered and 1 flagged');
  await page.click('#exsub2');
  await expect(page.locator('#ex .ptsum')).toContainText('pass mark 70%');
  await expect(page.locator('#ex .exrev li')).toHaveCount(10);
  await page.click('#exsched');
  await expect(page.locator('#exsched')).toBeDisabled();
  const st = await page.evaluate(() => ({ iv: Object.keys(JSON.parse(localStorage.getItem('sapkg-iv') || '{}')).length, ex: JSON.parse(localStorage.getItem('kn-exam:' + document.title)).length }));
  expect(st.iv).toBeGreaterThanOrEqual(9); expect(st.ex).toBe(1);
  await page.click('#ex [data-msopen]');
  await expect(page.locator('#ms .mscell:not(.lv0)').first()).toBeVisible();
  await expect(page.locator('#ms')).toContainText('Last exam');
  // heatmap on the map (flat view)
  await page.check('#msmap');
  await expect(page.locator('body')).toHaveClass(/mheat/);
});
test('11.5: role path walks its topics and ends in a mock exam', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  await page.click('#mLearn');
  await expect(page.locator('#lnrolebody button')).toHaveCount(3);
  await page.locator('#lnrolebody [data-role="log"]').click();
  await expect(page.locator('.lbar').first()).toContainText('Role path MM/SD consultant · 1 of 14');
  for (let i = 0; i < 13; i++) await page.locator('.lbar [data-lrn="1"]').first().click();
  await expect(page.locator('.lbar [data-lrn="1"]').first()).toContainText('take the mock exam');
  await page.locator('.lbar [data-lrn="1"]').first().click();
  await expect(page.locator('#ex')).toHaveClass(/show/);
  await expect(page.locator('#exscope')).toHaveValue('r:log');
});
