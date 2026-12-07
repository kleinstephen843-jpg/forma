// A new service-worker version arriving mid-workout must not disturb the open workout; tapping the update toast restores it. Run: node tests/swupdate.mjs
import { createRequire } from 'node:module'; import { spawn, execSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'forma-sw-')); execSync(`cp -r "${ROOT}/." "${TMP}" && rm -rf "${TMP}/.git" "${TMP}/node_modules"`);
const srv = spawn('python3', ['-m', 'http.server', '5304', '--bind', '127.0.0.1'], { cwd: TMP, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const bad = []; const errs = [];
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' })); // never talk to the live worker from a test
const p = await ctx.newPage();
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { if (localStorage.getItem('unfold:v1')) return; localStorage.setItem('unfold:v1', JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [] }, settings: { onboarded: true, firstMealHintHidden: true } })); });
await p.goto('http://forma.localhost:5304/'); await p.waitForSelector('nav.tabbar');
await p.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 4000))]));
await p.reload(); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(500); // now under worker control
if (!(await p.evaluate(() => !!navigator.serviceWorker.controller))) bad.push('page not controlled by the worker');
await p.getByRole('button', { name: /Try a 5-minute stretch/ }).click(); await p.waitForTimeout(600);
{ const g = p.getByText('Got it', { exact: true }); if (await g.count()) await g.first().click({ timeout: 3000 }).catch(() => {}); }
await p.getByLabel('Set 1 reps').fill('9'); await p.getByLabel('Set 1 reps').blur();
await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(300);
const snap = () => p.evaluate(() => { const a = JSON.parse(localStorage.getItem('unfold:v1')).active; return a && JSON.stringify({ name: a.name, idx: a.idx, sets: a.exercises[a.idx].sets.map((s) => [s.reps, !!s.done]), startedAt: a.startedAt }); });
const before = await snap(); if (!before) bad.push('no active workout before update');
// ship "a new version": bump VERSION in the served copy and ask the browser to check
const swp = path.join(TMP, 'sw.js'); fs.writeFileSync(swp, fs.readFileSync(swp, 'utf8').replace(/forma-v\d+/, 'forma-v99999'));
await p.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
await p.waitForSelector('.update-toast', { timeout: 8000 }).catch(() => bad.push('update toast never appeared'));
await p.waitForTimeout(500);
if (!(await p.getByText('5-minute gentle stretch').count())) bad.push('workout screen disappeared on update');
if (!(await p.getByRole('button', { name: 'Mark set not done' }).count())) bad.push('done set lost on update');
if (await snap() !== before) bad.push('active workout changed on update');
if (await p.evaluate(() => performance.getEntriesByType('navigation').length && !window.__formaUpdateShown)) bad.push('toast flag missing');
const tb = await p.locator('.update-toast').boundingBox(); if (tb && tb.height < 48) bad.push('toast under 48px');
if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
await p.locator('.update-toast').click(); await p.waitForTimeout(1200);
if (await snap() !== before) bad.push('workout not restored after tapping refresh');
if (!(await p.getByText('5-minute gentle stretch').count())) bad.push('player not shown after refresh');
if (!(await p.getByRole('button', { name: 'Mark set not done' }).count())) bad.push('done set not shown after refresh');
const cv = await p.evaluate(() => caches.keys()); if (!cv.includes('forma-v99999') || cv.length !== 1) bad.push('old cache not cleaned: ' + cv);
await p.getByRole('button', { name: 'Finish' }).click(); await p.waitForTimeout(400); await p.getByRole('button', { name: 'Save & finish' }).click(); await p.waitForTimeout(500);
if (!(await p.getByText('Well done!').count())) bad.push('could not finish after update');
errs.forEach((e) => bad.push('console: ' + e));
await b.close(); srv.kill(); fs.rmSync(TMP, { recursive: true, force: true });
console.log(bad.length ? 'FAILED\n' + bad.join('\n') : 'swupdate ok'); process.exit(bad.length ? 1 : 0);
