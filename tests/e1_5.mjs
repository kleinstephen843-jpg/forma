import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
// E1.5: supersets and drop sets. Pure logic, then the builder, the player and a backup round trip.
import { normalizeSS, afterSet, dropSet } from '../js/progression.js';
import { buildBackup, parseBackup } from '../js/backup.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const L = (...f) => normalizeSS(f.map((x) => ({ exId: 'a', ss: x })));
ok(L(true, true, true).map((x) => !!x.ss).join() === 'true,false,true' || L(true, true, true).map((x) => !!x.ss).join() === 'true,false,false', 'pairs only');
ok(!L(true)[0].ss && !L(false, true)[1].ss, 'last row never linked');
const S = (n, ss) => ({ ss, sets: Array.from({ length: n }, () => ({ done: false })) });
let ex = [S(2, true), S(2), S(2)];
ok(JSON.stringify(afterSet(ex, 0, 0)) === '{"idx":1,"rest":false}', 'A set -> partner, no rest');
ex[0].sets[0].done = true;
ok(JSON.stringify(afterSet(ex, 1, 0)) === '{"idx":0,"rest":true}', 'B set -> rest, back to A');
ex[0].sets[1].done = true;
ok(JSON.stringify(afterSet(ex, 1, 1)) === '{"idx":1,"rest":true}', 'last pair set stays, rest');
ok(JSON.stringify(afterSet([S(1), S(1)], 0, 0)) === '{"idx":0,"rest":true}', 'normal move unchanged');
ex = [{ sets: [{ done: false }, { done: false, drop: true }] }];
ok(afterSet(ex, 0, 0).rest === false, 'no rest before a drop set');
const d = dropSet({ reps: 8, weight: 100 / 2.2046226 }, 'imperial');
ok(d.drop === true && Math.round(d.weight * 2.2046226) === 80 && d.reps === 8, 'drop = 80 lb from 100 lb');
ok(dropSet({ reps: 5, weight: 100 }, 'metric').weight === 80, 'metric drop');
ok(dropSet({ reps: 5, weight: '' }).drop === true, 'blank weight still a drop set');
// backup round trip keeps ss and drop; a workout without them reads as normal.
const st = { version: 1, profile: {}, settings: {}, routines: [{ id: 'r', exercises: [{ exId: 'squat', sets: 3, reps: 8, rest: 60, ss: true }, { exId: 'lunge', sets: 3, reps: 8, rest: 60 }] }],
  history: [{ id: 'h', exercises: [{ exId: 'squat', ss: true, sets: [{ reps: 8, weight: 50, done: true, drop: true }] }] }] };
const back = parseBackup(JSON.stringify(buildBackup(st, null))).state;
ok(back.routines[0].exercises[0].ss === true && back.history[0].exercises[0].sets[0].drop === true && back.routines[0].exercises[1].ss === undefined, 'backup round trip');

const srv = await serve(5497); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.profile.units = 'imperial';
const p = await openApp(b, 5497, seed, { errs }); await p.waitForSelector('nav.tabbar');
// Builder: link two moves, save, and the routine keeps it.
await p.evaluate(() => window.unfold.store.update((s) => { s.draft = { id: null, name: 'SS test', exercises: [
  { uid: 'u1', exId: 'squat', sets: 2, reps: 8, rest: 60 }, { uid: 'u2', exId: 'pushup', sets: 2, reps: 8, rest: 60 }, { uid: 'u3', exId: 'plank', sets: 1, reps: 30, rest: 30 }] }; }));
await p.locator('nav.tabbar').getByText('Workouts').first().click(); await p.waitForTimeout(500);
const rev = p.getByRole('button', { name: 'Review' });
if (await rev.count()) await rev.first().click(); await p.waitForTimeout(400);

const boxes = p.locator('.ss-box'); ok(await boxes.count() === 2, 'builder: a box on every row but the last');
await boxes.first().check(); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.unfold.store.get().draft.exercises[0].ss === true), 'builder: checking sets ss');
await p.getByRole('button', { name: 'Move down' }).first().click(); await p.waitForTimeout(200);
ok(await p.evaluate(() => !window.unfold.store.get().draft.exercises.some((x) => x.ss)), 'builder: moving clears links');
await boxes.first().check();
// Player: start a linked workout straight away.
await p.evaluate(() => window.unfold.store.update((s) => { s.draft = null; s.active = { name: 'T', startedAt: Date.now(), idx: 0, stage: 'main', exercises: [
  { exId: 'squat', name: 'Squat', unit: 'reps', rest: 60, ss: true, sets: [{ reps: 8, weight: 50, done: false }, { reps: 8, weight: 50, done: false }] },
  { exId: 'pushup', name: 'Push-up', unit: 'reps', rest: 60, sets: [{ reps: 8, weight: '', done: false }, { reps: 8, weight: '', done: false }] }] }; }));
await p.waitForTimeout(400);
ok(await p.locator('#ss-line').count() === 1, 'player: superset line');
await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(300);
let a = await p.evaluate(() => window.unfold.store.get().active);
ok(a.idx === 1 && !a.restUntil, 'player: A set -> partner, no rest');
await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(300);
a = await p.evaluate(() => window.unfold.store.get().active);
ok(a.idx === 0 && a.restUntil, 'player: B set -> one rest, back to A');
// Drop set
await p.evaluate(() => window.unfold.store.update((s) => { s.active.restUntil = null; s.active.idx = 0; }));
await p.waitForTimeout(300);
await p.locator('#add-drop').click(); await p.waitForTimeout(200);
a = await p.evaluate(() => window.unfold.store.get().active.exercises[0].sets);
ok(a.length === 3 && a[2].drop && Math.abs(a[2].weight * 2.2046226 - 90) < 6, 'player: drop set added lighter');
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'e1_5 ok'); process.exit(bad ? 1 : 0);
