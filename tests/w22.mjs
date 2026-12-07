// W22: on the Premium page the way out ("Search or type food instead") is near the top, visible without scrolling.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
const PORT = 5483, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true; delete seed.settings.premium;
for (const [w, h] of [[390, 844], [320, 568]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, userAgent: IOS_UA, serviceWorkers: 'block' });
  await ctx.addInitScript((s) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(s)); sessionStorage.setItem('s', '1'); } }, seed);
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900);
  await p.click('.tabbar >> text=Nutrition').catch(() => {}); await p.waitForTimeout(400);
  await p.click('[aria-label="Scan a meal photo"]'); await p.waitForTimeout(900);
  const btn = p.locator('#paywall-manual, button:has-text("Search or type food instead")').first();
  ok(await btn.count() === 1, w + ': escape button present');
  const box = await btn.boundingBox();
  ok(box && box.y + box.height <= h, w + ': escape button visible without scrolling (y=' + (box && box.y) + ')');
  ok(box && box.height >= 48, w + ': tap target 48px');
  await btn.click(); await p.waitForTimeout(500);
  ok(await p.locator('text=What Premium adds').count() === 0, w + ': paywall closed after tapping');
  await ctx.close();
}
ok(errs.length === 0, 'console errors: ' + errs.join('|'));
await b.close(); srv.close?.(); console.log(bad ? 'w22 FAIL' : 'w22 ok'); process.exit(bad ? 1 : 0);
