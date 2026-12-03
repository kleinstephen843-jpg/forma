// Log other activity: pure helpers + real UI (390x844): log from Home rest day card and Plan tab, edit, delete, counts everywhere. Run: node tests/activity.mjs (SHOTS=dir)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const { cleanActivity, activityTotals } = await import('../js/activities.js');
const { showedUpDates, weeklyRecap, activeWeeksStreak } = await import('../js/calc.js');
const { weekSummary } = await import('../js/weekcard.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
ok(cleanActivity({ date: '2026-12-03', type: 'walk', minutes: '0' }) === null, 'zero minutes rejected');
ok(cleanActivity({ date: '2026-12-03', type: 'walk', minutes: '-5' }) === null, 'negative rejected');
ok(cleanActivity({ date: '2026-12-03', type: 'walk', minutes: 'abc' }) === null, 'text rejected');
ok(cleanActivity({ date: 'bad', type: 'walk', minutes: 20 }) === null, 'bad date rejected');
ok(cleanActivity({ date: '2026-12-03', type: 'walk', minutes: 99999 }).minutes === 600, 'capped at 600');
ok(cleanActivity({ date: '2026-12-03', type: 'zzz', minutes: '20,4' }).type === 'other', 'unknown type -> other');
ok(cleanActivity({ date: '2026-12-03', type: 'swim', minutes: 20, felt: 'bad' }).felt === undefined, 'unknown felt dropped');
// counts
const now = new Date(2026, 11, 9, 10); // Wed
const st = { profile: { name: 'T', sex: 'female', age: 57, heightCm: 163, weightKg: 68, units: 'imperial', goal: 'tone', activity: 'light' }, weights: [], history: [], diary: {}, water: {}, schedule: { weekly: {}, dates: {} }, routines: [], settings: {}, activities: [{ id: 'a1', date: '2026-12-02', type: 'walk', minutes: 30, startedAt: 1 }, { id: 'a2', date: '2026-12-03', type: 'swim', minutes: 20, startedAt: 2 }] };
ok(showedUpDates(st).has('2026-12-02'), 'activity counts as showing up');
ok(activeWeeksStreak(st, now) >= 1, 'activity week counts for streak');
const rc = weeklyRecap(st, now); ok(rc && rc.activities === 2 && rc.activityMinutes === 50, 'recap has activities ' + JSON.stringify(rc));
const ws = weekSummary({ ...st, activities: [{ id: 'a3', date: '2026-12-09', type: 'walk', minutes: 25 }] }, now); ok(ws.activities === 1 && ws.minutes === 25, 'my week card counts it');
ok(activityTotals(st, '2026-12-01', '2026-12-07').minutes === 50, 'totals');
const srv = spawn('python3', ['-m', 'http.server', '5189', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((x) => setTimeout(x, 800));
const b = await chromium.launch(); const errs = [];
async function open(extra = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); await ctx.clock.setFixedTime(now);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, { version: 1, profile: { name: 'Test', sex: 'female', age: 57, heightCm: 163, weightKg: 68, units: 'imperial', goal: 'tone', activity: 'light', equipment: ['none'], workoutDays: [], diet: 'any', trouble: [], minutes: 30, createdAt: now.getTime() - 40 * 86400000 }, settings: { firstMealHintHidden: true, planCardHidden: true }, ...extra });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:5189/'); await p.waitForTimeout(700); return p;
}
const dates = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).activities || []);
let p = await open();
const hb = p.locator('#log-activity-home'); ok(await hb.count() === 1, 'home rest-day button'); ok((await hb.boundingBox()).height >= 48, 'home tap target');
await hb.click(); await p.waitForTimeout(400);
if (OUT) await p.screenshot({ path: path.join(OUT, 'activity-sheet.png') });
await p.locator('#act-min').fill('0'); await p.locator('#act-save').click(); await p.waitForTimeout(300);
ok((await dates(p)).length === 0, 'zero minutes not saved');
await p.getByRole('button', { name: /Swim/ }).click(); await p.locator('#act-min').fill('35'); await p.getByRole('button', { name: 'Just right' }).click(); await p.locator('#act-save').click(); await p.waitForTimeout(400);
let a = await dates(p); ok(a.length === 1 && a[0].type === 'swim' && a[0].minutes === 35 && a[0].felt === 'good' && a[0].date === '2026-12-09', 'saved ' + JSON.stringify(a));
ok(await p.getByText('Recent').count() === 1, 'recent list shows');
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
// Plan tab: shows in history and selected day; edit; delete
await p.evaluate(() => window.unfold.nav.go('workouts', { tab: 'plan' })); await p.waitForTimeout(500);
ok(await p.locator('#log-activity-plan').count() === 1, 'plan tab button');
ok(await p.locator('.act-row').count() >= 1, 'activity row in plan/history');
if (OUT) await p.screenshot({ path: path.join(OUT, 'activity-plan.png'), fullPage: false });
await p.locator('.act-row').first().click(); await p.waitForTimeout(400);
await p.locator('#act-min').fill('50'); await p.locator('#act-save').click(); await p.waitForTimeout(400);
a = await dates(p); ok(a.length === 1 && a[0].minutes === 50, 'edited ' + JSON.stringify(a));
await p.locator('.act-row').first().click(); await p.waitForTimeout(400);
await p.locator('#act-del').click(); await p.locator('#act-del-yes').click(); await p.waitForTimeout(400);
ok((await dates(p)).length === 0 && await p.locator('.act-row').count() === 0, 'deleted');
// logging from the Plan tab
await p.locator('#log-activity-plan').click(); await p.waitForTimeout(300); await p.locator('#act-save').click(); await p.waitForTimeout(400);
ok((await dates(p)).length === 1, 'plan tab logging works (default walk, 20 min)');
errs.forEach((e) => { bad++; console.log('FAIL console', e); });
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'activity ok'); process.exit(bad ? 1 : 0);
