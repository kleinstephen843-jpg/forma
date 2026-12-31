// Sunday "Plan your week" card: shows only on Sunday with open days, opens the planner highlighting them, can be dismissed. Run: node tests/sundayplan.mjs (SHOTS=dir)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const { sundayPlan } = await import('../js/sundayplan.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// pure
const st = { profile: { name: 'T' }, schedule: { weekly: {}, dates: {} }, routines: [], history: [], settings: {} };
const sun = new Date(2026, 11, 6, 10), mon = new Date(2026, 11, 7, 10);
ok(sundayPlan(st, mon) === null, 'not on Monday');
const r = sundayPlan(st, sun); ok(r && r.openDays.length === 7 && r.week[0] === '2026-12-07', 'seven open days: ' + JSON.stringify(r));
ok(sundayPlan({ ...st, settings: { sundayPlanDismissed: '2026-12-06' } }, sun) === null, 'dismissed hides');
ok(sundayPlan({ ...st, schedule: { weekly: {}, dates: Object.fromEntries(r.week.map((d) => [d, 'rest'])) } }, sun) === null, 'all rest days = nothing open');
const srv = spawn('python3', ['-m', 'http.server', '5197', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((x) => setTimeout(x, 800));
const b = await chromium.launch(); const errs = [];
async function open(when, settings = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await ctx.clock.setFixedTime(when);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, { version: 1, profile: { name: 'Test', sex: 'female', age: 57, heightCm: 163, weightKg: 68, units: 'imperial', goal: 'tone', activity: 'light', equipment: ['none'], workoutDays: [], diet: 'any', trouble: [], minutes: 30, createdAt: when.getTime() - 40 * 86400000 }, settings: { onboarded: true, firstMealHintHidden: true, firstWeekHidden: true, planCardHidden: true, ...settings } });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:5197/'); await p.waitForTimeout(700); return p;
}
let p = await open(sun);
ok(await p.locator('#sunday-plan').count() === 1, 'card on Sunday');
const t = await p.locator('#sunday-plan').innerText(); ok(/Plan your week/.test(t) && /7 days/.test(t) && !/miss|behind|should/i.test(t), 'text ' + t);
if (OUT) await p.locator('#sunday-plan').screenshot({ path: path.join(OUT, 'sunday-card.png') });
for (const bt of await p.locator('#sunday-plan button').all()) ok((await bt.boundingBox()).height >= 48, 'tap target');
await p.getByRole('button', { name: 'Open planner' }).click(); await p.waitForTimeout(600);
ok(await p.locator('.month-grid .c.open').count() === 7, 'seven highlighted days: ' + await p.locator('.month-grid .c.open').count());
ok(/Still open/.test(await p.locator('.legend').innerText()), 'legend');
if (OUT) await p.screenshot({ path: path.join(OUT, 'sunday-planner.png') });
p = await open(sun);
await p.getByRole('button', { name: 'Not today' }).click(); await p.waitForTimeout(300);
ok(await p.locator('#sunday-plan').count() === 0, 'hidden after Not today');
p = await open(mon); ok(await p.locator('#sunday-plan').count() === 0, 'absent on Monday');
// repeat last week
const rt = { id: 'r1', name: 'Easy strength', exercises: [] };
const stR = { ...st, routines: [rt], history: [
  { id: 'h1', routineId: 'r1', name: 'Easy strength', date: '2026-12-01', startedAt: new Date(2026, 11, 1, 9).getTime() },
  { id: 'h2', routineId: 'r1', name: 'Easy strength', date: '2026-12-04', startedAt: new Date(2026, 11, 4, 9).getTime() },
  { id: 'h3', routineId: 'gone', name: 'Old', date: '2026-12-02', startedAt: new Date(2026, 11, 2, 9).getTime() },
  { id: 'h4', routineId: 'r1', name: 'Easy strength', date: '2026-11-20', startedAt: new Date(2026, 10, 20, 9).getTime() }] };
const rr = sundayPlan(stR, sun).repeat; ok(rr.length === 2 && rr[0].date === '2026-12-08' && rr[1].date === '2026-12-11', 'repeat maps Tue/Fri: ' + JSON.stringify(rr));
ok(sundayPlan(st, sun).repeat.length === 0, 'no repeat without history');
const stBusy = { ...stR, schedule: { weekly: {}, dates: { '2026-12-08': 'r1' } } };
ok(sundayPlan(stBusy, sun).repeat.length === 1, 'busy day not overwritten');
{ const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); await ctx.clock.setFixedTime(sun);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, { version: 1, profile: { name: 'Test', sex: 'female', age: 57, heightCm: 163, weightKg: 68, units: 'imperial', goal: 'tone', activity: 'light', equipment: ['none'], workoutDays: [], diet: 'any', trouble: [], minutes: 30, createdAt: sun.getTime() - 40 * 86400000 }, routines: [rt], history: stR.history, settings: { onboarded: true, firstMealHintHidden: true, firstWeekHidden: true, planCardHidden: true } });
  const q = await ctx.newPage(); q.on('console', (m) => m.type() === 'error' && errs.push(m.text())); q.on('pageerror', (e) => errs.push('PE ' + e.message)); await q.goto('http://127.0.0.1:5197/'); await q.waitForTimeout(700);
  const rb = q.locator('#repeat-week'); ok(await rb.count() === 1, 'repeat button'); ok((await rb.boundingBox()).height >= 48, 'repeat tap target');
  ok(/Repeat last week.s plan \(2 workouts\)/.test(await rb.innerText()), 'repeat text');
  if (OUT) await q.locator('#sunday-plan').screenshot({ path: path.join(OUT, 'sunday-repeat.png') });
  await rb.click(); await q.waitForTimeout(400);
  const d = await q.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).schedule.dates);
  ok(d['2026-12-08'] === 'r1' && d['2026-12-11'] === 'r1', 'scheduled: ' + JSON.stringify(d));
  ok(await q.locator('#sunday-plan').count() === 0, 'card gone after repeat'); }
// Plan tab button: same action on a non-Sunday (Wednesday 2026-12-09), same open-days rule
{ const wed = new Date(2026, 11, 9, 10); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); await ctx.clock.setFixedTime(wed);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, { ...stR, version: 1, settings: { onboarded: true, firstMealHintHidden: true, firstWeekHidden: true, planCardHidden: true } });
  const q = await ctx.newPage(); q.on('console', (m) => m.type() === 'error' && errs.push(m.text())); await q.goto('http://127.0.0.1:5197/'); await q.waitForTimeout(700);
  await q.evaluate(() => window.unfold.nav.go('workouts', { tab: 'plan' })); await q.waitForTimeout(500);
  const rb = q.locator('#repeat-week-plan'); ok(await rb.count() === 1, 'plan-tab repeat button'); ok((await rb.boundingBox()).height >= 48, 'plan-tab tap target');
  if (OUT) await q.screenshot({ path: path.join(OUT, 'plan-repeat.png') });
  await rb.click(); await q.waitForTimeout(400);
  const d = await q.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).schedule.dates);
  ok(Object.values(d).filter((v) => v === 'r1').length >= 1, 'plan-tab repeat scheduled: ' + JSON.stringify(d));
  ok(await q.locator('#repeat-week-plan').count() === 0, 'plan-tab button gone after repeat'); }
errs.forEach((e) => { bad++; console.log('FAIL console', e); });
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'sundayplan ok'); process.exit(bad ? 1 : 0);
