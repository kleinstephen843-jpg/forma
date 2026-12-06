// Offline smoke: load once with the service worker, go offline, reload, visit all 5 tabs.
// Fails on any console/page error or an empty screen. Run: node tests/offline.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 5196;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
try {
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' })); // never talk to the live worker from a test
  const page = await ctx.newPage(); page.setDefaultTimeout(10000);
  const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('unfold:v1', JSON.stringify({ profile: { name: 'Test', units: 'imperial', sex: 'f', age: 55, heightCm: 165, weightKg: 68, height: 65, weight: 150, goal: 'maintain', activity: 'light' }, history: [], routines: [], diary: {}, water: {}, weights: [], settings: { onboarded: true } }));
  });
  const url = `http://forma.localhost:${PORT}/`; // *.localhost is a secure context, so the worker registers (index.html skips exact localhost)
  await page.goto(url);
  await page.waitForSelector('nav.tabbar');
  await page.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 4000))]));
  await page.reload(); // now controlled by the worker
  await page.waitForSelector('nav.tabbar');
  await page.waitForTimeout(1500); // let precache finish
  const ctl = await page.evaluate(async () => { const keys = await caches.keys(); const n = keys.length ? (await (await caches.open(keys[0])).keys()).length : 0; return { ctl: !!navigator.serviceWorker.controller, keys, n }; });
  if (!ctl.ctl || !ctl.n) fail('service worker not ready: ' + JSON.stringify(ctl));
  await ctx.setOffline(true);
  await page.reload().catch((e) => fail('offline reload: ' + e.message.split('\n')[0]));
  await page.waitForSelector('nav.tabbar', { timeout: 8000 }).catch(() => fail('app did not load offline'));
  for (let i = 0; i < 5; i++) {
    await (await page.$$('nav.tabbar .tab'))[i]?.click();
    await page.waitForTimeout(250);
    if (!(await page.evaluate(() => document.querySelector('main')?.innerText.trim().length > 20))) fail('offline tab ' + i + ' empty');
  }
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).profile?.name);
  if (stored !== 'Test') fail('data changed offline');
  if (errs.length) fail('console errors: ' + errs.slice(0, 3).join(' | '));
  await browser.close();
} finally { server.kill(); }
console.log(bad ? 'offline test FAILED' : 'offline test passed');
process.exit(bad ? 1 : 0);
