// First-week card on Home: ticks from real logs, can be hidden. Run: node tests/firstweekcard.mjs (SHOTS=dir for screenshots)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', '5196', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const b = await chromium.launch(); const errs = [];
async function open(state) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, state);
  const p = await ctx.newPage();
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:5196/'); await p.waitForTimeout(600); return p;
}
const meal = { breakfast: [], lunch: [{ id: 'a', name: 'Banana', serving: '1', qty: 1, calories: 100, protein: 1, carbs: 25, fat: 0 }], dinner: [], snacks: [] };
const today = new Date().toLocaleDateString('en-CA');
const base = { version: 1, profile: { name: 'Test', sex: 'female', age: 57, heightCm: 163, weightKg: 68, units: 'imperial', goal: 'tone', activity: 'light', equipment: ['none'], workoutDays: [1, 3, 5], diet: 'any', trouble: [], minutes: 30, createdAt: Date.now() - 86400000 }, history: [], diary: { [today]: meal }, water: {}, settings: { firstMealHintHidden: true } };
let p = await open(base);
ok(await p.locator('#first-week').count() === 1, 'card shows');
const t = await p.locator('#first-week').innerText(); ok(/Your first week/.test(t) && /Log a meal/.test(t) && /Try a workout/.test(t) && /glass of water/.test(t), 'text ' + t);
ok(await p.locator('#first-week [aria-label="Done"]').count() === 1, 'meal ticked');
const bx = await p.locator('#first-week button').boundingBox(); ok(bx.height >= 48, 'tap target');
if (OUT) await p.locator('#first-week').screenshot({ path: path.join(OUT, 'firstweek.png') });
await p.getByRole('button', { name: /Hide this/ }).click(); await p.waitForTimeout(200);
ok(await p.locator('#first-week').count() === 0, 'hidden after tap');
p = await open({ ...base, profile: { ...base.profile, createdAt: Date.now() - 9 * 86400000 } });
ok(await p.locator('#first-week').count() === 0, 'gone after 7 days');
p = await open({ ...base, diary: {}, settings: {} });
ok(await p.locator('#first-week').count() === 0, 'first-meal hint takes the stage when nothing logged');
ok(!errs.length, 'console errors ' + errs.join('|'));
await b.close(); srv.kill();
console.log(bad ? 'FAILED' : 'firstweekcard ok'); process.exit(bad ? 1 : 0);
