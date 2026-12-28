import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
// E1.7: plate calculator and estimated 1-rep max (pure maths, then the player and Progress in a browser).
import { plateLoad, epley, e1rmHistory } from '../js/lifts.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const str = (r) => r.perSide.map((x) => `${x.plate}x${x.count}`).join(',');
ok(str(plateLoad(225, 'imperial')) === '45x2', '225 lb = 2 x 45 per side');
ok(str(plateLoad(135, 'imperial')) === '45x1', '135 lb = one 45');
ok(str(plateLoad(185, 'imperial')) === '45x1,25x1', '185 lb = 45 + 25');
ok(str(plateLoad(95, 'imperial')) === '25x1', '95 lb = 25');
ok(str(plateLoad(50, 'imperial')) === '2.5x1', '50 lb = 2.5');
ok(plateLoad(45, 'imperial').perSide.length === 0 && plateLoad(45, 'imperial').left === 0, 'the bar alone');
ok(plateLoad(30, 'imperial').belowBar === true, 'lighter than the bar flagged');
ok(str(plateLoad(100, 'metric')) === '25x1,15x1', '100 kg = 25 + 15 on a 20 kg bar');
ok(str(plateLoad(60, 'metric')) === '20x1', '60 kg = 20');
ok(str(plateLoad(22.5, 'metric')) === '1.25x1', '22.5 kg = 1.25');
ok(str(plateLoad(100, 'metric', 15)) === '25x1,15x1,2.5x1', 'changed bar 15 kg');
ok(plateLoad(46, 'imperial').left === 0.5, 'leftover reported');
ok(plateLoad(0).perSide.length === 0 && plateLoad('').perSide.length === 0, 'no weight');
ok(Math.abs(epley(100, 5) - 116.6667) < 1e-3, 'Epley 100 x 5');
ok(epley(100, 1) === 100, '1 rep = the weight');
ok(epley(100, 11) === null && epley(100, 0) === null && epley(0, 5) === null && epley(100, 20) === null, 'only 1 to 10 reps');
const H = [
  { date: '2026-12-01', exercises: [{ exId: 'bench-press', name: 'Bench Press', sets: [{ weight: 80, reps: 5, done: true }, { weight: 60, reps: 10, done: true }] }] },
  { date: '2026-12-08', exercises: [{ exId: 'bench-press', name: 'Bench Press', sets: [{ weight: 85, reps: 5, done: true }, { weight: 120, reps: 15, done: true }, { weight: 200, reps: 3, done: false }] }] },
  { date: '2026-12-15', exercises: [{ exId: 'bench-press', name: 'Bench Press', sets: [{ weight: 82.5, reps: 5, done: true }] }] },
  { date: '2026-12-16', exercises: [{ exId: 'squat', name: 'Squat', sets: [{ weight: 50, reps: 12, done: true }] }] },
];
const rows = e1rmHistory(H, 'bench-press');
ok(rows.length === 3 && rows.map((r) => r.date).join() === '2026-12-01,2026-12-08,2026-12-15', 'one row per session, none for sets over 10 reps or not done');
ok(rows[1].best && rows.filter((r) => r.best).length === 1, 'best marked once');
ok(e1rmHistory(H, 'squat').length === 0, 'no 1-10 rep sets = no rows');

const srv = await serve(5497); const b = await chromium.launch(); const errs = [];
for (const track of ['lift', 'gentle']) {
  const seed = richSeed(); seed.profile.track = track; seed.profile.units = 'imperial';
  const p = await openApp(b, 5497, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => window.unfold.store.update((st) => { st.active = { name: 'Test', startedAt: Date.now(), idx: 0, stage: 'main', warmSkip: true, exercises: [{ exId: 'barbell-back-squat', name: 'Barbell Back Squat', unit: 'reps', rest: 90, sets: [1, 2].map(() => ({ reps: 5, weight: 225 / 2.2046226, done: false })) }] }; }));
  await p.waitForTimeout(500);
  const n = await p.locator('#plates-btn').count();
  if (track === 'lift') {
    ok(n === 1, 'lift: Plates button on a barbell move');
    await p.locator('#plates-btn').click(); await p.waitForTimeout(300);
    ok(/45 lb\s*× 2/.test(await p.locator('#plates-list').innerText()), 'lift: 225 lb shows 45 x 2');
    await p.locator('[data-bar="35"]').click(); await p.waitForTimeout(300);
    ok(/35 lb bar/.test(await p.locator('#plates-sheet').innerText()) && await p.evaluate(() => window.unfold.store.get().settings.barWeight) === 35, 'lift: bar weight changes and is saved');
  } else ok(n === 0, 'gentle: no Plates button');
  await p.context().close();
}
{
  const seed = richSeed(); seed.profile.track = 'lift';
  seed.history = [{ id: 'h1', name: 'Push', date: '2026-12-01', exercises: [{ exId: 'bench-press', name: 'Bench Press', sets: [{ weight: 60, reps: 5, done: true }] }] }, { id: 'h2', name: 'Push', date: '2026-12-08', exercises: [{ exId: 'bench-press', name: 'Bench Press', sets: [{ weight: 65, reps: 5, done: true }] }] }];
  const p = await openApp(b, 5497, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => window.unfold.nav.go('progress')); await p.waitForTimeout(900);
  const btn = p.locator('[data-e1rm="bench-press"]'); ok(await btn.count() === 1, 'lift: 1RM link on Progress');
  await btn.click(); await p.waitForTimeout(300);
  const t = await p.locator('#e1rm-sheet').innerText();
  ok(/Personal best/.test(t) && t.match(/Personal best/g).length === 1, 'sheet marks one personal best');
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'e1_7 ok'); process.exit(bad ? 1 : 0);
