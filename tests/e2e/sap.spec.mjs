import { test, expect, url, KG } from './fixtures.mjs';
const G = 'guides/sap/index.html';
const open = async (page, hash = '') => { await page.goto(url(G, hash)); await page.waitForSelector('#jump'); };
const ask = async (page, q) => {
  await page.fill('#jump', q); await page.press('#jump', 'Enter');
  const best = page.locator('#askbody .best').first(); await expect(best).toBeVisible();
  const t = await best.innerText(); await page.keyboard.press('Escape'); return t;
};

test('loads and shows the current guide version', async ({ page }) => {
  await open(page);
  await expect(page.locator('#ver')).toContainText(KG.meta.guideVersion);
});

test('Ask the guide ranks the expected T-code first', async ({ page }) => {
  await open(page);
  const golden = { 'pay a supplier': 'F110', 'customer payment': 'F-28', 'enter supplier invoice': 'MIRO', 'create sales order': 'VA01', 'MIGO': 'MIGO' };
  for (const [q, code] of Object.entries(golden)) {
    const t = await ask(page, q);
    expect(t.replace(/\s+/g, ' '), q).toMatch(new RegExp('Best match\\s*' + code.replace('-', '\\-')));
  }
});

test('old ECC codes point to their S/4HANA code', async ({ page }) => {
  await open(page);
  expect(await ask(page, 'XK01')).toContain('BP');
  expect(await ask(page, 'MBSL')).toContain('MIGO');
});

test('T-code card shows its sections and S/4HANA difference', async ({ page }) => {
  await open(page);
  await page.click('#tixbtn'); await page.fill('#tixq', 'FB50');
  await page.locator('#tixl button.tc[data-tc="FB50"]').click();
  const card = page.locator('#tcdbody');
  for (const h of ['What it does', 'How you run it', 'What it changes', 'What is different in S/4HANA', 'Sources']) await expect(card).toContainText(h);
});

test('T-code index filter for S/4HANA changes', async ({ page }) => {
  await open(page);
  await page.click('#tixbtn'); await page.selectOption('#tixe', 'changed');
  const n = parseInt((await page.textContent('#tixcount')).replace(/\D/g, ''), 10);
  expect(n).toBeGreaterThanOrEqual(50);
});

test('every scenario opens and its simulator balances', async ({ page }) => {
  test.setTimeout(600_000);
  const bad = [];
  for (const s of KG.scenarios) {
    await page.goto(url(G, '#topic-' + s.node)); await page.waitForSelector('[data-tab=s]');
    await page.click('[data-tab=s]');
    const el = page.locator('#scn-' + s.id);
    if (!(await el.count())) { bad.push(s.id + ' missing'); continue; }
    if (!(await el.evaluate((e) => e.open))) await el.locator('summary').first().click();
    const out = el.locator('.sout');
    if (await out.count()) {
      // the simulator fills in after the scenario opens: wait for it instead of reading at once
      try { await expect(out.first()).toContainText('balances', { timeout: 5000 }); }
      catch { bad.push(s.id + ': ' + (await out.first().innerText()).replace(/\s+/g, ' ').slice(0, 80)); }
    }
  }
  expect(bad).toEqual([]);
});

test('interview practice runs a question', async ({ page }) => {
  await open(page);
  await page.click('#mInterview'); await page.click('#ivgo');
  await expect(page.locator('#ivbody .ivcard h3').first()).toBeVisible();
});

test('new name, not-affiliated notice and trademark sentence', async ({ page }) => {
  await open(page);
  await expect(page).toHaveTitle(KG.meta.ui.title);
  await expect(page.locator('#ntc')).toContainText('not affiliated with SAP SE');
  await page.click('#abtbtn');
  await expect(page.locator('#abtbody')).toContainText('trademark(s) or registered trademark(s) of SAP SE or its affiliates in Germany and in other countries');
});

test('saved progress under the old name carries over', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('kn-woke:The SAP Knowledge Graph', JSON.stringify(['gl']));
      localStorage.setItem('kn-fix:The SAP Knowledge Graph', JSON.stringify([{ id: 'x', t: 'my note' }]));
    }
  });
  await open(page);
  const v = await page.evaluate((t) => [localStorage.getItem('kn-woke:' + t), localStorage.getItem('kn-fix:' + t)], KG.meta.ui.title);
  expect(v[0]).toContain('gl');
  expect(v[1]).toContain('my note');
});

test('Ask the guide: concept questions lead to topics, tasks to T-codes', async ({ page }) => {
  await open(page);
  const golden = {
    'what is a company code': 'Organisational structure', 'explain the universal journal': 'Universal Journal',
    'what is a business partner': 'Business Partner', 'create material': 'MM01', 'create cost center': 'KS01',
    'create purchase order': 'ME21N', 'run MRP': 'MD01N', 'asset depreciation run': 'Depreciation run',
  };
  for (const [q, want] of Object.entries(golden)) expect((await ask(page, q)).replace(/\s+/g, ' '), q).toContain('Best match ' + want);
});

test('page data is packed (gzip + base64) and unpacks', async ({ page }) => {
  const { readFileSync } = await import('node:fs');
  const html = readFileSync(new URL('../../guides/sap/index.html', import.meta.url), 'utf8');
  expect(html).toMatch(/<script type="application\/json" id="kg">\s*gz:[A-Za-z0-9+/=]+\s*<\/script>/);
  await open(page);
  await expect(page.locator('#ver')).toContainText(KG.meta.guideVersion);
});

test('10.0: card tables with field names, step trail and Build & extend tab', async ({ page }) => {
  await open(page);
  await page.click('#tixbtn'); await page.fill('#tixq', 'FB50');
  await page.locator('#tixl button.tc[data-tc="FB50"]').click();
  const card = page.locator('#tcdbody');
  await expect(card).toContainText('Where the data goes');
  await expect(card).toContainText('ACDOCA'); await expect(card).toContainText('RBUKRS');
  await page.keyboard.press('Escape');
  await page.goto('about:blank'); await open(page, '#topic-fi'); await page.waitForSelector('[data-tab=b]');
  await page.click('[data-tab=b]');
  const body = page.locator('.rcf');
  await expect(body).toBeVisible();
  for (const l of ['R', 'I', 'C', 'E', 'F', 'W']) await expect(body.locator('.rl', { hasText: new RegExp('^' + l + '$') }).first()).toBeVisible();
  await page.goto('about:blank'); await open(page, '#topic-ap'); await page.waitForSelector('[data-tab=s]');
  await page.click('[data-tab=s]');
  const el = page.locator('#scn-mirocancel');
  if (!(await el.evaluate((e) => e.open))) await el.locator('summary').first().click();
  await expect(el.locator('.trail').first()).toContainText('Accounting entry');
  await expect(el).toContainText('Where the data is stored');
});
