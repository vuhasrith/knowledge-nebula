// Print build/book.html to a PDF with Playwright.
// Usage: node tools/make_pdf.cjs [in.html] [out.pdf]
const path = require('path');
const { chromium } = require('playwright');
const root = path.dirname(__dirname);
const input = path.resolve(process.argv[2] || path.join(root, 'build', 'book.html'));
const output = path.resolve(process.argv[3] || path.join(root, 'sap-knowledge-graph.pdf'));
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + input, { waitUntil: 'load' });
  await page.pdf({
    path: output, format: 'A4', printBackground: true, preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:7px;color:#888;width:100%;padding:0 14mm;display:flex;justify-content:space-between">' +
      '<span>The SAP Knowledge Graph</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
  });
  await browser.close();
  console.log('wrote', output);
})();
