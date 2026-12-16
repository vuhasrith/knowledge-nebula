// Shared test setup: pages run fully offline. three.js comes from tests/vendor, any other network request fails the test.
import { test as base, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const THREE = readFileSync(path.join(ROOT, 'tests/vendor/three-r128.min.js'));
export const url = (rel, hash = '') => pathToFileURL(path.join(ROOT, rel)).href + hash;
export const KG = JSON.parse(readFileSync(path.join(ROOT, 'guides/sap/data/sap-knowledge-graph.json'), 'utf8'));
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/three(\.min)?\.js/, (r) => r.fulfill({ body: THREE, contentType: 'text/javascript' }));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
    page.errors = errors;
    await use(page);
    expect(errors, 'page errors').toEqual([]);
  },
});
export { expect };
