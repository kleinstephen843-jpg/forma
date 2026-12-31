// Features wrap-up: seeded 6-week profile; Home shows at most 5 cards above "This week"; every tab renders with no console errors. Run: node tests/wrapup.mjs (SHOTS=dir)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', '5317', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const errs = [];
const now = new Date(2026, 11, 3, 10);
const ds = (n) => { const x = new Date(now.getTime() - n * 86400000); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const history = Array.from({ length: 14 }, (_, i) => ({ id: 'h' + i, routineId: 'r1', name: 'Test Day', date: ds(i * 3 + 1), startedAt: now.getTime() - (i * 3 + 1) * 86400000, durationMin: 25, sets: 3, exercises: [{ exId: 'glute-bridge', sets: [{ reps: 10, kg: 0, done: true }] }] }));
const seed = { version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'female', age: 58, heightCm: 165, weightKg: 72, goal: 'maintain', activity: 'light', createdAt: now.getTime() - 42 * 86400000, equipment: [], experience: 'beginner', trouble: ['knees'], workoutDays: [1, 3, 5], goalKg: 68 },
  settings: { onboarded: true, firstMealHintHidden: true, starterHintHidden: true, renameSeen: true, nameSeen: 'Kindstart', recapSeen: '2026-11', thenNowSeen: '2026-12', firstWeekHidden: true, painTipSeen: true },
  routines: [{ id: 'r1', name: 'Test Day', exercises: [{ uid: 'u1', exId: 'glute-bridge', sets: 2, reps: 10, rest: 30 }] }],
  weights: [42, 35, 28, 21, 14, 7, 0].map((n, i) => ({ date: ds(n), kg: 74 - i * 0.4 })), history,
  activities: [{ id: 'a1', date: ds(2), type: 'walk', minutes: 30 }] };
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
await ctx.clock.setFixedTime(now);
await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://127.0.0.1:5317/'); await p.waitForTimeout(900);
const above = await p.evaluate(() => {
  const h = [...document.querySelectorAll('h2')].find((e) => e.textContent.trim() === 'This week');
  if (!h) return -1;
  const top = h.getBoundingClientRect().top + scrollY;
  return [...document.querySelectorAll('.card, button.card')].filter((e) => !e.parentElement.closest('.card') && e.getBoundingClientRect().top + scrollY < top).length;
});
ok(above >= 0, 'This week heading missing'); ok(above <= 5, 'Home has ' + above + ' cards above This week (max 5)');
if (OUT) await p.screenshot({ path: path.join(OUT, 'home.png'), fullPage: true });
for (const t of ['Nutrition', 'Workouts', 'Progress', 'Profile']) {
  await p.getByRole('button', { name: new RegExp(t) }).last().click(); await p.waitForTimeout(500);
  ok(await p.locator('h1, h2').count() > 0, t + ' tab empty');
  const wide = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); ok(!wide, t + ' scrolls sideways');
  if (OUT) await p.screenshot({ path: path.join(OUT, t.toLowerCase() + '.png'), fullPage: true });
}
ok(!errs.length, 'console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'wrapup ok (' + above + ' cards above This week)'); process.exit(bad ? 1 : 0);
