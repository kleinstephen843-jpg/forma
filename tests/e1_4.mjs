import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
// E1.4: Lift time choices to 90 min, up to 8 moves, and warm-up set maths (lb and kg).
import { movesFor } from '../js/programs.js';
import { minutesForTrack } from '../js/track.js';
import { warmupSets } from '../js/progression.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
ok(minutesForTrack('lift').join() === '10,20,30,45,60,75,90', 'lift choices to 90');
ok(minutesForTrack('gentle').join() === '10,20,30,45' && minutesForTrack('lockin').join() === '10,20,30,45', 'other tracks unchanged');
ok([60, 75, 90].every((m) => movesFor(m, 'lift') === 8) && movesFor(45, 'lift') === 6 && movesFor(30, 'lift') === 5, 'lift moves up to 8');
ok(movesFor(90) === 7, 'gentle cap unchanged');
const lb = 225 / 2.2046226;
const a = warmupSets(lb, 'imperial');
ok(a.map((x) => `${x.shown}x${x.reps}`).join() === '115x8,160x5,190x2', `lb: ${a.map((x) => x.shown + 'x' + x.reps)}`);
ok(Math.abs(a[0].kg - 115 / 2.2046226) < 1e-6, 'kg inside');
const k = warmupSets(100, 'metric');
ok(k.map((x) => `${x.shown}x${x.reps}`).join() === '50x8,70x5,85x2', `kg: ${k.map((x) => x.shown + 'x' + x.reps)}`);
ok(warmupSets(0).length === 0 && warmupSets('').length === 0, 'no weight, no warm-ups');
ok(warmupSets(lb, 'imperial', 20).every((x) => x.shown > 44), 'sets at or below the bar dropped');
const light = warmupSets(10 / 2.2046226, 'imperial');
ok(light.every((x) => x.shown < 10), 'light weight: all warm-ups below working weight');


// Browser: the player offers warm-up sets on Lift only, and one tap skips them.
const srv = await serve(5496); const b = await chromium.launch(); const errs = [];
for (const track of ['lift', 'gentle']) {
  const seed = richSeed(); seed.profile.track = track; seed.profile.units = 'imperial';
  const p = await openApp(b, 5496, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => window.unfold.store.update((st) => { st.active = { name: 'Test', startedAt: Date.now(), idx: 0, stage: 'main', exercises: [{ exId: 'barbell-back-squat', name: 'Barbell Back Squat', unit: 'reps', rest: 90, sets: [1, 2, 3].map(() => ({ reps: 5, weight: 225 / 2.2046226, done: false })) }] }; }));
  await p.waitForTimeout(500);
  const has = await p.locator('#warmup-sets').count();
  if (track === 'lift') {
    ok(has === 1 && /115\slb\s×\s8/.test(await p.locator('#warmup-sets').innerText()), 'lift: warm-up card with 115 lb x 8');
    await p.locator('#skip-warmup').click(); await p.waitForTimeout(300);
    ok(await p.locator('#warmup-sets').count() === 0, 'lift: skip hides the card');
  } else ok(has === 0, 'gentle: no warm-up card');
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'e1_4 ok'); process.exit(bad ? 1 : 0);
