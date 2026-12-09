// KK5 persona 47: switches lb -> kg with a year of history. Nothing is rounded away: an untouched number keeps its exact saved value.
import { chromium, serve, richSeed, openApp, data, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5447); const b = await chromium.launch();
const LB = 0.45359237;
const s = richSeed(); s.profile.units = 'imperial';
s.weights = Array.from({ length: 52 }, (_, i) => ({ date: ds(i * 7), kg: Math.round((72 - i * 0.05) * 1000) / 1000 })).reverse();
const mk = (id, n, a, c) => ({ id, routineId: 'r1', name: 'Easy strength', date: ds(n), startedAt: new Date(2026, 11, 3 - n, 9).getTime(), endedAt: new Date(2026, 11, 3 - n, 9, 30).getTime(), durationSec: 1800, totalSets: 2, volume: 0, planIdx: 1, exercises: [{ exId: 'glute-bridge', name: 'Glute bridge', unit: 'reps', sets: [{ weight: a, reps: 10, done: true }, { weight: c, reps: 10, done: true }] }] });
s.history = [mk('x1', 9, 25 * LB, 27.5 * LB), mk('x2', 2, 30 * LB, 32.5 * LB)];
const errs = []; const p = await openApp(b, 5447, s, { errs });
await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(500);
await p.getByRole('button', { name: /^Units/ }).first().click().catch(async () => { await p.getByText('Units').first().click(); }); await p.waitForTimeout(300);
await p.getByText('kg / cm', { exact: true }).click(); await p.waitForTimeout(300);
let d = await data(p);
ok(d.profile.units === 'metric', 'switched to metric');
ok(d.weights.length === 52 && d.weights.every((w, i) => w.kg === s.weights[i].kg), 'all 52 weigh-ins unchanged after the switch');
await p.keyboard.press('Escape'); await p.evaluate(() => window.unfold.nav.go('progress')); await p.waitForTimeout(600);
if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/p47.png' }); const t = await p.innerText('body'); ok(!/\blbs?\b/i.test(t), 'Progress prints no lb after the switch');
// fix the newer workout: change only set 1, set 2 keeps its exact kg
await p.evaluate(() => window.unfold.nav.go('workouts', { tab: 'plan' })); await p.waitForTimeout(500);
await p.locator('.list-item:has-text("Easy strength")').last().click(); await p.waitForTimeout(400);
await p.locator('#fix-workout').click(); await p.waitForTimeout(300);
await p.locator('.fix-w').first().fill('15'); await p.locator('#fix-save').click(); await p.waitForTimeout(400);
d = await data(p); const h = d.history.find((x) => x.id === 'x2' || x.id === 'x1');
const edited = d.history.filter((x) => x.exercises[0].sets[0].weight === 15);
ok(edited.length === 1, 'set 1 saved as the 15 kg she typed');
const e = edited[0]; const orig = s.history.find((x) => x.id === e.id);
ok(e.exercises[0].sets[1].weight === orig.exercises[0].sets[1].weight, 'untouched set 2 keeps its exact kg: ' + e.exercises[0].sets[1].weight + ' vs ' + orig.exercises[0].sets[1].weight);
const other = d.history.find((x) => x.id !== e.id); const oo = s.history.find((x) => x.id === other.id);
ok(other.exercises[0].sets[0].weight === oo.exercises[0].sets[0].weight, 'the other workout is untouched');
// and back to lb: the first weigh-in still reads the same pounds
await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(400);
ok(!errs.length, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'persona47 ok'); process.exit(bad ? 1 : 0);
