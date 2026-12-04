// QA B5 (UI half): the app left open across midnight, in a non-US time zone, with a fake clock. "Today" must roll over.
import { chromium, serve, richSeed, IOS_UA, ymd, data } from './lib/seed.mjs';
const srv = await serve(5433); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
for (const tz of ['Pacific/Auckland', 'America/New_York']) {
  const t0 = new Date(2026, 11, 6, 23, 59, 40); // a Sunday, 20 s before midnight (in the browser's zone: set below)
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, hasTouch: true, isMobile: true, serviceWorkers: 'block', timezoneId: tz });
  const local = (y, m, d, h, mi, s = 0) => new Date(new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date(Date.UTC(y, m, d))) && Date.UTC(y, m, d, h, mi, s) - tzOffset(tz, Date.UTC(y, m, d, h, mi, s)));
  function tzOffset(zone, ts) { const f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ts)); const g = (t) => +f.find((x) => x.type === t).value; return Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second')) - ts; }
  const start = local(2026, 11, 6, 23, 59, 40);
  await ctx.clock.install({ time: start });
  const seed = richSeed(new Date(2026, 11, 6, 12)); // dates relative to 6 Dec 2026
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:5433/'); await ctx.clock.runFor(1500);
  const today = () => p.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  ok(await today() === '2026-12-06', `${tz}: before midnight is 6 Dec, got ${await today()}`);
  await ctx.clock.runFor(30000); // crosses midnight while the app stays open
  ok(await today() === '2026-12-07', `${tz}: after midnight is 7 Dec, got ${await today()}`);
  const tab = async (n) => { await p.getByRole('button', { name: new RegExp('^' + n) }).last().tap(); await ctx.clock.runFor(400); };
  await tab('Nutrition'); await tab('Home'); await tab('Nutrition');
  const glass = p.getByRole('button', { name: /glass/i }).first();
  if (await glass.count()) { await glass.tap(); await ctx.clock.runFor(500); const d = await data(p); ok(Object.keys(d.water || {}).includes('2026-12-07'), `${tz}: a glass of water after midnight is filed under the new day: ${JSON.stringify(d.water)}`); }
  else ok(false, `${tz}: no water glass button found`);
  ok(!(await p.evaluate(() => /NaN|undefined|Infinity/.test(document.body.innerText))), `${tz}: no NaN text`);
  await ctx.close();
}
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'b5ui OK'); process.exit(bad ? 1 : 0);
