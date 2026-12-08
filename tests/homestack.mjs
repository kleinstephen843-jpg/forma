// Home never stacks helper cards: at 160% text on a brand-new Sunday profile, at most one helper card shows and the nutrition card starts above the fold. Run: node tests/homestack.mjs (SHOTS=dir)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', '5198', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const b = await chromium.launch(); const errs = [];
const sun = new Date(2026, 11, 6, 10);
async function open(settings, extra = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await ctx.clock.setFixedTime(sun);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } },
    { version: 1, profile: { name: 'Test', sex: 'female', age: 57, heightCm: 163, weightKg: 68, units: 'imperial', goal: 'tone', activity: 'light', equipment: ['none'], workoutDays: [], diet: 'any', trouble: [], minutes: 30, createdAt: sun.getTime() }, settings: { renameSeen: true, nameSeen: 'Kindstart', ...settings }, ...extra });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:5198/'); await p.waitForTimeout(700);
  await p.evaluate(() => document.documentElement.style.setProperty('font-size', '25.6px', 'important')); await p.waitForTimeout(300); return p;
}
const helpers = (p) => p.evaluate(() => [...document.querySelectorAll('.card.tint[role="status"]')].length);
const nutTop = (p) => p.evaluate(() => [...document.querySelectorAll('button.card')].find((e) => /Today.s nutrition/.test(e.innerText)).getBoundingClientRect().top);
// brand new, everything wanted
let p = await open({ starterDefaults: true });
ok(await helpers(p) === 1, 'one helper on a brand-new Sunday profile, got ' + await helpers(p));
ok(await nutTop(p) < 844, 'nutrition card above the fold: ' + await nutTop(p));
if (OUT) await p.screenshot({ path: path.join(OUT, 'home160-new.png') });
// first meal hidden: next helper takes over, still one
p = await open({ starterDefaults: true, starterHintHidden: true, renameSeen: true, nameSeen: 'Kindstart', firstMealHintHidden: true });
ok(await helpers(p) === 1, 'one helper after dismissing: ' + await helpers(p));
ok(await nutTop(p) < 844, 'nutrition above the fold (2): ' + await nutTop(p));
// everything dismissed except sunday + plan
p = await open({ starterHintHidden: true, renameSeen: true, nameSeen: 'Kindstart', firstMealHintHidden: true, firstWeekHidden: true });
ok(await helpers(p) === 1 && await p.locator('#sunday-plan').count() === 1, 'sunday card wins over get-plan');
if (OUT) await p.screenshot({ path: path.join(OUT, 'home160-sunday.png') });
ok(!errs.length, 'console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'homestack ok'); process.exit(bad ? 1 : 0);
