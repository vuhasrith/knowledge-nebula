// 11.0: progress backup/restore, About offline help, and install-as-app (service worker) on a local server.
import { test, expect, url, ROOT } from './fixtures.mjs';
import { test as raw } from '@playwright/test';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';

test('11.0: backup file holds progress and restore brings it back', async ({ page }) => {
  await page.goto(url('guides/sap/index.html'));
  await page.evaluate(() => { localStorage.setItem('sapkg-ivday', '2027-01-15'); localStorage.setItem('kn-chal:ERP Knowledge Atlas', '{"n":5,"ok":4}'); });
  await page.click('#setbtn');
  const dl = page.waitForEvent('download');
  await page.click('#bksave');
  const file = await (await dl).path();
  const b = JSON.parse(readFileSync(file, 'utf8'));
  expect(b.kind).toBe('knowledge-nebula-progress');
  expect(b.keys['sapkg-ivday']).toBe('2027-01-15');
  await page.evaluate(() => localStorage.clear());
  await page.setInputFiles('#bkfile', file);
  await expect(page.locator('#bkmsg')).toContainText('Restored');
  await page.waitForEvent('load');
  expect(await page.evaluate(() => localStorage.getItem('kn-chal:ERP Knowledge Atlas'))).toContain('"ok":4');
  await page.click('#setbtn');
  await page.setInputFiles('#bkfile', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
  await expect(page.locator('#bkmsg')).toContainText('not a progress backup');
});

test('11.0: About explains offline use', async ({ page }) => {
  await page.goto(url('guides/sap/index.html'));
  await page.click('#abtbtn');
  await expect(page.locator('#abtbody h3')).toHaveText('Use it offline');
  await expect(page.locator('#abtbody a.btn')).toHaveAttribute('href', /github\.com\/.+\/archive\/refs\/heads\/main\.zip/);
});

raw('11.0: on the hosted site the guide installs and opens offline', async ({ browser }) => {
  const port = 8765 + Math.floor(Math.random() * 200);
  const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  try {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const base = `http://127.0.0.1:${port}/`;
    for (let i = 0; i < 40; i++) { try { await page.goto(base + 'guides/sap/index.html'); break; } catch (e) { await page.waitForTimeout(150); } }
    await expect(page.locator('link[rel=manifest]')).toHaveAttribute('href', '../../manifest.webmanifest');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => caches.keys().then(k => k.length > 0).then(async ok => ok && (await caches.open((await caches.keys())[0])).match('guides/sap/index.html').then(Boolean)), null, { timeout: 30000 });
    await ctx.setOffline(true);
    await page.reload();
    await expect(page.locator('#ver')).toContainText('10.');
    await ctx.close();
  } finally { srv.kill(); }
});
