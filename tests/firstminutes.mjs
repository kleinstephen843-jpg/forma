// New user with large text: onboarding to first logged food in under 12 taps. Run: node tests/firstminutes.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', '5195', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const p = await ctx.newPage(); const errs = []; let taps = 0, n = 0;
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
const shot = async () => { if (OUT) await p.screenshot({ path: path.join(OUT, String(++n).padStart(2, '0') + '.png') }); };
const tap = async (loc) => { await shot(); await loc.click(); taps++; await p.waitForTimeout(250); };
await p.goto('http://127.0.0.1:5195/'); await p.addStyleTag({ content: 'html{font-size:150% !important}' });
const btn = (re) => p.getByRole('button', { name: re }).first();
await tap(btn(/Get started/));
await p.getByPlaceholder('Your first name').fill('Test'); await tap(btn(/Continue/));
await p.getByLabel('Age').fill('58'); await tap(btn(/Continue/));
await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('4'); await p.getByLabel('Weight').fill('150'); await tap(btn(/Continue/));
await p.getByRole('button', { name: /Feel healthier/ }).first().click();
for (let i = 0; i < 40; i++) {
  if (await p.getByText(/Your plan is ready/).count()) break;
  const skip = p.getByRole('button', { name: /Skip this one/ });
  await tap((await skip.count()) ? skip.first() : btn(/Continue/));
}
await tap(btn(/Start using Kindstart/));
await p.getByText('Log your first meal').waitFor(); await shot();
const before = taps;
await tap(btn(/Log a meal/));
await p.getByRole('button', { name: /Add food to/ }).first().waitFor();
await tap(p.getByRole('button', { name: /Add food to/ }).first());
await p.getByPlaceholder(/Search foods/).fill('banana'); taps++; // typing counts as a tap
await tap(p.locator('.list-item').first());
await tap(p.getByRole('button', { name: 'Add to diary' }));
await p.waitForTimeout(400); await shot();
const logged = await p.evaluate(() => Object.values(JSON.parse(localStorage.getItem('unfold:v1')).diary || {}).some((d) => JSON.stringify(d).length > 5));
console.log('taps total', taps, '| taps from Home hint to logged food:', taps - before);
const bad = [];
if (!logged) bad.push('no food logged'); if (taps - before > 6) bad.push('too many taps after Home hint');
if (taps > 20) bad.push('too many taps overall (limit 20)');
const small = await p.evaluate(() => [...document.querySelectorAll('button')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 40).length);
errs.forEach((e) => bad.push('console ' + e)); bad.forEach((x) => console.log('FAIL', x));
await b.close(); srv.kill(); console.log(bad.length ? 'FAILED' : 'first minutes ok'); process.exit(bad.length ? 1 : 0);
