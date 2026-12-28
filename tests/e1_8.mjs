import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
// E1.8: "Last: 135 x 8" per set in the player and the weekly hard-sets card (Lift track only).
import { lastSets, weeklyHardSets } from '../js/lifts.js';
import { GROUPS, byId } from '../js/data/exercises.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const H = [
  { date: '2026-12-01', exercises: [{ exId: 'bench-press', sets: [{ weight: 60, reps: 8, done: true }, { weight: 60, reps: 7, done: true }, { weight: 60, reps: 5, done: false }] }] },
  { date: '2026-12-08', exercises: [{ exId: 'bench-press', sets: [{ weight: 65, reps: 6, done: true }] }, { exId: 'barbell-back-squat', sets: [{ weight: 100, reps: 5, done: true }, { weight: 100, reps: 5, done: true, rir: 4 }, { weight: 100, reps: 5, done: false }] }] },
];
ok(lastSets(H, 'bench-press').length === 1 && lastSets(H, 'bench-press')[0].reps === 6, 'last session wins');
ok(lastSets(H, 'bench-press', '2026-12-08').length === 2, 'today is skipped');
ok(lastSets(H, 'nope').length === 0, 'none when never done');
ok(lastSets(H, 'bench-press', '2026-12-01').length === 0, 'nothing before first day');
const w = weeklyHardSets(H, '2026-12-07', '2026-12-13', GROUPS, byId);
const g = (id) => w.find((x) => x.id === id);
ok(g('chest').sets === 1 && g('chest').status === 'under', 'chest: 1 set, under');
ok(g('legs').sets === 1, 'unfinished and 4+ in reserve sets do not count');
ok(g('back').status === 'none', 'untouched group = none');
const big = [{ date: '2026-12-08', exercises: [{ exId: 'bench-press', sets: Array.from({ length: 12 }, () => ({ weight: 1, reps: 5, done: true })) }, { exId: 'incline-bench-press', sets: Array.from({ length: 12 }, () => ({ weight: 1, reps: 5, done: true })) }] }];
ok(weeklyHardSets(big, '2026-12-07', '2026-12-13', GROUPS, byId).find((x) => x.id === 'chest').status === 'over', '24 sets = over');
ok(weeklyHardSets([{ date: '2026-12-08', exercises: [{ exId: 'bench-press', sets: Array.from({ length: 12 }, () => ({ weight: 1, reps: 5, done: true })) }] }], '2026-12-07', '2026-12-13', GROUPS, byId).find((x) => x.id === 'chest').status === 'on', '12 sets = on target');

const srv = await serve(5499); const b = await chromium.launch(); const errs = [];
for (const track of ['lift', 'gentle']) {
  const seed = richSeed(); seed.profile.track = track; seed.profile.units = 'imperial';
  seed.history = [{ id: 'h1', name: 'Push', date: '2026-01-05', exercises: [{ exId: 'squat', name: 'Squat', sets: [{ weight: 60, reps: 8, done: true }, { weight: 62, reps: 6, done: true }] }] }];
  const p = await openApp(b, 5499, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => window.unfold.store.update((st) => { st.active = { name: 'T', startedAt: Date.now(), idx: 0, stage: 'main', warmSkip: true, exercises: [{ exId: 'squat', name: 'Squat', unit: 'reps', rest: 60, sets: [1, 2, 3].map(() => ({ reps: 8, weight: 60, done: false })) }] }; }));
  await p.waitForTimeout(500);
  const n = await p.locator('.last-set').count();
  if (track === 'lift') { ok(n === 2, 'lift: Last line on the 2 sets that have one'); ok(/Last: 1\d\d(\.\d)? lb × 8/.test(await p.locator('.last-set').first().innerText()), 'lift: Last shows weight x reps'); }
  else ok(n === 0, 'gentle: no Last lines');
  await p.evaluate(() => window.unfold.store.update((st) => { st.active = null; })); 
  await p.evaluate(() => window.unfold.nav.go('progress')); await p.waitForTimeout(900);
  const c = await p.locator('#training-week').count();
  if (track === 'lift') { ok(c === 1 && await p.locator('#training-week [data-mg]').count() === 7, 'lift: weekly card with 7 groups'); await p.locator('#training-week').scrollIntoViewIfNeeded(); await p.screenshot({ path: '/tmp/e1_8.png' }); }
  else ok(c === 0, 'gentle: no weekly card');
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
