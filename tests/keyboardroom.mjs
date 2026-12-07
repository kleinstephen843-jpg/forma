// W3: with the on-screen keyboard open (390x340 visible), the input and the save button of the Log weight and Add food sheets stay reachable.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
const PORT = 5600, ORIGIN = `http://127.0.0.1:${PORT}`; const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
for (const scale of [1, 1.6]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 340 }, userAgent: IOS_UA, serviceWorkers: 'block' }); await ctx.clock.setFixedTime(NOW);
  const seed = richSeed(NOW); seed.settings.onboarded = true;
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message)); p.setDefaultTimeout(8000);
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(700); await p.addStyleTag({ content: `html{font-size:${scale * 100}%}` });
  const reach = async (loc, name) => { // scroll inside the sheet, then it must sit fully inside the visible viewport and be tappable
    await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(150); const bb = await loc.boundingBox();
    ok(bb && bb.y >= 0 && bb.y + bb.height <= 340 + 1, `${name} ${scale}: inside the 340 px view (y ${bb && Math.round(bb.y)}, h ${bb && Math.round(bb.height)})`);
    if (bb) { const hit = await p.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('button,input,a') ? e.closest('button,input,a').outerHTML.slice(0, 40) : e.tagName) : null; }, { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 }); ok(hit && /^<(button|input)/.test(hit), `${name} ${scale}: nothing covers it (${hit})`); }
  };
  await p.evaluate(() => window.unfold.nav.go('progress')); await p.waitForTimeout(600);
  await p.getByRole('button', { name: /\+ Log/ }).first().scrollIntoViewIfNeeded(); await p.getByRole('button', { name: /\+ Log/ }).first().click(); await p.waitForTimeout(500);
  await p.locator('.sheet').getByLabel('Weight').fill('150'); await reach(p.locator('.sheet').getByLabel('Weight'), 'weight input'); await reach(p.getByRole('button', { name: 'Save' }), 'weight Save');
  if (OUT) await p.screenshot({ path: `${OUT}/kb-weight-${scale}.png` });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.waitForTimeout(600);
  const add = p.locator('.fab-add').first(); await add.scrollIntoViewIfNeeded(); await add.click(); await p.waitForTimeout(500);
  const q = p.getByPlaceholder(/Search foods/); await q.fill('egg'); await p.waitForTimeout(500); await reach(q, 'food search box');
  if (OUT) await p.screenshot({ path: `${OUT}/kb-food-${scale}.png` });
  await ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'keyboardroom OK'); process.exit(bad ? 1 : 0);
