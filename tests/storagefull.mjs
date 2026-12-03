// When browser storage is full, saving must fail gently: a friendly notice on every tab, no crash. Run: node tests/storagefull.mjs (SHOT=file)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '5199', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage(); const errs = [];
p.on('console', (m) => m.type() === 'error' && !/Save failed/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { if (localStorage.getItem('unfold:v1')) return; localStorage.setItem('unfold:v1', JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [] }, settings: { onboarded: true, firstMealHintHidden: true } })); });
await p.goto('http://127.0.0.1:5199/'); await p.waitForTimeout(800);
ok(await p.locator('#storage-full').count() === 0, 'no notice while storage is fine');
// Fill the quota with a big filler value (halving the chunk until nothing more fits).
await p.evaluate(() => { let chunk = 'x'.repeat(1 << 20), i = 0; for (; chunk.length > 8; ) { try { localStorage.setItem('filler' + i++, chunk); } catch { chunk = chunk.slice(0, chunk.length >> 1); } } });
await p.getByRole('button', { name: /Add water|water/i }).first().click().catch(() => {});
await p.evaluate(() => window.unfold.store.update((d) => { d.water = { ...d.water, '2000-01-01': 5, big: 'y'.repeat(2000) }; }));
await p.waitForTimeout(400);
ok(await p.locator('#storage-full').count() === 1, 'friendly notice shown on Home');
ok(/storage is full/.test(await p.locator('#storage-full').innerText()), 'notice wording');
for (const tab of ['Nutrition', 'Workouts', 'Progress', 'Profile']) { await p.getByText(tab, { exact: true }).last().click(); await p.waitForTimeout(300); ok(await p.locator('#storage-full').count() === 1, 'notice on ' + tab); ok(!(await p.getByText('needs a quick reload').count()), 'no crash on ' + tab); }
if (process.env.SHOT) { await p.getByText('Home', { exact: true }).last().click(); await p.waitForTimeout(300); await p.screenshot({ path: process.env.SHOT }); }
await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.startsWith('filler')) localStorage.removeItem(k); });
await p.evaluate(() => window.unfold.store.update((d) => { d.water = {}; }));
await p.waitForTimeout(300); ok(await p.locator('#storage-full').count() === 0, 'notice clears once space is freed');
errs.forEach((e) => { bad++; console.log('FAIL console', e); });
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'storagefull ok'); process.exit(bad ? 1 : 0);
