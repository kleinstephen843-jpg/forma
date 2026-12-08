// KK5 persona 29: opens a shared recipe or friend link while signed out (brand-new phone).
// The app has no deep links to recipes; odd addresses (?ref=, ?recipe=, #recipe/x, #nope, ?code=) must still land on the normal welcome, with no errors and no sideways scroll.
import { chromium, serve, IOS_UA } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5429); const b = await chromium.launch();
const urls = ['/?ref=FRIEND1', '/?recipe=lemon-chicken', '/#recipe/lemon-chicken', '/#nope', '/?code=LAUNCH&src=friend', '/?ref=%3Cscript%3Ealert(1)%3C/script%3E#recipes'];
for (const u of urls) {
  const errs = []; const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  if (process.env.FORMA_BROWSER === 'webkit') await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  p.on('dialog', (d) => { errs.push('dialog ' + d.message()); d.dismiss(); });
  await p.goto(`http://127.0.0.1:5429${u}`); await p.waitForTimeout(1200);
  const txt = await p.innerText('body');
  ok(/welcome|get started|set up|skip setup|Kindstart/i.test(txt) && txt.trim().length > 40, u + ' no welcome: ' + txt.slice(0, 80));
  ok(!/NaN|undefined|\bnull\b/.test(txt), u + ' odd text');
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(w[0] <= w[1] + 1, u + ' sideways');
  ok(!errs.length, u + ' errors ' + errs.slice(0, 2).join('|'));
  if (process.env.SHOTS && u === '/?code=LAUNCH&src=friend') await p.screenshot({ path: process.env.SHOTS + '/p29.png' });
  await ctx.close();
}
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'persona29 ok'); process.exit(bad ? 1 : 0);
