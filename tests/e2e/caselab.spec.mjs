// 11.4: Architect case lab
import { test, expect, url } from './fixtures.mjs';
import { readFileSync } from 'node:fs';
const G = 'guides/sap/index.html';
test('11.4: pick, reason, check; drivers, model answer, saved, decision record exported', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  await page.click('#clbtn');
  await expect(page.locator('#cl')).toHaveClass(/show/);
  await page.selectOption('#clsel', 'coarea');
  await expect(page.locator('#clgo')).toBeDisabled();
  await page.locator('#cl input[name="clopt"][value="1"]').check();
  await page.fill('#clwhy', 'It cannot join: CO needs one period calendar and the same operational chart of accounts and fiscal year variant.');
  await page.click('#clgo');
  await expect(page.locator('#cl .clverd')).toContainText('Best fit');
  await expect(page.locator('#cl .clopt.fit2')).toContainText('own controlling area');
  await expect(page.locator('#cl .ans')).toContainText('Model answer');
  await expect(page.locator('#cl')).toContainText('Risks to watch');
  const dl = page.waitForEvent('download');
  await page.click('#cladr');
  const f = await (await dl).path();
  const md = readFileSync(f, 'utf8');
  expect(md).toContain('# Decision record: Decide the controlling area');
  expect(md).toContain('(chosen)');
  // saved: reload keeps the answer
  await page.reload(); await page.waitForSelector('#jump');
  await page.click('#clbtn'); await page.selectOption('#clsel', 'coarea');
  await expect(page.locator('#cl .clverd')).toContainText('Best fit');
  await expect(page.locator('#clsel option[value="coarea"]')).toContainText('✓');
  // try again reopens the form
  await page.click('#clagain');
  await expect(page.locator('#clwhy')).toHaveValue(/period calendar/);
  // open the scenario behind the case
  await page.click('#clgo'); await page.click('#cl [data-clsc]');
  await expect(page.locator('#cl')).not.toHaveClass(/show/);
  await expect(page.locator('#scn-orgdesign')).toBeVisible();
});
test('11.4: a topic links to its design case', async ({ page }) => {
  await page.goto(url(G) + '#topic-sac'); await page.waitForSelector('#jump');
  await page.locator('[data-cl="sacpick"]').first().click();
  await expect(page.locator('#cl')).toHaveClass(/show/);
  await expect(page.locator('#cl h3').first()).toContainText('SAC model types');
});
