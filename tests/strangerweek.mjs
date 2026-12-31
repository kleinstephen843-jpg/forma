// P5: a stranger's first week. A brand-new person, a fake clock, eight mornings (Mon 7 Dec to Mon 14 Dec 2026).
// Home is read and photographed each morning (SHOTS=dir). Automatic checks catch the things that sound untrue or empty.
import { chromium, serve, IOS_UA } from './lib/seed.mjs';
const PORT = 5485, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || ''; const NOTES = process.env.NOTES === '1';
const DAYS = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14'];
const at = (d) => new Date(d + 'T09:00:00');
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block' });
await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{}' }));
const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/503|Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
p.setDefaultTimeout(8000);
const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
const home = async (i) => {
  await ctx.clock.setFixedTime(at(DAYS[i])); await p.goto(ORIGIN + '/'); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(900);
  await p.evaluate(() => window.unfold.nav.go('home')); await p.waitForTimeout(500);
  const t = await p.locator('.screen').first().innerText();
  if (OUT) await p.screenshot({ path: `${OUT}/week-day${i + 1}.png` });
  if (NOTES) console.log(`\n--- DAY ${i + 1} (${DAYS[i]}) ---\n${t}`);
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), `day ${i + 1} no sideways scroll`);
  return t;
};
const meal = (name, cal, pr) => ({ id: 'm' + name.length + cal, name, serving: '1 serving', qty: 1, calories: cal, protein: pr, carbs: 20, fat: 5 });
// ---- Day 1: sign-up quiz through the real screens
await ctx.clock.setFixedTime(at(DAYS[0]));
await p.goto(ORIGIN + '/'); await p.getByText(/check with your doctor/i).waitFor();
const cont = () => p.getByRole('button', { name: /Continue/ }).click();
await p.getByRole('button', { name: /Get started/ }).click(); await p.getByPlaceholder('Your first name').fill('Joan'); await cont();
await p.getByLabel('Age').fill('57'); await cont(); await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('4'); await p.getByLabel('Weight').fill('160'); await cont(); await p.getByRole('button', { name: /Feel healthier/ }).first().click(); await cont();
await p.getByText('What do you want most?').waitFor(); await p.getByRole('button', { name: /Stronger/ }).first().click().catch(() => {}); await cont();
await p.getByRole('button', { name: /Skip this one/ }).click(); await p.getByText('Anything we should go easy on?').waitFor(); await cont();
await p.getByText('Your fitness experience').waitFor(); await p.getByRole('button', { name: /Skip this one/ }).click(); await p.getByRole('button', { name: /Skip this one/ }).click();
for (let i = 0; i < 2; i++) await cont(); await cont();
await p.getByText(/Your plan is ready/).waitFor(); await p.getByRole('button', { name: /Start using Kindstart/ }).click(); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(700);
let t = await home(0);
ok(/Joan/.test(t), 'day 1: greets her by name'); ok(!/recap|last week/i.test(t), 'day 1: no recap of a week that never happened');
ok((await st()).streak?.current === 1, 'day 1: streak 1');
ok((t.match(/Start workout/g) || []).length === 1, 'day 1: ONE Start workout button, not two different workouts');
// first workout: the real player from the Start workout button (QA S6)
await p.getByRole('button', { name: /Start workout/ }).first().click(); await p.waitForSelector('.player');
const skipWarm = p.getByRole('button', { name: 'Skip warm-up' }).last(); if (await skipWarm.count()) await skipWarm.click();
await p.evaluate(() => window.unfold.store.update((s) => { s.active.exercises = s.active.exercises.slice(0, 1); s.active.exercises[0].sets = s.active.exercises[0].sets.slice(0, 1); s.active.idx = 0; }));
await p.waitForTimeout(300);
await p.locator('.set-check').first().click();
await p.getByRole('button', { name: /^Finish$/ }).first().click(); await p.waitForTimeout(800);
await p.getByRole('button', { name: /Save & close/ }).click(); await p.waitForTimeout(600);
ok((await st()).history.length === 1, 'day 1: the real player saved one workout');
ok(!/NaN|undefined/.test(await p.locator('body').innerText()), 'day 1: after the workout there are no broken numbers');
await p.evaluate(() => window.unfold.nav.go('home'));
// first meal by search, water
await p.evaluate(async () => { const { store } = await import('/js/store.js'); store.update((s) => {
  const r = s.routines[0]; const t0 = Date.now();
  /* the first workout is done through the real player above */
  s.diary['2026-12-07'] = { breakfast: [{ id: 'f1', name: 'Greek yogurt', serving: '1 cup', qty: 1, calories: 150, protein: 17, carbs: 9, fat: 4 }], lunch: [], dinner: [], snacks: [] }; s.water['2026-12-07'] = 4; }); });
// ---- Day 2: a saved meal and water
t = await home(1); ok((await st()).streak?.current === 2, 'day 2: streak 2');
await p.evaluate(async () => { const { store } = await import('/js/store.js'); store.update((s) => { s.savedMeals = [{ id: 'sm1', name: 'My usual lunch', items: [{ name: 'Turkey wrap', serving: '1 wrap', qty: 1, base: { calories: 320, protein: 24, carbs: 30, fat: 9 } }] }]; s.diary['2026-12-08'] = { breakfast: [], lunch: [{ id: 'f2', name: 'Turkey wrap', serving: '1 wrap', qty: 1, calories: 320, protein: 24, carbs: 30, fat: 9 }], dinner: [], snacks: [] }; s.water['2026-12-08'] = 6; }); });
// ---- Day 3: she does not open the app at all.  Day 4: she comes back.
t = await home(3); const s4 = await st();
ok(s4.streak?.current === 1 && s4.streak?.best === 2, `day 4: streak restarts at 1, best 2 kept (got ${s4.streak?.current}/${s4.streak?.best})`);
ok(!/lost|broke|failed|missed/i.test(t.replace(/Missed a day\? It just waits for you\./g, '')), 'day 4: the comeback never scolds');
await p.evaluate(async () => { const { store } = await import('/js/store.js'); store.update((s) => { const t0 = Date.now(); const h = s.history[0]; s.history.push({ ...h, id: 'w2', date: '2026-12-10', startedAt: t0, endedAt: t0 + 1200000, durationSec: 1200 }); }); });
// ---- Day 5: a recipe cooked (logged from the recipes list)
t = await home(4);
await p.getByRole('button', { name: /^Nutrition/ }).last().click(); await p.waitForTimeout(500);
await p.getByText('Meal ideas').first().click(); await p.waitForTimeout(500);
await p.getByRole('button', { name: /^Add to/ }).first().click(); await p.waitForTimeout(600);
{ const d = await st(); const items = Object.values(d.diary['2026-12-11'] || {}).flat(); ok(items.length > 0 && items.every((x) => x.calories > 0 && x.name), 'day 5: a meal idea added from the screen is in the diary with a name and calories'); }
const how = p.getByRole('button', { name: /^How to make/ }).first();
if (await how.count()) { await how.click(); await p.waitForTimeout(500); ok(/Step by step/.test(await p.locator('body').innerText()), 'day 5: the recipe opens with its steps'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
t = await home(5); t = await home(6);
// ---- Day 8: Monday recap of the week she just had
t = await home(7);
ok(/Last week/i.test(t), 'day 8: Monday recap is shown');
ok(t.indexOf('Last week') < t.indexOf('Today’s nutrition'), 'day 8: the recap is near the top, above Today’s nutrition (QA S2)');
ok(!/Your first week|A lovely first week/.test(t), 'day 8: one helper card only (recap, not the first-week card too)');
ok(/2 workouts/.test(t), 'day 8: recap says 2 workouts (she did 2)');
ok(!/\b0 (workouts|walks)\b/.test(t), 'day 8: recap never says "0 workouts"');
ok(!/steps/i.test(t), 'day 8: no steps line on the web');
ok(!/days? in a row/.test(t), 'day 8: only one kind of streak number on Home (the chip), no second "days in a row" (the "Weeks in a row" tile is a different thing)');
ok(!/Premium|subscribe|\$/i.test(t), 'day 8: no Premium or price words on Home');
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'strangerweek: all ok'); process.exit(bad ? 1 : 0);
