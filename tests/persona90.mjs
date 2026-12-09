// KK5 persona 90: her phone is set to Spanish (es-ES, dates and numbers in Spanish style). The app is English only; it must still open, show no "Invalid Date" / NaN / undefined, and keep her numbers right.
import { chromium, serve, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5490); const b = await chromium.launch(); const errs = [];
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block', locale: 'es-ES', timezoneId: 'Europe/Madrid' });
await ctx.clock.setFixedTime(NOW);
await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, richSeed());
if (process.env.FORMA_BROWSER === 'webkit') await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' }));
const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://127.0.0.1:5490/'); await p.waitForTimeout(900);
await p.screenshot({ path: '/tmp/s/p90home.png' });
for (const t of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Profile']) {
  await p.getByRole('button', { name: new RegExp('^' + t) }).last().tap(); await p.waitForTimeout(600);
  const body = await p.locator('body').innerText();
  ok(!/Invalid Date|NaN|undefined|\[object|null\b/.test(body), t + ': no broken words');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), t + ': no sideways scroll');
  if (t === 'Progress') await p.screenshot({ path: '/tmp/s/p90prog.png' });
}
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona90 ok'); process.exit(bad ? 1 : 0);
