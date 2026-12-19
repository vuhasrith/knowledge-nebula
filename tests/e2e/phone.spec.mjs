// Phone-size layout: Ask box usable, no hidden Run columns, ledger tabs reachable, every galaxy named.
import { test, expect, url } from './fixtures.mjs';
test.use({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
test('phone: Ask box has a full row and Run tables show the Fiori app under the task', async ({ page }) => {
  await page.goto(url('guides/sap/index.html'));
  await page.waitForSelector('#jump');
  expect((await page.locator('#jump').boundingBox()).width).toBeGreaterThan(250);
  await page.goto(url('guides/sap/index.html', '#topic-ap'));
  await page.click('[data-tab=r]');
  const wt = page.locator('.wt').first();
  expect(await wt.evaluate((t) => t.scrollWidth <= t.parentElement.clientWidth + 1)).toBe(true);
});
test('phone: practice ledger tabs can all be reached', async ({ page }) => {
  await page.goto(url('guides/sap/index.html'));
  await page.click('#ledbtn');
  const last = page.locator('#led .ledtabs button').last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeInViewport();
});
test('phone: every galaxy on the Nebula home has a visible name', async ({ page }) => {
  await page.goto(url('index.html'));
  await page.waitForTimeout(2500);
  const hidden = await page.evaluate(() => [...document.querySelectorAll('#labels .cl, #labels > *')].filter((e) => /study guide|Atlas/.test(e.textContent) && getComputedStyle(e).display === 'none').map((e) => e.textContent));
  expect(hidden).toEqual([]);
});
for (const vp of [{ width: 360, height: 740 }, { width: 1200, height: 800 }]) {
  test(`T-code index: long codes stay inside their column (${vp.width}px)`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto(url('guides/sap/index.html'));
    await page.click('#tixbtn');
    await page.fill('#tixq', 'ACE');
    await page.waitForTimeout(300);
    const bad = await page.evaluate(() => [...document.querySelectorAll('#tixl li')].filter((li) => { const b = li.querySelector('button.tc'), d = li.querySelector('.d'); return b && d && b.getBoundingClientRect().right > d.getBoundingClientRect().left + 1; }).map((li) => li.textContent.slice(0, 30)));
    expect(bad).toEqual([]);
  });
}
