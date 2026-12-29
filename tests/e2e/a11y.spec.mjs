import { test, expect, url } from './fixtures.mjs';
import AxeBuilder from '@axe-core/playwright';
const G = 'guides/sap/index.html';
const scan = async (page, include) => {
  let b = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
  if (include) b = b.include(include);
  const r = await b.analyze();
  return r.violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
};
const views = {
  'main page': async () => null,
  'topic panel': async (p) => { await p.goto(url(G, '#topic-gl')); await p.waitForTimeout(800); return '#panel'; },
  'T-code index': async (p) => { await p.click('#tixbtn'); return '#tix'; },
  'about': async (p) => { await p.click('#abtbtn'); return '#abt'; },
  'settings': async (p) => { await p.click('#setbtn'); return '#set'; },
  'change log': async (p) => { await p.click('#logbtn'); return '#log'; },
  'data model table': async (p) => { await p.click('#dmbtn'); await p.click('#dm .dmb[data-dm="EKPO"]'); return '#dm'; },
  'structure designer': async (p) => { await p.click('#osbtn'); return '#os'; },
  'process twin': async (p) => { await p.click('#ptbtn'); return '#pt'; },
  'my progress': async (p) => { await p.click('#msbtn'); return '#ms'; },
  'mock exam': async (p) => { await p.click('#msbtn'); await p.locator('#ms [data-exopen="all"]').click(); await p.selectOption('#exn', '10'); await p.click('#exgo'); return '#ex'; },
  'mind map': async (p) => { await p.click('#mmbtn'); await p.click('#mmbody [data-mmn="m:fin"]'); return '#mm'; },
  'project simulation': async (p) => { await p.click('#pjbtn'); await p.click('#pjstart'); return '#pj'; },
  'study plan': async (p) => { await p.click('#spbtn'); await p.click('#spstart'); return '#sp'; },
  'close simulation': async (p) => { await p.click('#czbtn'); await p.click('#czstart'); await p.locator('#cz [data-czrun]').first().click(); return '#cz'; },
  'case lab': async (p) => { await p.click('#clbtn'); await p.locator('#cl input[name="clopt"]').first().check(); await p.click('#clgo'); return '#cl'; },
  'data model trace': async (p) => { await p.click('#dmbtn'); await p.click('#dm [data-dmt="d"]'); return '#dm'; },
};
for (const [name, go] of Object.entries(views)) {
  test('accessibility: ' + name, async ({ page }) => {
    await page.goto(url(G)); await page.waitForSelector('#jump'); await page.waitForTimeout(500);
    const inc = await go(page);
    expect(await scan(page, inc)).toEqual([]);
  });
}

const more = {
  'T-code card': async (p) => { await p.click('#tixbtn'); await p.fill('#tixq', 'FB50'); await p.locator('#tixl button.tc[data-tc="FB50"]').click(); return '#tcd'; },
  'scenario tab': async (p) => { await p.goto(url(G, '#topic-gl')); await p.waitForSelector('[data-tab=s]'); await p.click('[data-tab=s]'); return '#panel'; },
  'Ask the guide': async (p) => { await p.fill('#jump', 'pay a supplier'); await p.press('#jump', 'Enter'); await p.waitForSelector('#askbody .best'); return '#ask'; },
  'interview': async (p) => { await p.goto(url(G, '#mode-interview')); await p.waitForTimeout(800); return '#iv'; },
  'phone layout': async (p) => { await p.setViewportSize({ width: 390, height: 844 }); await p.goto(url(G, '#topic-gl')); await p.waitForTimeout(800); return null; },
};
for (const [name, go] of Object.entries(more)) {
  test('accessibility: ' + name, async ({ page }) => {
    await page.goto(url(G)); await page.waitForSelector('#jump'); await page.waitForTimeout(500);
    const inc = await go(page);
    expect(await scan(page, inc)).toEqual([]);
  });
}
test('accessibility: Nebula home', async ({ page }) => {
  await page.goto(url('index.html')); await page.waitForSelector('#jump'); await page.waitForTimeout(500);
  expect(await scan(page)).toEqual([]);
});

test('dialogs: focus moves in, Tab stays inside, focus returns on close', async ({ page }) => {
  await page.goto(url(G)); await page.waitForSelector('#jump');
  for (const [btn, dlg] of [['#abtbtn', '#abt'], ['#setbtn', '#set'], ['#tixbtn', '#tix'], ['#logbtn', '#log']]) {
    await page.focus(btn); await page.keyboard.press('Enter');
    await expect(page.locator(dlg)).toHaveClass(/show/);
    await page.waitForTimeout(100);
    expect(await page.evaluate((d) => document.querySelector(d).contains(document.activeElement), dlg), dlg + ' focus in').toBe(true);
    for (let i = 0; i < 25; i++) await page.keyboard.press('Tab');
    expect(await page.evaluate((d) => document.querySelector(d).contains(document.activeElement), dlg), dlg + ' tab trapped').toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator(dlg)).not.toHaveClass(/show/);
    expect(await page.evaluate(() => document.activeElement && '#' + document.activeElement.id), dlg + ' focus back').toBe(btn);
  }
});
