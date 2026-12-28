import { test, expect, url } from './fixtures.mjs';
const G = 'guides/sap/index.html';

test('mind map: opens from the address, expands, finds, opens a T-code card, downloads', async ({ page }) => {
  await page.goto(url(G, '#mindmap-fin'));
  await expect(page.locator('#mm')).toHaveClass(/show/);
  await expect(page.locator('#mmt')).toHaveText('Mind map: Finance');
  const gl = page.locator('#mmbody g[data-mmn="t:gl"]');
  await expect(gl).toHaveAttribute('aria-expanded', 'false');
  await gl.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#mmbody g[data-mmn="t:gl"]')).toHaveAttribute('aria-expanded', 'true');
  await page.click('#mmbody g[data-mmn="t:gl:tc"]');
  const fb08 = page.locator('#mmbody g[data-mmn^="t:gl:tc:"]', { hasText: 'FB08' });
  await fb08.click();
  await expect(page.locator('#tcd')).toHaveClass(/show/);
  await expect(page.locator('#tcdbody')).toContainText('Reverse document');
  await page.click('#tcdclose');
  await page.fill('#mmq', 'ACDOCA');
  await expect(page.locator('#mmmsg')).toContainText('match');
  await expect(page.locator('#mmbody g.hit').first()).toBeVisible();
  for (const [id, name] of [['#mmsvg', 'finance-mind-map.svg'], ['#mmmd', 'finance-mind-map.md'], ['#mmopml', 'finance-mind-map.opml']]) {
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click(id)]);
    expect(dl.suggestedFilename()).toBe(name);
  }
});

test('mind map: a topic button opens its module, a leaf opens the topic; Python guide and Nebula have maps', async ({ page }) => {
  await page.goto(url(G, '#topic-ap')); await page.waitForSelector('button[data-mm]');
  await page.click('button[data-mm]');
  await expect(page.locator('#mmt')).toHaveText('Mind map: Finance');
  await page.selectOption('#mmsel', 'm:ctrl');
  await expect(page.locator('#mmt')).toHaveText('Mind map: Controlling');
  await page.goto(url('guides/python/index.html', '#mindmap'));
  await expect(page.locator('#mm')).toHaveClass(/show/);
  await expect(page.locator('#mmsel option').first()).toContainText('Whole guide');
  await page.goto(url('index.html', '#mindmap'));
  await expect(page.locator('#mmsel option').first()).toContainText('Whole Nebula (3 guides)');
});
