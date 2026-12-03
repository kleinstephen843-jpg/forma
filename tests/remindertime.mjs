// Reminder time: one-tap choices, remembered locally.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 5199;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
const data = { version: 1, profile: { name: 'Mom', sex: 'female', age: 61, heightCm: 160, weightKg: 70, units: 'imperial', experience: 'beginner', goal: 'health', activity: 'light', equipment: ['none'], workoutDays: [1, 3], diet: ['No preference'], createdAt: 1700000000000 },
  routines: [{ id: 'r1', name: 'Easy day', exercises: [] }], schedule: { weekly: { 1: 'r1', 3: 'r1' }, dates: {} }, settings: { onboarded: true } };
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
  await page.locator('.tabbar button', { hasText: 'Profile' }).click();
  await page.getByText('Calendar reminders').first().click();
  const chip = page.locator('.chip', { hasText: 'Evening' });
  await chip.click();
  const h = await page.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).settings.reminderHour);
  if (h !== 18) { bad++; console.log('FAIL saved hour', h); }
  const box = await chip.boundingBox();
  if (box.height < 48) { bad++; console.log('FAIL chip height', box.height); }
  await page.waitForTimeout(400);
  await page.screenshot({ path: process.env.SHOT || '/tmp/rt.png' });
  if (errs.length) { bad++; console.log('FAIL errors', errs.slice(0, 3)); }
  await browser.close();
} finally { server.kill(); }
console.log(bad ? 'FAILED' : 'remindertime ok'); process.exit(bad ? 1 : 0);
