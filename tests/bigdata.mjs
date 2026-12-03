// A year of fake use (~3000 stored entries): Home, Nutrition, Progress must render fast, with zero console errors.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 5198;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
const ymd = (d) => d.toISOString().slice(0, 10);
const diary = {}, water = {}, history = [], weights = [];
const now = Date.now();
let entries = 0;
for (let i = 0; i < 365; i++) {
  const d = new Date(now - i * 864e5), k = ymd(d);
  const item = (n) => ({ id: 'f' + i + n, name: 'Food ' + n, serving: '1 serving', qty: 1, base: { calories: 200, protein: 10, carbs: 20, fat: 5 }, calories: 200, protein: 10, carbs: 20, fat: 5, source: 'manual', createdAt: d.getTime() });
  diary[k] = { breakfast: [item(1), item(2)], lunch: [item(3), item(4)], dinner: [item(5), item(6)], snacks: [item(7)] };
  water[k] = 6; entries += 8;
  if (i % 2 === 0) {
    history.push({ id: 'h' + i, name: 'Workout', date: k, startedAt: d.getTime(), endedAt: d.getTime() + 1800000, durationSec: 1800, totalSets: 6, volume: 3000,
      exercises: [{ exId: 'squat', name: 'Squat', sets: [{ done: true, weight: 20 + (365 - i) / 20, reps: 8 }, { done: true, weight: 20, reps: 8 }] }], prs: [] });
    entries++;
  }
  if (i % 3 === 0) { weights.push({ date: k, kg: 70 - (365 - i) / 100 }); entries++; }
}
const data = { version: 1, profile: { name: 'Mom', sex: 'female', age: 61, heightCm: 160, weightKg: 70, units: 'imperial', experience: 'beginner', goal: 'health', activity: 'light', equipment: ['none'], workoutDays: [1, 3], diet: ['No preference'], createdAt: now - 365 * 864e5 },
  targets: { auto: true, calories: 2000, protein: 100, carbs: 225, fat: 67 }, diary, water, history, weights, recentFoods: [], myFoods: [], savedMeals: [], routines: [], schedule: { weekly: {}, dates: {} }, measurements: [], photos: [], settings: { onboarded: true } };
let bad = 0;
try {
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript((r) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('unfold:v1', r); sessionStorage.setItem('seeded', '1'); } }, JSON.stringify(data));
  await page.goto(`http://127.0.0.1:${PORT}/`);
  await page.waitForSelector('.tabbar', { timeout: 10000 });
  for (const label of ['Home', 'Nutrition', 'Progress']) {
    const t0 = Date.now();
    await page.locator('.tabbar button', { hasText: label }).click();
    await page.waitForSelector(`.tabbar button.on:has-text("${label}")`);
    await page.waitForFunction(() => document.querySelector('main')?.innerText.length > 50);
    const ms = Date.now() - t0;
    console.log(label, ms + 'ms');
    if (ms > 1500) { bad++; console.log('FAIL slow', label); }
  }
  if (errs.length) { bad++; console.log('FAIL errors', errs.slice(0, 3)); }
  console.log('entries', entries);
  await browser.close();
} finally { server.kill(); }
console.log(bad ? 'FAILED' : 'bigdata ok'); process.exit(bad ? 1 : 0);
