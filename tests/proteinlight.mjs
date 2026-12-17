// Protein ideas sheet has an "Under 200 calories" filter that only shows light foods. Run: node tests/proteinlight.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '5302', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
const bad = []; const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { if (localStorage.getItem('unfold:v1')) return; localStorage.setItem('unfold:v1', JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [] }, settings: { onboarded: true } })); });
await p.goto('http://127.0.0.1:5302/'); await p.waitForTimeout(700);
await p.getByText('Nutrition', { exact: true }).last().click(); await p.waitForTimeout(400);
await p.getByText('Protein ideas', { exact: true }).first().click(); await p.waitForTimeout(500);
const chip = p.getByRole('button', { name: 'Under 200 calories' });
if (!(await chip.count())) bad.push('no Under 200 calories chip');
else {
  const h = (await chip.boundingBox()).height; if (h < 44) bad.push('chip too small ' + h);
  await chip.click(); await p.waitForTimeout(300);
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  const cals = await p.locator('.sheet .list-item .tiny').allInnerTexts();
  if (cals.length < 5) bad.push('too few light ideas ' + cals.length);
  for (const t of cals) { const n = Number((t.match(/(\d+)\skcal/) || [])[1]); if (!(n <= 200)) bad.push('over 200: ' + t); }
}
errs.forEach((e) => bad.push('console ' + e)); bad.forEach((x) => console.log('FAIL', x));
await b.close(); srv.kill(); console.log(bad.length ? 'FAILED' : 'proteinlight ok'); process.exit(bad.length ? 1 : 0);
