// The page must work with no network at all: no request may leave the file, and the 3D map must start.
import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
for (const p of ['guides/sap/index.html', 'index.html']) {
  test('works offline with the 3D map: ' + p, async ({ page }) => {
    const external = [], errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); external.push(u); return r.abort(); });
    await page.goto(pathToFileURL(path.join(ROOT, p)).href);
    await page.waitForSelector('#jump');
    await page.waitForTimeout(2500);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
    await expect(page.locator('#gl')).toBeVisible();
    expect(await page.locator('#labels > *').count()).toBeGreaterThan(5);
    await expect(page.locator('body')).not.toContainText('flat map is shown');
    expect(await page.evaluate(() => document.fonts.check('16px Manrope'))).toBe(true);
  });
}
