// Rest-day 5-minute stretch card on Home opens the player with existing mobility moves. Run: node tests/reststretch.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { restDayStretchRoutine } = await import('../js/welcomeback.js');
const { EXERCISES } = await import('../js/data/exercises.js');
const bad = []; const r = restDayStretchRoutine(() => 'u');
for (const x of r.exercises) { const e = EXERCISES.find((q) => q.id === x.exId); if (!e) bad.push('unknown move ' + x.exId); else if (!e.mobility) bad.push('not a mobility move ' + x.exId); }
const srv = spawn('python3', ['-m', 'http.server', '5199', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((res) => setTimeout(res, 800));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const p = await ctx.newPage(); const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { if (localStorage.getItem('unfold:v1')) return; localStorage.setItem('unfold:v1', JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [] }, settings: { onboarded: true, firstMealHintHidden: true } })); });
await p.goto('http://127.0.0.1:5199/'); await p.waitForTimeout(800);
const btn = p.getByRole('button', { name: /Try a 5-minute stretch/ });
if (!(await btn.count())) bad.push('no stretch button on a rest day');
else {
  await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox(); if (bb.height < 48) bad.push('button too small ' + bb.height);
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  const before = await p.evaluate(() => localStorage.getItem('unfold:v1'));
  await btn.click(); await p.waitForTimeout(700);
  if (!(await p.getByText(/Chest Opener/i).count())) bad.push('player did not open on first stretch');
  if (process.env.SHOT2) await p.screenshot({ path: process.env.SHOT2 });
  const after = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('unfold:v1')); return Object.keys(d).sort().join(); });
  const keys = JSON.parse(before); if (after !== Object.keys(keys).sort().join() && !/draft|active|workout/.test(after)) bad.push('unexpected new stored fields: ' + after);
}
errs.forEach((e) => bad.push('console ' + e)); bad.forEach((x) => console.log('FAIL', x));
await b.close(); srv.kill(); console.log(bad.length ? 'FAILED' : 'reststretch ok'); process.exit(bad.length ? 1 : 0);
