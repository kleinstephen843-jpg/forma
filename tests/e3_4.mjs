import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
// E3.4: shareable workout card (Lift and Lock In): contents, under-18 rule, palette, no body weight/food.
import { cardOn, photoAllowed, cardData, CARD_COLORS } from '../js/workoutcard.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
ok(cardOn({ track: 'lift' }) && cardOn({ track: 'lockin' }) && !cardOn({ track: 'gentle' }) && !cardOn({}), 'card only for Lift and Lock In');
ok(photoAllowed({ age: 18 }) && photoAllowed({ age: 40 }) && !photoAllowed({ age: 16 }) && !photoAllowed({ age: 13 }), 'no photo for under 18');
const d = cardData({ name: 'Push Day', durationSec: 2700, totalSets: 18, volumeOut: 12345.6, unit: 'lb', prs: [{ name: 'Bench', weight: 100, reps: 5 }], level: 'Regular', dayStreak: 4 });
ok(d.stats.length === 3 && d.stats[0][0] === '45' && d.stats[2][0] === '12,346' && d.stats[2][1] === 'lb lifted', 'stats: time, sets, volume');
ok(d.prNames.join() === 'Bench' && d.chips.join() === 'Regular,4 day streak', 'PR names and chips');
ok(!JSON.stringify(d).match(/100|bodyWeight|weightKg|food|photo/i), 'no weight, food or photo fields');
ok(cardData({ name: 'x', durationSec: 10, totalSets: 1, volumeOut: 0, unit: 'kg', prs: [], dayStreak: 1 }).stats.length === 2, 'no volume = 2 stats');
ok(Object.values(CARD_COLORS).every((c) => ['#111111', '#F5F5F5', '#D4A63A', '#9A9A9A'].includes(c)), 'palette: black, white, gold, grey');

const srv = await serve(5497); const b = await chromium.launch(); const errs = [];
for (const [track, age] of [['lift', 30], ['lockin', 30], ['gentle', 30], ['lift', 16]]) {
  const seed = richSeed(); seed.profile.track = track; seed.profile.age = age; seed.profile.units = 'imperial';
  const p = await openApp(b, 5497, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => window.unfold.store.update((st) => { st.active = { name: 'Push Day', startedAt: Date.now() - 1800000, endedAt: Date.now(), finished: true, idx: 0, stage: 'main', exercises: [{ exId: 'squat', name: 'Squat', unit: 'reps', rest: 60, sets: [1, 2].map(() => ({ reps: 8, weight: 100, done: true })) }] }; }));
  await p.waitForTimeout(600);
  const label = track + '/' + age; const btn = p.locator('#share-workout');
  if (track === 'gentle') { ok(await btn.count() === 0, label + ': no share button'); await p.context().close(); continue; }
  ok(await btn.count() === 1, label + ': share button shown');
  await btn.click(); await p.waitForTimeout(500);
  ok(await p.locator('#workout-card').count() === 1, label + ': card drawn');
  const px = await p.evaluate(() => { const c = document.getElementById('workout-card'); const x = c.getContext('2d').getImageData(5, 5, 1, 1).data; return [c.width, c.height, x[0], x[1], x[2]]; });
  ok(px[0] === 1080 && px[1] === 1350 && px[2] === 17 && px[3] === 17 && px[4] === 17, label + ': black card ' + px);
  ok(await p.locator('#card-photo').count() === (age < 18 ? 0 : 1), label + ': photo option ' + (age < 18 ? 'absent for under 18' : 'present'));
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
