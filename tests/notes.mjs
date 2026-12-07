// Workout notes: write after a workout, shown in history, and 'Last time you wrote' next time. Run: node tests/notes.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const { cleanNote, lastNoteFor, NOTE_MAX } = await import('../js/notes.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '5315', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const p = await ctx.newPage(); const bad = []; const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://127.0.0.1:5315/'); await p.waitForTimeout(800);
const seed = { version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [], experience: 'beginner', trouble: ['knees'] },
  settings: { onboarded: true, firstMealHintHidden: true, noWarmup: true, painTipSeen: true },
  routines: [{ id: 'r1', name: 'Test Day', exercises: [{ uid: 'u1', exId: 'glute-bridge', sets: 2, reps: 10, rest: 0 }] }] };
await p.addInitScript((sd) => { if (!localStorage.getItem('unfold:v1')) localStorage.setItem('unfold:v1', JSON.stringify(sd)); }, seed);
{
  if (cleanNote('  hi\n\n there  ') !== 'hi there') bad.push('cleanNote whitespace');
  if (cleanNote('x'.repeat(500)).length !== NOTE_MAX) bad.push('cleanNote length');
  if (cleanNote(null) !== '') bad.push('cleanNote null');
  const h = [{ routineId: 'r1', name: 'A', note: 'old', startedAt: 1, date: 'd1' }, { routineId: 'r1', name: 'A', note: 'new', startedAt: 2, date: 'd2' }, { routineId: 'r2', name: 'B', note: 'other', startedAt: 3, date: 'd3' }, { routineId: 'r1', name: 'A', startedAt: 4, date: 'd4' }];
  if (lastNoteFor(h, 'r1', 'A')?.text !== 'new') bad.push('lastNoteFor picks wrong note');
  if (lastNoteFor(h, 'r9', 'Z')) bad.push('lastNoteFor invents a note');
}
await p.goto('http://127.0.0.1:5315/'); await p.waitForTimeout(800);
const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
const goPlay = async () => { await p.getByRole('button', { name: /Workouts/ }).last().click(); await p.waitForTimeout(300); await p.getByRole('tab', { name: 'My workouts' }).click(); await p.waitForTimeout(300); await p.getByRole('button', { name: /^Start/ }).first().click(); await p.waitForTimeout(600); };
await goPlay();
if (await p.locator('#last-note').count()) bad.push('Last time line shown before any note exists');
await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(200);
await p.getByRole('button', { name: 'Finish' }).click(); await p.waitForTimeout(400); await p.getByRole('button', { name: 'Save & finish' }).click(); await p.waitForTimeout(500);
const inp = p.locator('#workout-note'); if (!(await inp.count())) bad.push('no note box on the summary');
else {
  await inp.scrollIntoViewIfNeeded(); const bb = await inp.boundingBox(); if (bb.height < 48) bad.push('note box small');
  await inp.fill('  knee felt\noff, used 8 lb  ');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
}
await p.getByRole('button', { name: 'Save & close' }).click(); await p.waitForTimeout(500);
let d = await st(); if (d.history[0]?.note !== 'knee felt off, used 8 lb') bad.push('note not saved: ' + d.history[0]?.note);
// start again
await goPlay();
const ln = p.locator('#last-note'); if (!(await ln.count())) bad.push('no Last time you wrote line');
else { const t = await ln.textContent(); if (!t.includes('knee felt off')) bad.push('wrong last note ' + t); if (process.env.SHOT2) await p.screenshot({ path: process.env.SHOT2 }); }
await p.getByRole('button', { name: 'End workout' }).click(); await p.waitForTimeout(300);
await p.getByRole('button', { name: 'Discard workout' }).click(); await p.waitForTimeout(400);
// history shows it and it can be edited
await p.getByRole('button', { name: /Workouts/ }).last().click(); await p.waitForTimeout(300);
await p.getByRole('tab', { name: 'Plan' }).click(); await p.waitForTimeout(400);
if (!(await p.getByText(/knee felt off/).count())) bad.push('note not shown in history list');
await p.getByText(/knee felt off/).first().click(); await p.waitForTimeout(300);
const hn = p.locator('#history-note'); await hn.fill('felt great'); await hn.blur(); await p.waitForTimeout(300);
d = await st(); if (d.history[0]?.note !== 'felt great') bad.push('history note edit not saved');
await hn.fill(''); await hn.blur(); await p.waitForTimeout(300);
d = await st(); if ('note' in d.history[0]) bad.push('cleared note should be removed');
errs.forEach((e) => bad.push('console ' + e)); bad.forEach((x) => console.log('FAIL', x));
await b.close(); srv.kill(); console.log(bad.length ? 'FAILED' : 'notes ok'); process.exit(bad.length ? 1 : 0);
