// Corrupts stored data in several ways; the app must still load with zero console errors
// and must not rewrite a saved 'unfold:v1' until the user does something.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 5197;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
let bad = 0;
const cases = {
  'bad json': '{not json',
  'array root': '[1,2,3]',
  'null': 'null',
  'wrong types': JSON.stringify({ profile: 'x', diary: 'x', history: 5, weights: {}, photos: 'a', settings: 7, measurements: null, schedule: 3 }),
  'nulls inside': JSON.stringify({ profile: null, diary: { '2026-01-01': null }, history: [null, 1], weights: [null], settings: null }),
};
try {
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch();
  for (const [name, raw] of Object.entries(cases)) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    const errs = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', (e) => errs.push(e.message));
    await page.addInitScript((r) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('unfold:v1', r); sessionStorage.setItem('seeded', '1'); } }, raw);
    await page.goto(`http://127.0.0.1:${PORT}/`);
    await page.waitForTimeout(1200);
    const bodyLen = (await page.evaluate(() => document.body.innerText)).length;
    const after = await page.evaluate(() => localStorage.getItem('unfold:v1'));
    if (errs.length) { bad++; console.log('FAIL', name, 'errors:', errs.slice(0, 2)); }
    if (bodyLen < 20) { bad++; console.log('FAIL', name, 'blank screen'); }
    if (after !== raw) { bad++; console.log('FAIL', name, 'stored data rewritten on load'); }
    await ctx.close();
  }
  await browser.close();
} finally { server.kill(); }
console.log(bad ? 'FAILED' : 'corrupt ok'); process.exit(bad ? 1 : 0);
