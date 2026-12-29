// E3.3 measurements. Run: node tests/e3_3.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { MEASURES, measureKeys, shownKeys, series, changeSince } = await import(ROOT + '/js/measures.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
ok(measureKeys('lift').slice(0, 3).join() === 'chest,armL,armR', 'lift: chest and arms first');
ok(measureKeys('gentle')[0] === 'waist' && measureKeys('gentle').includes('calf') && measureKeys('gentle').includes('shoulders'), 'default order');
ok(!Object.values(MEASURES).some((l) => /bust|female|women/i.test(l)), 'neutral labels');
const old = [{ id: 'a', date: '2026-01-01', waist: 80, hips: 95, chest: 90, arm: 30, thigh: 55 }, { id: 'b', date: '2026-02-01', waist: 78, armL: 31, calf: 36 }];
ok(shownKeys(old, 'gentle').includes('arm') && shownKeys(old, 'gentle').includes('calf') && !shownKeys(old, 'gentle').includes('shoulders'), 'old data still shows, empty keys hidden');
ok(changeSince(old, 'waist') === -2 && changeSince(old, 'hips') === null && changeSince(old, 'calf') === null, 'change since start');
ok(series(old, 'waist').length === 2 && series(null, 'waist').length === 0, 'series');
const require = createRequire(import.meta.url);
const pw = require('playwright'); const eng = process.env.ENGINE === 'webkit' ? pw.webkit : pw.chromium;
const srv = spawn('python3', ['-m', 'http.server', '5233', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await eng.launch();
async function run(track, label) {
  const state = { version: 1, profile: { name: 'T', sex: 'male', age: 30, heightCm: 178, weightKg: 80, units: 'metric', goal: 'muscle', activity: 'light', equipment: ['none'], workoutDays: [], diet: 'any', trouble: [], minutes: 30, track, createdAt: Date.now() - 99 * 864e5 },
    measurements: old, settings: { firstMealHintHidden: true, planCardHidden: true, firstWeekHidden: true } };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, state);
  const errs = []; const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:5233/'); await p.waitForTimeout(700);
  await p.getByRole('button', { name: /Progress/ }).first().click(); await p.waitForTimeout(600);
  const card = p.locator('[data-testid=measures]'); await card.scrollIntoViewIfNeeded();
  const rows = await card.locator('[data-m]').evaluateAll((n) => n.map((x) => x.dataset.m));
  ok(track === 'lift' ? rows[0] === 'chest' : rows[0] === 'waist', label + ' order ' + rows);
  ok(!/bust/i.test(await card.innerText()), label + ' no bust');
  await card.locator('[data-m=waist]').click(); await p.waitForTimeout(200);
  ok(await card.locator('svg').count() >= 1, label + ' chart for waist');
  ok(/-2/.test(await card.locator('[data-m=waist]').innerText()), label + ' change shown');
  await p.locator('.section-title:has(h2:text-is("Measurements")) button').click(); await p.waitForTimeout(300);
  const sheet = p.locator('[role=dialog], .sheet').last();
  for (const l of ['Shoulders', 'Left arm', 'Right arm', 'Calf', 'Chest']) ok(await p.getByLabel(l, { exact: true }).count() >= 1, label + ' field ' + l);
  await p.getByLabel('Shoulders', { exact: true }).fill('110'); await p.getByRole('button', { name: 'Save' }).click(); await p.waitForTimeout(300);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
  ok(st.measurements.length === 3 && st.measurements[2].shoulders === 110 && st.measurements[0].arm === 30, label + ' saved, old kept');
  ok(errs.length === 0, label + ' no errors ' + errs.join());
  await ctx.close();
}
await run('gentle', 'gentle'); await run('lift', 'lift');
await b.close(); srv.kill();
console.log(bad ? 'e3_3 FAILED' : 'e3_3 ok'); process.exit(bad ? 1 : 0);
