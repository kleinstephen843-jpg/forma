// Fix a past workout: edit sets/date, delete with Undo; personal bests, volume and plan progress recompute. Run: node tests/fixworkout.mjs (SHOTS=dir)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const { editWorkout, deleteWorkout, restoreWorkout, recomputeHistory } = await import('../js/historyedit.js');
const { personalRecords } = await import('../js/calc.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const mk = (id, date, w, reps = 8) => ({ id, routineId: 'r1', name: 'Easy strength', date, startedAt: new Date(date + 'T09:00:00').getTime(), endedAt: new Date(date + 'T09:30:00').getTime(), durationSec: 1800, totalSets: 1, volume: 0, planIdx: id === 'w1' ? 1 : id === 'w2' ? 2 : 3, prs: [], exercises: [{ exId: 'squat', name: 'Squat', unit: 'reps', sets: [{ weight: w, reps, done: true }] }] });
const fresh = () => { const st = { history: [mk('w1', '2026-11-20', 10), mk('w2', '2026-11-25', 15), mk('w3', '2026-11-30', 12)] }; recomputeHistory(st.history); return st; };
let st = fresh();
ok(st.history[0].prs.length === 1 && st.history[1].prs.length === 1 && st.history[2].prs.length === 0, 'initial pbs: first and second, not third');
ok(st.history[1].volume === 120 && st.history[1].totalSets === 1, 'volume derived');
// delete the PB workout (w2): w3 becomes the new best over w1
const rem = deleteWorkout(st, 'w2');
ok(st.history.length === 2 && st.history[1].prs.length === 1 && st.history[1].prs[0].weight === 12, 'deleting a pb workout makes the next heavier one the pb');
ok(personalRecords(st.history).squat.weight === 12, 'personal best now 12');
restoreWorkout(st, rem);
ok(st.history.length === 3 && st.history[1].id === 'w2' && st.history[1].prs.length === 1 && st.history[2].prs.length === 0, 'undo puts it back, pbs as before');
restoreWorkout(st, rem); ok(st.history.length === 3, 'restore twice does not duplicate');
// edit: lower w2 weight to 9 -> w3 (12) becomes pb
editWorkout(st, 'w2', { sets: [[{ weight: 9, reps: 8, done: true }]] });
ok(st.history[1].prs.length === 0 && st.history[2].prs.length === 1, 'editing a pb down moves the pb to the next workout');
// edit: skip set -> no pb, 0 sets
editWorkout(st, 'w3', { sets: [[{ weight: 12, reps: 8, done: false }]] });
ok(st.history[2].totalSets === 0 && st.history[2].prs.length === 0, 'skipped set is not counted');
// edit date: moves day and startedAt, keeps planIdx
editWorkout(st, 'w1', { date: '2026-11-22' }); ok(st.history[0].date === '2026-11-22' && new Date(st.history[0].startedAt).getDate() === 22 && st.history[0].planIdx === 1, 'date moves, plan step kept');
ok(editWorkout(st, 'nope', {}) === false && deleteWorkout(st, 'nope') === null, 'missing id is safe');
editWorkout(st, 'w1', { sets: [[{ weight: 'abc', reps: -4, done: true }]] }); ok(st.history[0].exercises[0].sets[0].weight === 0 && st.history[0].exercises[0].sets[0].reps === 0, 'nasty input becomes 0');
// UI
const srv = spawn('python3', ['-m', 'http.server', '5188', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((x) => setTimeout(x, 800));
const b = await chromium.launch(); const errs = [];
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const base = fresh();
await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, { version: 1, profile: { name: 'Test', sex: 'female', age: 57, heightCm: 163, weightKg: 68, units: 'imperial', goal: 'tone', activity: 'light', equipment: ['none'], workoutDays: [], diet: 'any', trouble: [], minutes: 30, createdAt: Date.now() - 40 * 86400000 }, settings: { firstMealHintHidden: true, planCardHidden: true }, routines: [{ id: 'r1', name: 'Easy strength', exercises: [{ exId: 'squat', sets: 3, reps: 8, rest: 60 }] }], history: base.history });
const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://127.0.0.1:5188/'); await p.waitForTimeout(700);
const hist = () => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).history);
await p.evaluate(() => window.unfold.nav.go('workouts', { tab: 'plan' })); await p.waitForTimeout(500);
await p.locator('.list-item:has-text("Easy strength")').last().click(); await p.waitForTimeout(400);
await p.locator('#fix-workout').click(); await p.waitForTimeout(300);
if (OUT) await p.screenshot({ path: path.join(OUT, 'fix-sheet.png') });
for (const el of await p.locator('.fix-w, .fix-r, #fix-save').all()) ok((await el.boundingBox()).height >= 48, 'tap target');
await p.locator('.fix-w').first().fill('50'); await p.locator('#fix-save').click(); await p.waitForTimeout(400);
let h = await hist(); ok(h.some((x) => x.exercises[0].sets[0].weight > 20 && x.exercises[0].sets[0].weight < 25), 'edited weight saved in kg (50 lb ~ 22.7)');
await p.locator('#fix-workout').click(); await p.locator('#fix-del').click(); await p.locator('#fix-del-yes').click(); await p.waitForTimeout(400);
h = await hist(); ok(h.length === 2, 'deleted');
if (OUT) await p.screenshot({ path: path.join(OUT, 'fix-undo.png') });
await p.getByRole('button', { name: 'Undo' }).click(); await p.waitForTimeout(400);
h = await hist(); ok(h.length === 3, 'undo restores');
errs.forEach((e) => { bad++; console.log('FAIL console', e); });
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'fixworkout ok'); process.exit(bad ? 1 : 0);
