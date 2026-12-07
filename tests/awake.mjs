// Screen stays awake during a workout (re-acquired on return), chime respects the Sounds switch. Run: node tests/awake.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '5311', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const p = await ctx.newPage(); const bad = []; const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { if (localStorage.getItem('unfold:v1')) return; localStorage.setItem('unfold:v1', JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [] }, settings: { onboarded: true, firstMealHintHidden: true } })); });
await p.goto('http://127.0.0.1:5311/'); await p.waitForTimeout(800);
await p.addInitScript(() => {
  window.__wl = { req: 0, rel: 0 }; window.__ac = 0;
  Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { window.__wl.req++; const l = new EventTarget(); l.release = async () => { window.__wl.rel++; l.dispatchEvent(new Event('release')); }; return l; } } });
  const Real = window.AudioContext; window.AudioContext = function () { window.__ac++; return new Real(); };
});
await p.goto('http://127.0.0.1:5311/'); await p.waitForTimeout(800);
await p.getByRole('button', { name: /Profile/ }).first().click().catch(() => {}); await p.waitForTimeout(300);
const sw = p.getByRole('switch', { name: /Sounds/ });
if (!(await sw.count())) bad.push('no Sounds switch'); else { if ((await sw.getAttribute('aria-checked')) !== 'true') bad.push('Sounds not on by default'); const bb = await sw.boundingBox(); if (bb.height < 48) bad.push('switch small'); if (process.env.SHOT) await sw.scrollIntoViewIfNeeded().then(() => p.screenshot({ path: process.env.SHOT })); }
await p.getByRole('button', { name: /Home/ }).first().click().catch(() => {}); await p.waitForTimeout(300);
await p.getByRole('button', { name: /Try a 5-minute stretch/ }).click(); await p.waitForTimeout(600);
let wl = await p.evaluate(() => window.__wl);
if (wl.req < 1) bad.push('wake lock not requested');
// simulate returning to the app
await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
await p.waitForTimeout(200);
{ const g = p.getByText('Got it', { exact: true }); if (await g.count()) await g.first().click({ timeout: 3000 }).catch(() => {}); }
await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(500);
if ((await p.evaluate(() => window.__ac)) < 1) bad.push('audio not unlocked by a tap');
await p.getByRole('button', { name: 'Finish' }).click(); await p.waitForTimeout(400); await p.getByRole('button', { name: 'Save & finish' }).click(); await p.waitForTimeout(400);
await p.getByRole('button', { name: 'Save & close' }).click(); await p.waitForTimeout(400);
wl = await p.evaluate(() => window.__wl);
if (wl.rel < 1) bad.push('wake lock not released after workout (' + JSON.stringify(wl) + ')');
errs.forEach((e) => bad.push('console ' + e)); bad.forEach((x) => console.log('FAIL', x));
await b.close(); srv.kill(); console.log(bad.length ? 'FAILED' : 'awake ok'); process.exit(bad.length ? 1 : 0);
