// About sheet lists what stays on the phone. Run: node tests/aboutkeeps.mjs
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
try {
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage(); page.setDefaultTimeout(10000);
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript(() => localStorage.setItem('unfold:v1', JSON.stringify({ profile: { name: 'Test', units: 'imperial', sex: 'f', age: 55, heightCm: 165, weightKg: 68, height: 65, weight: 150, goal: 'maintain', activity: 'light' }, history: [], routines: [], diary: {}, water: {}, weights: [], settings: { onboarded: true } })));
  await page.goto(`http://127.0.0.1:${PORT}/`);
  await page.waitForSelector('nav.tabbar');
  await page.locator('nav.tabbar').getByText('Profile').click();
  await page.getByText('About Kindstart').first().click();
  const t = await page.locator('#keeps-list').innerText();
  if (!/Kept on your phone/.test(t) || !/Never sold/.test(t)) { bad++; console.log('FAIL list text', t); }
  await page.waitForTimeout(700);
  await page.screenshot({ path: process.env.SHOT || '/tmp/about.png' });
  if (errs.length) { bad++; console.log('FAIL console', errs.join(' | ')); }
  await browser.close();
} catch (e) { bad++; console.log('FAIL', e.message); }
server.kill();
console.log(bad ? 'aboutkeeps FAILED' : 'aboutkeeps ok');
process.exit(bad ? 1 : 0);
