// KK5 persona 20: a year of history (365 diary days, 150 workouts, 120 weigh-ins): every tab opens fast, no errors.
import { chromium, serve, richSeed, openApp, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5426); const b = await chromium.launch();
const s = richSeed(); const e0 = Object.values(s.diary || {})[0];
for (let i = 0; i < 365; i++) s.diary[ds(i)] = JSON.parse(JSON.stringify(e0 || {}));
s.history = []; for (let i = 0; i < 150; i++) s.history.push({ id: 'h' + i, routineId: 'x', name: 'Workout ' + i, date: ds(i * 2), startedAt: 1, endedAt: 2000, durationSec: 1800, totalSets: 6, volume: 100, exercises: [] });
s.weights = []; for (let i = 0; i < 120; i++) s.weights.push({ date: ds(i * 3), kg: 70 + (i % 5) });
const errs = []; const p = await openApp(b, 5426, s, { errs });
for (const tab of ['home', 'plan', 'nutrition', 'progress', 'profile']) {
  const t0 = Date.now(); await p.evaluate((t) => window.unfold.nav.go(t), tab); await p.waitForSelector('.screen, main, #app', { timeout: 8000 }); await p.waitForTimeout(150);
  const ms = Date.now() - t0; ok(ms < 3000, tab + ' took ' + ms + ' ms');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tab + ' sideways scroll');
}
await b.close(); srv.kill(); ok(!errs.length, 'errors ' + errs.join('|'));
console.log(bad ? bad + ' FAILED' : 'persona20 ok'); process.exit(bad ? 1 : 0);
