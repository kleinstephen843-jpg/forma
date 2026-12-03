// Optional goal weight. Run: node tests/goalweight.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const { goalSentence, validGoalKg, fourWeekChange } = await import('../js/goalweight.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '5316', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const bad = [], errs = [];
const now = new Date('2026-12-03T12:00:00');
const d = (n) => { const x = new Date(now.getTime() - n * 86400000); return x.toISOString().slice(0, 10); };
if (goalSentence(undefined, []) !== null) bad.push('sentence without goal');
if (goalSentence(65, [{ date: d(0), kg: 70 }], undefined, now) === null) bad.push('no sentence one weigh-in');
const down = [{ date: d(25), kg: 72 }, { date: d(0), kg: 70 }];
if (!/toward your goal/.test(goalSentence(65, down, (k) => k + 'kg', now))) bad.push('toward');
if (!/other way/.test(goalSentence(65, [{ date: d(25), kg: 68 }, { date: d(0), kg: 70 }], undefined, now))) bad.push('away');
if (/red|fail|must|deadline|should/i.test(goalSentence(65, [{ date: d(25), kg: 68 }, { date: d(0), kg: 70 }], undefined, now))) bad.push('harsh words');
if (!/steady/i.test(goalSentence(65, [{ date: d(25), kg: 70 }, { date: d(0), kg: 70.1 }], undefined, now))) bad.push('steady');
if (!/around your goal/.test(goalSentence(70.2, down, undefined, now))) bad.push('at goal');
if (validGoalKg(0) || validGoalKg(-5) || validGoalKg(NaN) || validGoalKg(1e6) || !validGoalKg(65)) bad.push('validGoalKg');
if (fourWeekChange([{ date: d(2), kg: 70 }, { date: d(0), kg: 71 }], now) !== null) bad.push('too-short span');
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const p = await ctx.newPage();
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
const today = new Date(); const ds = (n) => new Date(today.getTime() - n * 86400000).toISOString().slice(0, 10);
const seed = { version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 72, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [], experience: 'beginner', trouble: [] },
  settings: { onboarded: true, firstMealHintHidden: true, noWarmup: true, painTipSeen: true },
  weights: [{ date: ds(26), kg: 74 }, { date: ds(19), kg: 73.2 }, { date: ds(12), kg: 72.6 }, { date: ds(5), kg: 72 }] };
await p.addInitScript((sd) => { if (!localStorage.getItem('unfold:v1')) localStorage.setItem('unfold:v1', JSON.stringify(sd)); }, seed);
await p.goto('http://127.0.0.1:5316/'); await p.waitForTimeout(800);
const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
await p.getByRole('button', { name: /Progress/ }).last().click(); await p.waitForTimeout(400);
if (await p.locator('#goal-sentence').count()) bad.push('goal sentence shown with no goal');
if (await p.getByText(/Your goal:/).count()) bad.push('goal legend shown with no goal');
await p.locator('#goal-btn').scrollIntoViewIfNeeded();
if ((await p.locator('#goal-btn').boundingBox()).height < 47) bad.push('goal button small');
await p.locator('#goal-btn').click(); await p.waitForTimeout(300);
const dash0 = await p.locator('svg.chart line[stroke-dasharray]').count();
const inp = p.getByRole('spinbutton', { name: 'Goal weight' }); await inp.fill('-5');
if (!(await p.getByRole('button', { name: 'Save goal' }).isDisabled())) bad.push('negative goal allowed');
await inp.fill('150'); await p.getByRole('button', { name: 'Save goal' }).click(); await p.waitForTimeout(400);
let s = await st(); if (Math.abs(s.profile.goalKg - 68) > 0.2) bad.push('goalKg wrong ' + s.profile.goalKg);
if (!(await p.locator('#goal-sentence').count())) bad.push('no sentence after goal'); else {
  const t = await p.locator('#goal-sentence').textContent(); if (!/toward your goal/.test(t)) bad.push('sentence: ' + t);
  await p.locator('#goal-sentence').scrollIntoViewIfNeeded(); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT }); }
if ((await p.locator('svg.chart line[stroke-dasharray]').count()) !== dash0 + 1) bad.push('no dashed goal line');
await p.locator('#goal-btn').click(); await p.waitForTimeout(300);
await p.getByRole('button', { name: 'Remove my goal' }).click(); await p.waitForTimeout(400);
s = await st(); if ('goalKg' in s.profile) bad.push('goal not removed');
if (await p.locator('#goal-sentence').count()) bad.push('sentence after removal'); if ((await p.locator('svg.chart line[stroke-dasharray]').count()) !== dash0) bad.push('dashed line after removal');
if (errs.length) bad.push('console: ' + errs.join(' | '));
await b.close(); srv.kill();
if (bad.length) { console.log('FAIL\n' + bad.join('\n')); process.exit(1); } console.log('goalweight OK');
