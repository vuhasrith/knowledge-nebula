// 11.2: Structure designer
import { test, expect, url, KG } from './fixtures.mjs';
import { readFileSync } from 'node:fs';
const G = 'guides/sap/index.html';
test('11.2: example design is checked, edits update the checks, design survives reload and exports SVG', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  await page.click('#osbtn');
  await expect(page.locator('#os svg.osmap g')).toHaveCount(13);
  await expect(page.locator('#os .oschk > li.oserr')).toHaveCount(1); // UK sales org has no sales area
  await expect(page.locator('#os .oschk > li.oserr')).toContainText('Sales organization 2000 has no sales area');
  await page.locator('#os input[data-ossa][data-osi="1"]').fill('10/00');
  await page.locator('#os input[data-ossa][data-osi="1"]').press('Tab');
  await expect(page.locator('#os .oschk > li.oserr')).toHaveCount(0);
  // a different chart of accounts in the same controlling area breaks a rule
  await page.locator('#os input[data-osk="cc"][data-osi="1"][data-osf="coa"]').fill('GBCO');
  await page.locator('#os input[data-osk="cc"][data-osi="1"][data-osf="coa"]').press('Tab');
  await expect(page.locator('#os .oschk > li.oserr')).toContainText('charts of accounts differ');
  await page.reload(); await page.waitForSelector('#jump'); await page.click('#osbtn');
  await expect(page.locator('#os .oschk > li.oserr')).toContainText('charts of accounts differ');
  const dl = page.waitForEvent('download'); await page.click('#os [data-osdo="svg"]');
  const svg = readFileSync(await (await dl).path(), 'utf8');
  expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/); expect(svg).toContain('UK company');
  await page.click('#os [data-osdo="clr"]');
  await expect(page.locator('#os svg.osmap g')).toHaveCount(0);
  await page.click('#os [data-osadd="cc"]');
  await expect(page.locator('#os .oschk > li.oserr')).toContainText('has no controlling area');
  await expect(page.locator('#os button.tc[data-tc="OX02"]')).toHaveCount(1);
});
test('11.2: the Enterprise structure topic opens the designer', async ({ page }) => {
  await page.goto(url(G, '#topic-ent')); await page.waitForTimeout(800);
  await page.click('#panel [data-os]');
  await expect(page.locator('#os')).toHaveClass(/show/);
});
