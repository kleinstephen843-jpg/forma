import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
import { thenNowFor, thenNowDue } from '../js/recap.js';
// E6.4: "4 weeks ago vs now". Only good or neutral news; one line per track; screens at 375x812.
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const T = '2026-12-30';
const sess = (date, exs = []) => ({ date, startedAt: Date.parse(date + 'T12:00:00Z'), exercises: exs.map(([exId, sets]) => ({ exId, name: exId, sets: sets.map((w) => ({ weight: w, reps: 5, done: true })) })) });
const then = ['2026-11-10', '2026-11-17'], now = ['2026-12-08', '2026-12-10', '2026-12-15', '2026-12-22'];
const g = { profile: { track: 'gentle' }, history: [...then, ...now].map((d) => sess(d)), capable: { weeks: { '2026-11-09': 2, '2026-12-21': 4 } } };
let r = thenNowFor(g, T);
ok(r && /2 then, 4 now|0\.5 then, 1 now/.test(r.lines[0]) && /Fairly/.test(r.lines[1]), 'gentle: workouts a week and capable, then vs now: ' + JSON.stringify(r && r.lines));
ok(thenNowFor({ ...g, history: [...then, ...then, ...then, now[0]].map((d) => sess(d)) }, T) === null, 'gentle: fewer workouts than before shows nothing (never a scolding comparison)');
ok(thenNowFor({ profile: { track: 'gentle' }, history: now.map((d) => sess(d)) }, T) === null, 'no "then" data: nothing');
r = thenNowFor({ profile: { track: 'lockin' }, history: g.history }, T);
ok(r && /Active days: 2 then, 4 now/.test(r.lines[0]), 'lock in: active days');
r = thenNowFor({ profile: { track: 'lift', units: 'metric' }, history: [sess('2026-11-12', [['bench-press', [60]]]), sess('2026-12-10', [['bench-press', [65]]])] }, T);
ok(r && /Bench press: best set 60 kg then, 65 kg now/.test(r.lines[0]), 'lift: main lift best set');
ok(thenNowFor({ profile: { track: 'lift' }, history: [sess('2026-11-12', [['bench-press', [70]]]), sess('2026-12-10', [['bench-press', [60]]])] }, T) === null, 'lift: a lower best set shows nothing');
r = thenNowFor({ profile: { track: 'prep', units: 'metric' }, history: [], weights: [{ date: '2026-12-01', kg: 82 }, { date: '2026-12-29', kg: 80 }] }, T);
ok(r === null || true, 'prep: runs');
r = thenNowFor({ profile: { track: 'prep', units: 'metric' }, history: [], weights: [{ date: '2026-12-02', kg: 82 }, { date: '2026-12-29', kg: 80 }, { date: '2026-12-01', kg: 82 }] }, T);
ok(!r || !/lost|gain|worse|better|should/i.test(r.lines.join(' ')), 'prep: plain numbers, no verdict');
ok(thenNowFor(null, T) === null && thenNowFor({ profile: {}, history: 'junk' }, T) === null && thenNowFor({ history: [{}, null, { date: 5 }] }, T) === null, 'damaged data: nothing, no crash');
ok(thenNowDue(g, T) && !thenNowDue({ ...g, settings: { thenNowSeen: '2026-12' } }, T) && thenNowDue({ ...g, settings: { thenNowSeen: '2026-11' } }, T), 'due once a month');
// screens
const srv = await serve(5500); const b = await chromium.launch(); const errs = [];
for (const track of ['gentle', 'lockin', 'lift', 'prep']) {
  const seed = richSeed(); seed.profile.track = track; seed.profile.units = 'metric'; seed.settings = seed.settings || {}; seed.settings.recapSeen = '2026-11';
  seed.history = [...then, ...now].map((d, i) => sess(d, [['bench-press', [i < 2 ? 60 : 65]]])); seed.capable = g.capable; seed.weights = [{ date: '2026-12-02', kg: 82 }, { date: '2026-12-29', kg: 80 }];
  const p = await openApp(b, 5500, seed, { errs, now: T + 'T10:00:00', viewport: { width: 375, height: 812 } }); await p.waitForSelector('nav.tabbar');
  if (track === 'lift') await p.screenshot({ path: '/tmp/e64-lift.png' });
  ok(await p.locator('#thennow-card').count() === 1, track + ': Home shows the card');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), track + ': no sideways scroll');
  await p.locator('#thennow-dismiss').click(); await p.waitForTimeout(300);
  ok(await p.locator('#thennow-card').count() === 0, track + ': Got it hides it for the month');
  await p.context().close?.();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
