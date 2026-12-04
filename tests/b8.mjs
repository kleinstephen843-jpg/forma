// B8: speed. A year of data, Chromium with the CPU slowed 4x (about an older iPhone). Measures first load, tab switches,
// layout shift on Home, and the biggest lists. Prints the numbers (put them in the log). Run: node tests/b8.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 5481;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
const ymd = (d) => d.toISOString().slice(0, 10);
const diary = {}, water = {}, history = [], weights = [];
const now = Date.now();
let entries = 0;
for (let i = 0; i < 365; i++) {
  const d = new Date(now - i * 864e5), k = ymd(d);
  const item = (n) => ({ id: 'f' + i + n, name: 'Food ' + n, serving: '1 serving', qty: 1, base: { calories: 200, protein: 10, carbs: 20, fat: 5 }, calories: 200, protein: 10, carbs: 20, fat: 5, source: 'manual', createdAt: d.getTime() });
  diary[k] = { breakfast: [item(1), item(2)], lunch: [item(3), item(4)], dinner: [item(5), item(6)], snacks: [item(7)] };
  water[k] = 6; entries += 8;
  if (i % 2 === 0) {
    history.push({ id: 'h' + i, name: 'Workout', date: k, startedAt: d.getTime(), endedAt: d.getTime() + 1800000, durationSec: 1800, totalSets: 6, volume: 3000,
      exercises: [{ exId: 'squat', name: 'Squat', sets: [{ done: true, weight: 20 + (365 - i) / 20, reps: 8 }, { done: true, weight: 20, reps: 8 }] }], prs: [] });
    entries++;
  }
  if (i % 3 === 0) { weights.push({ date: k, kg: 70 - (365 - i) / 100 }); entries++; }
}
const data = { version: 1, profile: { name: 'Mom', sex: 'female', age: 61, heightCm: 160, weightKg: 70, units: 'imperial', experience: 'beginner', goal: 'health', activity: 'light', equipment: ['none'], workoutDays: [1, 3], diet: ['No preference'], createdAt: now - 365 * 864e5 },
  targets: { auto: true, calories: 2000, protein: 100, carbs: 225, fat: 67 }, diary, water, history, weights, recentFoods: [], myFoods: [], savedMeals: [], routines: [], schedule: { weekly: {}, dates: {} }, measurements: [], photos: [], settings: { onboarded: true, badgesSeen: ['first-workout', 'ten-workouts', 'first-pr', 'food-week', 'thirty-days'] } };
const SLOW = Number(process.env.SLOW || 4);
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ✓', m); };
try {
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const page = await ctx.newPage(); const errs = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', (e) => errs.push(e.message));
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
  await page.addInitScript((r) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('unfold:v1', r); sessionStorage.setItem('seeded', '1'); } window.__ls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput && !(e.sources || []).every((x) => x.node && x.node.className === 'boot')) { /* the boot placeholder being swapped out is not a jump */ window.__ls += e.value; (window.__lsd = window.__lsd || []).push([Math.round(e.startTime), +e.value.toFixed(3), (e.sources || []).map((x) => (x.node && (x.node.nodeName + '.' + (x.node.className || ''))) + ' ' + JSON.stringify(x.previousRect) + '->' + JSON.stringify(x.currentRect)).join(' | ')]); } }).observe({ type: 'layout-shift', buffered: true }); }, JSON.stringify(data));
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'commit' });
  await page.waitForSelector('.tabbar .on', { timeout: 20000 }); await page.waitForFunction(() => document.querySelector('main')?.innerText.length > 50);
  const first = Date.now() - t0; console.log('first load (4x slower CPU, no network cache):', first + 'ms');
  await page.waitForTimeout(1500);
  const shift = await page.evaluate(() => window.__ls); console.log('Home layout shift:', shift.toFixed(3)); if (process.env.DEBUG) console.log(JSON.stringify(await page.evaluate(() => window.__lsd), null, 1));
  ok(first < 2500, 'first load under 2.5 s');
  ok(shift < 0.1, 'layout shift under 0.1');
  // tab switch: time from the tap to the new tab being drawn (measured in the page so the test harness does not count)
  const labels = ['Nutrition', 'Workouts', 'Progress', 'Profile', 'Home'];
  const worst = []; for (let round = 0; round < 2; round++) for (const label of labels) {
    const ms = await page.evaluate((label) => new Promise((res) => {
      const btn = [...document.querySelectorAll('.tabbar button')].find((x) => x.textContent.includes(label));
      const main0 = document.querySelector('main'); const t = performance.now();
      new MutationObserver((_, o) => { if (document.querySelector('.tabbar button.on')?.textContent.includes(label)) { o.disconnect(); requestAnimationFrame(() => requestAnimationFrame(() => res(performance.now() - t))); } }).observe(document.body, { childList: true, subtree: true, attributes: true });
      btn.click();
    }), label);
    worst.push([label, Math.round(ms)]); await page.waitForTimeout(400);
  }
  console.log('tab switches (ms):', worst.map((w) => w.join(' ')).join(', '));
  ok(Math.max(...worst.map((w) => w[1])) < 150 * 2, 'every tab switch under 300 ms at 4x slower CPU (150 ms at normal speed)');
  // biggest DOM per tab, to see what could be long
  for (const label of labels) {
    await page.locator('.tabbar button', { hasText: label }).click(); await page.waitForTimeout(500);
    const n = await page.evaluate(() => ({ nodes: document.querySelectorAll('main *').length, rows: Math.max(0, ...[...document.querySelectorAll('main ul, main .list, main .card')].map((e) => e.children.length)) }));
    console.log(label, 'DOM nodes', n.nodes, 'largest list', n.rows);
    ok(n.nodes < 2500, label + ' under 2500 nodes');
  }
  // long list: the weight entries sheet draws 40 rows, then more on request
  await page.locator('.tabbar button', { hasText: 'Progress' }).click(); await page.waitForTimeout(400);
  await page.getByText('See all entries').click(); await page.waitForTimeout(500);
  const r1 = await page.locator('.sheet .list-item').count(); ok(r1 === 40, 'weight list draws 40 rows first (' + r1 + ')');
  await page.locator('#wt-more').click(); await page.waitForTimeout(300);
  const r2 = await page.locator('.sheet .list-item').count(); ok(r2 === 80, 'Show more adds 40 (' + r2 + ')');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  const mb = await page.locator('#wt-more').boundingBox(); ok(mb && mb.height >= 48, 'Show more button is 48 px tall');
  ok(errs.length === 0, 'zero console errors ' + errs.slice(0, 2));
  await browser.close();
} finally { server.kill(); }
console.log(bad ? bad + ' FAILED' : 'b8 ok'); process.exit(bad ? 1 : 0);
