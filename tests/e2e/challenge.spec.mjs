import { test, expect, url, KG } from './fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';
const G = 'guides/sap/index.html';
const sc = KG.scenarios.find((s) => s.id === 'p2pvar');

async function openChallenge(page) {
  await page.goto(url(G, '#topic-' + sc.node)); await page.waitForSelector('[data-tab=s]');
  await page.click('[data-tab=s]');
  const el = page.locator('#scn-' + sc.id);
  if (!(await el.evaluate((e) => e.open))) await el.locator('summary').first().click();
  await el.locator('button[data-chal]').click();
  await expect(page.locator('#led')).toHaveClass(/show/);
  await expect(page.locator('#ledbody h3')).toContainText('Post the entry for: Goods receipt');
}
async function fill(page, lines) {
  while ((await page.locator('#ledbody [data-ca]').count()) < lines.length) await page.click('#chadd');
  for (const [i, [a, d, c]] of lines.entries()) {
    await page.selectOption(`#ledbody [data-ca="${i}"]`, a);
    if (d) await page.fill(`#ledbody [data-cd="${i}"]`, String(d));
    if (c) await page.fill(`#ledbody [data-cc="${i}"]`, String(c));
  }
}

test('challenge: a wrong entry gets line-by-line feedback', async ({ page }) => {
  await openChallenge(page);
  await fill(page, [['Stock', 0, 950], ['GR/IR clearing', 0, 1000]]);
  await page.click('#chchk');
  await expect(page.locator('#ledbody .bal.no')).toBeVisible();
  await expect(page.locator('#ledbody .chfb')).toContainText('Stock belongs on the debit side');
  await expect(page.locator('#ledbody .chfb')).toContainText('Price difference is missing');
  await expect(page.locator('#ledbody .je')).toBeVisible();
});

test('challenge: the right entry scores, posts to the ledger, next step follows', async ({ page }) => {
  await openChallenge(page);
  await fill(page, [['Stock', 950, 0], ['Price difference', 50, 0], ['GR/IR clearing', 0, 1000]]);
  await expect(page.locator('#chtot')).toContainText('balances');
  await page.click('#chchk');
  await expect(page.locator('#ledbody .bal.ok')).toBeVisible();
  await page.click('#chpost');
  await expect(page.locator('#ledbody')).toContainText('Posted as 1000000001');
  await page.click('#chnext');
  await expect(page.locator('#ledbody h3').first()).toContainText('Post the entry for: Invoice');
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('kn-chal:' + document.title)));
  expect(st).toMatchObject({ n: 1, ok: 1, streak: 1 });
  const a11y = await new AxeBuilder({ page }).include('#led').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(a11y.violations.map((v) => v.id + ':' + v.nodes.map((n) => n.target.join(' ')).slice(0, 2).join('|'))).toEqual([]);
});

test('challenge: random challenge and new numbers work', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#ledbtn');
  await page.click('#ledbtn'); await page.click('#led [data-lt=c]');
  await page.click('#chgo');
  await expect(page.locator('#ledbody h3')).toContainText('Post the entry for:');
  await page.click('#chshow'); await page.click('#chnum');
  await expect(page.locator('#ledbody .chn')).toContainText('differ from the story');
});
