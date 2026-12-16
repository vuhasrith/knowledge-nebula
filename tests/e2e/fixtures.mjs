// Shared test setup: pages run fully offline (three.js and the font are bundled into each page).
import { test as base, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const url = (rel, hash = '') => pathToFileURL(path.join(ROOT, rel)).href + hash;
export const KG = JSON.parse(readFileSync(path.join(ROOT, 'guides/sap/data/sap-knowledge-graph.json'), 'utf8'));
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.errors = errors;
    await page.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
    await use(page);
    expect(errors, 'page errors').toEqual([]);
  },
});
export { expect };
