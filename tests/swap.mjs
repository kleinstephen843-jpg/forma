// Swap a move: alternatives fit equipment/go-easy spots; today-only and always; builder swap. Run: node tests/swap.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const { swapOptions } = await import('../js/swap.js'); const { EXERCISES, hasEquipment } = await import('../js/data/exercises.js'); const { avoidSet } = await import('../js/programs.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '5313', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const p = await ctx.newPage(); const bad = []; const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://127.0.0.1:5313/'); await p.waitForTimeout(800);
{ // pure rules for every move, several profiles
  const profiles = [{ equipment: [] }, { equipment: ['dumbbells'], trouble: ['knees', 'shoulders'] }, { equipment: ['gym'], trouble: ['back', 'hips', 'wrists'] }];
  for (const pr of profiles) for (const e of EXERCISES.filter((x) => !x.mobility)) {
    const taken = [EXERCISES[0].id]; const o = swapOptions(e.id, pr, taken); const av = avoidSet(pr);
    if (o.length > 4) bad.push('more than 4 for ' + e.id);
    for (const c of o) { if (c.id === e.id || taken.includes(c.id)) bad.push('repeat ' + c.id); if (!c.primary.includes(e.primary[0])) bad.push('wrong muscle ' + e.id + '>' + c.id); if (av.has(c.id)) bad.push('avoided move offered ' + c.id); if (!hasEquipment(c, pr.equipment.length ? pr.equipment : ['none'])) bad.push('equipment ' + c.id); }
  }
  const common = EXERCISES.filter((x) => !x.mobility && swapOptions(x.id, { equipment: [] }).length >= 1).length;
  if (common < 15) bad.push('too few moves have a no-equipment swap: ' + common);
}
const seed = { version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [], experience: 'beginner', trouble: ['knees'] },
  settings: { onboarded: true, firstMealHintHidden: true, noWarmup: true, painTipSeen: true },
  routines: [{ id: 'r1', name: 'Test Day', exercises: [{ uid: 'u1', exId: 'glute-bridge', sets: 3, reps: 10, rest: 30 }, { uid: 'u2', exId: 'plank', sets: 2, reps: 8, rest: 30 }] }] };
await p.addInitScript((sd) => { if (!localStorage.getItem('unfold:v1')) localStorage.setItem('unfold:v1', JSON.stringify(sd)); }, seed);
await p.goto('http://127.0.0.1:5313/'); await p.waitForTimeout(800);
const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
await p.getByRole('button', { name: /Workouts/ }).last().click(); await p.waitForTimeout(300);
await p.getByRole('tab', { name: 'My workouts' }).click(); await p.waitForTimeout(300);
// builder swap
await p.getByRole('button', { name: /Edit/ }).first().click(); await p.waitForTimeout(400);
await p.getByRole('button', { name: /^Swap Plank/i }).first().click().catch(() => {}); await p.waitForTimeout(300);
if (!(await p.getByText('Swap this move').count())) bad.push('builder swap sheet did not open');
else {
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  const before = (await st()).routines[0].exercises[1].exId;
  await p.getByRole('button', { name: 'Use this one' }).first().click(); await p.waitForTimeout(300);
  const d = (await st()).draft; if (!d || d.exercises[1].exId === before) bad.push('builder swap did not change the move');
}
await p.getByRole('button', { name: 'Discard' }).click(); await p.waitForTimeout(200); await p.getByRole('button', { name: 'Discard' }).last().click(); await p.waitForTimeout(300);
// player swap, today only
await p.getByRole('button', { name: /Start/ }).first().click(); await p.waitForTimeout(600);
const swapBtn = p.getByRole('button', { name: /Swap this move/ });
if (!(await swapBtn.count())) bad.push('no Swap this move in player');
else {
  const bb = await swapBtn.boundingBox(); if (bb.height < 48) bad.push('swap link small ' + bb.height);
  await swapBtn.click(); await p.waitForTimeout(300);
  if (process.env.SHOT2) await p.screenshot({ path: process.env.SHOT2 });
  await p.getByRole('button', { name: 'Just today' }).first().click(); await p.waitForTimeout(400);
  const s1 = await st();
  if (s1.active.exercises[0].exId === 'glute-bridge') bad.push('player move not swapped');
  if (s1.routines[0].exercises[0].exId !== 'glute-bridge') bad.push('today-only swap changed the saved workout');
  // always
  await p.getByRole('button', { name: /Swap this move/ }).click(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: 'Always' }).last().click(); await p.waitForTimeout(400);
  const s2 = await st();
  if (s2.routines[0].exercises[0].exId === 'glute-bridge') bad.push('always swap did not update the saved workout');
  if (s2.routines[0].exercises[0].sets !== 3) bad.push('sets lost');
  // after a set is done, no swapping
  await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Skip/ }).first().click().catch(() => {}); await p.waitForTimeout(300);
  if (await p.getByRole('button', { name: /Swap this move/ }).count()) bad.push('swap offered after a set was done');
}
errs.forEach((e) => bad.push('console ' + e)); bad.forEach((x) => console.log('FAIL', x));
await b.close(); srv.kill(); console.log(bad.length ? 'FAILED' : 'swap ok'); process.exit(bad.length ? 1 : 0);
