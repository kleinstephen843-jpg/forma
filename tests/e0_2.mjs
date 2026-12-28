// E0.2: the track shapes the plan and the words. Gentle output is unchanged against a saved snapshot.
import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
import { readFileSync } from 'node:fs';
import { buildProgram, planHeading, movesFor } from '../js/programs.js';
import { minutesForTrack as minutesFor } from '../js/track.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
// Gentle: byte-for-byte unchanged (snapshot made before E0.2)
const snap = JSON.parse(readFileSync(new URL('./fixtures/gentle-programs.json', import.meta.url)));
snap.profiles.forEach((p, i) => {
  ok(JSON.stringify(buildProgram(p)) === JSON.stringify(snap.out[i]), `gentle program ${i} unchanged (no track)`);
  ok(JSON.stringify(buildProgram({ ...p, track: 'gentle' })) === JSON.stringify(snap.out[i]), `gentle program ${i} unchanged (track: gentle)`);
});
// Headings
ok(planHeading('gentle') === 'Your 4-week plan' && planHeading() === 'Your 4-week plan', 'gentle heading');
ok(planHeading('lift') === 'Your 4-week plan: build strength' && !/gentle/i.test(planHeading('lift')), 'lift heading');
ok(planHeading('lockin') === 'Your 4-week plan: show up and build the habit', 'lock in heading');
// Move count
const gym = { equipment: ['dumbbells', 'bench', 'machine', 'cable', 'kettlebell', 'bands', 'mat'], workoutDays: [1, 3, 5], experience: 'advanced' };
for (const m of [60, 75]) for (const w of buildProgram({ ...gym, track: 'lift', minutes: m }).weeks[0].workouts) ok(w.exercises.length <= 8, `lift ${m} min: ${w.exercises.length} moves, at most 8`);
ok(movesFor(75, 'lift') === 8 && movesFor(45, 'lift') === 6 && movesFor(75) === 7 && movesFor(30, 'lift') === 5, 'movesFor caps lift at 8 (E1.4), gentle at 7');
// Time choices
ok(minutesFor('lift').join() === '10,20,30,45,60,75,90', 'lift time choices add 60, 75 and 90');
ok(minutesFor('gentle').join() === '10,20,30,45' && minutesFor('lockin').join() === '10,20,30,45' && minutesFor(undefined).join() === '10,20,30,45', 'other tracks keep 10 to 45');
// Lift rest on compound moves; lock in dose
const lift = buildProgram({ ...gym, track: 'lift', minutes: 45 });
const { byId } = await import('../js/data/exercises.js');
const comp = lift.weeks[0].workouts.flatMap((w) => w.exercises).filter((x) => byId[x.exId].kind === 'compound');
ok(comp.length > 0 && comp.every((x) => x.rest >= 90 && x.rest <= 120), 'lift compound moves rest 90 to 120 s');
const gb = buildProgram({ ...gym, experience: 'beginner', minutes: 30 }), li = buildProgram({ ...gym, experience: 'beginner', minutes: 30, track: 'lockin' });
ok(li.level === 'intermediate' && gb.level === 'beginner', 'lock in uses the intermediate dose');
ok(JSON.stringify(li.weeks.map((w) => w.workouts.map((x) => x.exercises.map((e) => e.exId)))) === JSON.stringify(buildProgram({ ...gym, experience: 'beginner', minutes: 30 }).weeks.map((w) => w.workouts.map((x) => x.exercises.map((e) => e.exId)))), 'lock in has the same moves as gentle');
// Browser: warm-up wording per track
const srv = await serve(5495); const b = await chromium.launch(); const errs = [];
for (const [track, want, dont] of [['lift', /dynamic warm-up/, /counter|nice and easy/i], ['lockin', /short and upbeat/, /counter|nice and easy/i], ['gentle', /nice and easy/, /dynamic/]]) {
  const seed = richSeed(); seed.profile.track = track;
  const p = await openApp(b, 5495, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => window.unfold.nav.go('workouts')); await p.waitForTimeout(500);
  await p.getByRole('tab', { name: 'My workouts' }).click().catch(() => {}); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Start/ }).first().click(); await p.waitForTimeout(600);
  let t = await p.locator('.player').innerText();
  ok(/Warm-up/.test(t) && want.test(t) && !dont.test(t), `${track}: warm-up move 1 wording (${t.replace(/\n/g, ' | ').slice(0, 140)})`);
  if (track !== 'gentle') {
    await p.getByRole('button', { name: /Next move/ }).click(); await p.waitForTimeout(300);
    await p.getByRole('button', { name: /Next move/ }).click(); await p.waitForTimeout(300);
    t = await p.locator('.player').innerText(); ok(/Squats/.test(t) && /Start workout/.test(t), `${track}: warm-up has 3 moves ending in squats`);
  } else ok(/Standing March/.test(t) && /counter nearby/.test(t), 'gentle warm-up keeps counter wording');
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'e0_2 ok'); process.exit(bad ? 1 : 0);
