// Shared QA helpers: a realistic seeded profile (55-year-old beginner, 6 weeks of mixed use) and an iPhone-like browser context.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const IOS_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
export const NOW = new Date(2026, 11, 3, 10); // Thu 3 Dec 2026
export const ymd = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
export const ds = (n, now = NOW) => ymd(new Date(now.getTime() - n * 86400000));
export async function serve(port) { const s = spawn(require('./py.cjs').pythonCmd(), ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 800)); return s; }
const baseProfile = (now) => ({ name: 'Mom', units: 'imperial', sex: 'female', age: 55, heightCm: 165, weightKg: 72, goal: 'maintain', activity: 'light', createdAt: now.getTime() - 42 * 86400000, equipment: ['none'], experience: 'beginner', trouble: ['knees'], workoutDays: [1, 3, 5], minutes: 30, diet: ['No preference'] });
export function emptySeed(now = NOW) { return { version: 1, profile: baseProfile(now), settings: { onboarded: true, firstMealHintHidden: true, starterHintHidden: true, firstWeekHidden: true, painTipSeen: true, renameSeen: true, nameSeen: 'Kindstart' } }; }
export function richSeed(now = NOW) {
  const s = emptySeed(now); const d = (n) => ds(n, now);
  s.routines = [{ id: 'r1', name: 'Easy strength', exercises: [{ uid: 'u1', exId: 'glute-bridge', sets: 2, reps: 10, rest: 30 }, { uid: 'u2', exId: 'plank', sets: 2, reps: 20, rest: 30 }, { uid: 'u3', exId: 'sit-to-stand', sets: 2, reps: 10, rest: 30 }] }];
  s.schedule = { weekly: { 1: 'r1', 3: 'r1', 5: 'r1' }, dates: {} };
  s.history = [1, 4, 6, 8, 11, 13, 15, 18, 22, 25, 29, 32, 36, 39].map((n, i) => { const t = now.getTime() - n * 86400000; const w = i % 3 ? 0 : 2; return { id: 'h' + i, routineId: 'r1', name: 'Easy strength', date: d(n), startedAt: t, endedAt: t + 1500000, durationSec: 1500, totalSets: 3, volume: 20 * 1 + 10 * w, exercises: [{ exId: 'glute-bridge', sets: [{ weight: 0, reps: 10, done: true }, { weight: 0, reps: 10, done: true }] }, { exId: 'sit-to-stand', sets: [{ weight: w, reps: 10, done: true }] }], prs: [] }; });
  s.weights = [42, 35, 28, 21, 14, 7, 0].map((n, i) => ({ date: d(n), kg: 74 - i * 0.4 }));
  s.activities = [{ id: 'a1', date: d(2), type: 'walk', minutes: 30, startedAt: now.getTime() - 2 * 86400000 }];
  s.diary = {}; for (const n of [0, 1, 2, 3, 5]) s.diary[d(n)] = { breakfast: [{ id: 'f' + n + 'a', name: 'Oatmeal', serving: '1 cup', qty: 1, calories: 160, protein: 6, carbs: 28, fat: 3 }], lunch: [{ id: 'f' + n + 'b', name: 'Chicken salad', serving: '1 bowl', qty: 1, calories: 380, protein: 32, carbs: 12, fat: 20 }], dinner: [], snacks: [] };
  s.water = { [d(0)]: 3, [d(1)]: 6 };
  return s;
}
export async function openApp(b, port, seed, { now = NOW, errs = [], width = 390, height = 844, dark = false, scale = 2, path = '/', reduce = false } = {}) {
  const ctx = await b.newContext({ viewport: { width, height }, userAgent: IOS_UA, hasTouch: true, isMobile: true, deviceScaleFactor: scale, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light', ...(reduce ? { reducedMotion: 'reduce' } : {}) });
  await ctx.clock.setFixedTime(now);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  // WebKit run: the sandbox answers the premium server with a page that has no CORS header, which WebKit logs as an error. Real server has CORS; answer it cleanly here.
  if (process.env.FORMA_BROWSER === 'webkit') await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${port}${path}`); await p.waitForTimeout(800); return p;
}
export const data = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
