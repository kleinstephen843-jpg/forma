// KK5 persona 91: flies across nine time zones and logs breakfast the morning after. The day she sees and logs into must be the
// day on her phone (local), not the UTC day, in Auckland (UTC+13, local date is already ahead of UTC) and in New York.
import { chromium, serve, emptySeed, IOS_UA } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5491); const b = await chromium.launch(); const errs = [];
async function day(tz, instant, expectKey) {
  const seed = emptySeed(new Date(instant)); seed.diary = {};
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block', timezoneId: tz });
  await ctx.clock.setFixedTime(new Date(instant));
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  if (process.env.FORMA_BROWSER === 'webkit') await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:5491/'); await p.waitForTimeout(900);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: /^Add food to Breakfast/ }).tap(); await p.waitForTimeout(500);
  await p.getByLabel('Search foods').fill('egg'); await p.waitForTimeout(300);
  await p.getByText(/egg/i).nth(1).tap(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Add to diary/ }).tap(); await p.waitForTimeout(500);
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).diary);
  ok(Object.keys(d).join() === expectKey, tz + ': breakfast saved under her phone\'s day ' + expectKey + ' (got ' + Object.keys(d).join() + ')');
  const body = await p.locator('body').innerText();
  ok(!/Invalid Date|NaN|undefined/.test(body), tz + ': no broken words');
  await p.screenshot({ path: '/tmp/s/p91' + tz.split('/')[1] + '.png' }); await ctx.close();
}
await day('Pacific/Auckland', '2026-12-09T18:30:00Z', '2026-12-10');   // 07:30 on Dec 10 there, still Dec 9 in UTC
await day('America/New_York', '2026-12-10T12:30:00Z', '2026-12-10');   // 07:30 on Dec 10 there
await day('America/Los_Angeles', '2026-12-10T03:30:00Z', '2026-12-09'); // evening of Dec 9 there, already Dec 10 in UTC
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona91 ok'); process.exit(bad ? 1 : 0);
