// KK5 persona 40: older iPhone, Low Power Mode, slow processor. CPU slowed 4x; every tab must open and be usable fast, with no long freeze.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5442); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5442, richSeed(), { errs });
const cdp = await p.context().newCDPSession(p);
if (process.env.FORMA_BROWSER !== 'webkit') await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.evaluate(() => { window.__long = 0; window.__max = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__long++; window.__max = Math.max(window.__max, e.duration); } }).observe({ entryTypes: ['longtask'] }); } catch (e) {} });
for (const tab of ['Nutrition', 'Workouts', 'Progress', 'Profile', 'Home']) {
  const t0 = Date.now();
  await p.locator('nav.tabbar').getByText(new RegExp(tab, 'i')).first().click();
  await p.locator('main, #app, body').first().waitFor();
  const t = Date.now() - t0;
  console.log('  ' + tab + ' opened in ' + t + ' ms');
  ok(t < 2500, tab + ' opens in under 2.5 s at 4x slow');
}
const m = await p.evaluate(() => window.__max || 0); console.log('  longest freeze ' + Math.round(m) + ' ms');
if (process.env.FORMA_BROWSER !== 'webkit') ok(m < 1000, 'no single freeze over 1 s');
ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
ok(!errs.length, 'no console errors ' + errs.slice(0, 2).join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona40 ok'); process.exit(bad ? 1 : 0);
