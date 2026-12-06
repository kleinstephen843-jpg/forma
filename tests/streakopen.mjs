// Opening the app records the daily streak (browser): day 1, once a day, +1 next day, restart after a gap.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
const srv = await serve(5311); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const run = async (now, seed) => {
  const page = await openApp(b, 5311, seed, { now, errs }); const ctx = page.context(); await page.waitForTimeout(700);
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).streak); await ctx.close(); return st;
};
let r = await run(NOW, richSeed(NOW)); ok(r && r.current === 1 && r.lastDay === '2026-12-03', 'day 1 ' + JSON.stringify(r));
const seeded = (days, cur, best) => { const s = richSeed(NOW); const l = new Date(NOW.getTime() - days * 86400000); s.streak = { current: cur, best, lastDay: l.toISOString().slice(0, 10), startedOn: '2026-11-01' }; return s; };
r = await run(NOW, seeded(1, 5, 5)); ok(r.current === 6 && r.best === 6, 'next day grows ' + JSON.stringify(r));
r = await run(NOW, seeded(0, 5, 7)); ok(r.current === 5, 'same day unchanged');
r = await run(NOW, seeded(3, 5, 7)); ok(r.current === 1 && r.best === 7, 'gap restarts, best kept ' + JSON.stringify(r));
ok(!errs.length, 'console errors: ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'streakopen ok'); process.exit(bad ? 1 : 0);
