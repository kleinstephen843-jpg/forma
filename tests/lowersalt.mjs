// "Fresh, light snacks" sheet on Nutrition: opens, lists fruit/veg, adds one to the diary. Run: node tests/lowersalt.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '5199', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage(); const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { if (localStorage.getItem('unfold:v1')) return; localStorage.setItem('unfold:v1', JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [] }, settings: { onboarded: true } })); });
await p.goto('http://127.0.0.1:5199/'); await p.waitForTimeout(800);
await p.getByText('Nutrition', { exact: true }).last().click(); await p.waitForTimeout(400);
const bt = p.locator('#lower-salt-open'); ok((await bt.boundingBox()).height >= 48, 'tap target');
await bt.click(); await p.waitForTimeout(400);
ok(await p.getByText('Lower-salt picks').count() >= 1 && await p.getByText('Salmon, baked').count() === 1, 'sheet lists strawberries');
if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/lowsalt-sheet.png' });
await p.getByText('Salmon, baked').click(); await p.waitForTimeout(300);
await p.getByRole('button', { name: /^Add/ }).last().click(); await p.waitForTimeout(400);
ok(await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('unfold:v1')).diary).some((d) => JSON.stringify(d).includes('Salmon'))), 'added to diary');
{ const { lowerSaltIdeas, LOWER_SALT_NAMES } = await import('../js/protein.js'); const { FOODS } = await import('../js/data/foods.js');
  ok(lowerSaltIdeas(FOODS).length === LOWER_SALT_NAMES.length, 'every listed food exists');
  ok(!lowerSaltIdeas(FOODS).some((f) => /canned|deli|McDonald|soup|sauce|pizza|bacon|sausage|chips/i.test(f.name)), 'no processed foods'); }
ok(!/low sodium|lowers? blood pressure|heart|cure|treat/i.test(await p.locator('body').innerText()), 'no medical claims');
if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/lowsalt.png' });
errs.forEach((e) => { bad++; console.log('FAIL console', e); });
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'lowersalt ok'); process.exit(bad ? 1 : 0);
