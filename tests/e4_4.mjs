import { chromium, serve, openApp, emptySeed, ds } from './lib/seed.mjs';
import { avgEndingOn, avgSeries, weekVsLast } from '../js/weightavg.js';
// E4.4: 7-day average weight line and "vs last week" (Prep).
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const W = [{ date: '2026-12-01', kg: 80 }, { date: '2026-12-03', kg: 82 }, { date: '2026-12-07', kg: 81 }, { date: '2026-12-09', kg: 79 }, { date: '2026-12-10', kg: 78 }];
ok(near(avgEndingOn(W, '2026-12-03'), 81), 'missing days skipped, not zero (80,82 -> 81)');
ok(near(avgEndingOn(W, '2026-12-07'), 81), 'window 12-01..12-07 -> (80+82+81)/3');
ok(near(avgEndingOn(W, '2026-12-10'), (81 + 79 + 78) / 3), 'window 12-04..12-10 drops older entries');
ok(avgEndingOn(W, '2026-12-20') === null && avgEndingOn([], '2026-12-20') === null, 'no entries in window -> null');
ok(avgSeries(W).length === 5 && near(avgSeries(W)[1].kg, 81), 'series has one point per weigh-in');
const v = weekVsLast([{ date: '2026-12-02', kg: 82 }, { date: '2026-12-04', kg: 80 }, { date: '2026-12-09', kg: 80 }, { date: '2026-12-10', kg: 79 }], '2026-12-10');
ok(v && near(v.thisKg, 239 / 3) && near(v.lastKg, 82) && near(v.diffKg, 239 / 3 - 82), 'this week vs last week');
ok(weekVsLast([{ date: '2026-12-09', kg: 80 }], '2026-12-10') === null, 'no last-week data -> null');
const srv = await serve(5504); const b = await chromium.launch(); const errs = [];
const mk = (track, units) => { const s = emptySeed(); s.profile.track = track; s.profile.units = units || 'imperial'; s.profile.age = 30;
  s.weights = [[9, 82], [8, 81.8], [6, 81.5], [3, 81], [1, 80.6], [0, 80.2]].map(([d, kg]) => ({ date: ds(d), kg })); return s; };
for (const [track, units] of [['prep', 'imperial'], ['prep', 'metric'], ['gentle', 'imperial']]) {
  const p = await openApp(b, 5504, mk(track, units), { errs });
  const home = track === 'prep' ? await p.locator('#wk-avg').innerText().catch(() => '') : '';
  const want = units === 'metric' ? /^−?\+?.*kg vs last week$/ : /lb vs last week$/;
  if (track === 'prep') ok(want.test(home) && home.startsWith('−'), `${track}/${units}: Home shows "${home}"`);
  else ok(await p.locator('#wk-avg').count() === 0, 'gentle: no average line on Home');
  await p.locator('nav.tabbar').getByText('Progress').first().click(); await p.waitForTimeout(500);
  const n = await p.locator('#avg-line').count(), lg = await p.locator('#avg-legend').count();
  ok(n === (track === 'prep' ? 1 : 0) && lg === n, `${track}/${units}: average line + legend on Progress: ${n}/${lg}`);
  await p.context().close();
}
ok(!errs.length, 'no page errors ' + errs.join('|'));
await b.close(); srv.close?.();
console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
