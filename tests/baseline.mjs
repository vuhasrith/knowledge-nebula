// Baseline numbers for the rebuild: page sizes and load time. Usage: npm run baseline
import { chromium } from 'playwright';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['index.html', 'guides/sap/index.html', 'guides/python/index.html', 'guides/mysql/index.html'];
const three = path.join(ROOT, 'tests/vendor/three-r128.min.js');
const out = { date: new Date().toISOString(), pages: {} };
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
for (const p of pages) {
  const f = path.join(ROOT, p), buf = readFileSync(f);
  const html = buf.toString('utf8'), m = html.match(/<script[^>]*id="kg"[^>]*>([\s\S]*?)<\/script>/);
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  await page.route(/three(\.min)?\.js/, r => r.fulfill({ path: three, contentType: 'text/javascript' }));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const t0 = Date.now(); await page.goto('file://' + f); await page.waitForSelector('#jump');
  const ready = Date.now() - t0;
  const heap = await page.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null);
  out.pages[p] = { bytes: statSync(f).size, gzip: gzipSync(buf).length, dataBytes: m ? Buffer.byteLength(m[1]) : 0,
    codeBytes: buf.length - (m ? Buffer.byteLength(m[1]) : 0), readyMs: ready, heapMB: heap };
  await ctx.close();
}
await browser.close();
writeFileSync(path.join(ROOT, 'tests/baseline.json'), JSON.stringify(out, null, 1));
console.table(Object.fromEntries(Object.entries(out.pages).map(([k, v]) => [k, { KB: Math.round(v.bytes / 1024), gzKB: Math.round(v.gzip / 1024), dataKB: Math.round(v.dataBytes / 1024), ms: v.readyMs, heapMB: v.heapMB }])));
