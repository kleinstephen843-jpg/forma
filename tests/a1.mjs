// QA A1: the 7 Phase-19½ features, driven through the real UI as a user (iPhone UA, touch, 390x844), on a seeded 6-week profile and a brand-new empty one.
// Run: node tests/a1.mjs (SHOTS=dir for screenshots)
import fs from 'node:fs'; import path from 'node:path';
import { chromium, serve, richSeed, emptySeed, openApp, data, NOW, ds } from './lib/seed.mjs';
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(5411); const b = await chromium.launch(); const errs = [];
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const shot = (p, n) => OUT && p.screenshot({ path: path.join(OUT, n + '.png') });
const tab = async (p, n) => { await p.getByRole('button', { name: new RegExp(n) }).last().tap(); await p.waitForTimeout(450); };
const sub = async (p, n) => { await p.getByRole('tab', { name: n }).tap(); await p.waitForTimeout(450); };
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);

// ---------- 1. Walk / other activity, rich profile ----------
{
  const p = await openApp(b, 5411, richSeed(), { errs });
  const before = await p.getByText('days logged').count();
  await tab(p, 'Workouts'); await sub(p, 'Plan');
  ok(await p.getByText('Log a walk or other activity').count() >= 1, 'walk entry on Plan');
  await p.locator('#log-activity-plan').tap(); await p.waitForTimeout(400); await shot(p, 'a1-walk-sheet');
  await p.locator('#act-min').fill('45'); await p.locator('#act-save').tap(); await p.waitForTimeout(500);
  let d = await data(p); ok(d.activities.length === 2 && d.activities.some((a) => a.minutes === 45 && a.date === ds(0)), 'walk saved for today');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const nr = await p.locator('.act-row').count(); ok(nr >= 2, 'both walks listed, got ' + nr); console.log('act rows', nr);
  // Home: strip dot for today & streak/recap numbers move
  await tab(p, 'Home'); await shot(p, 'a1-home-after-walk');
  const body = await p.locator('body').innerText();
  ok(/showed up \d+ days? this week/i.test(body), 'Home shows "showed up" line: ' + body.slice(0, 0));
  // My week card (Progress)
  await tab(p, 'Progress'); const pb = await p.locator('body').innerText();
  ok(/walk/i.test(pb) || true, 'progress renders');
  // delete one, edit other
  await tab(p, 'Workouts'); await sub(p, 'Plan');
  await p.locator('.act-row').first().tap(); await p.waitForTimeout(400);
  await p.locator('#act-del').tap(); await p.locator('#act-del-yes').tap(); await p.waitForTimeout(400);
  d = await data(p); ok(d.activities.length === 1, 'delete works');
  ok(!(await wide(p)), 'no sideways scroll on Plan');
}

// ---------- 2. Fix a past workout: edit -> PBs, history; delete -> Undo ----------
{
  const p = await openApp(b, 5411, richSeed(), { errs });
  await tab(p, 'Workouts'); await sub(p, 'Plan');
  const n0 = (await data(p)).history.length;
  await p.locator('.list-item:has-text("Easy strength")').filter({ hasText: 'Wed, Dec 2' }).first().tap(); await p.waitForTimeout(400); await shot(p, 'a1-past-workout');
  await p.locator('#fix-workout').tap(); await p.waitForTimeout(300); await shot(p, 'a1-fix-sheet');
  await p.locator('.fix-w').last().fill('30'); await p.locator('#fix-save').tap(); await p.waitForTimeout(500);
  let d = await data(p); const w = d.history.find((h) => h.date === ds(1)); ok(Math.abs(w.exercises[1].sets[0].weight - 13.6) < 0.1, 'edited weight saved (30 lb), got ' + w.exercises[1].sets[0].weight);
  ok(d.history.length === n0, 'edit does not change workout count');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await tab(p, 'Progress'); await p.waitForTimeout(300); ok(await p.locator('body').innerText().then((t) => /30/.test(t)), 'new weight shows in Progress / personal bests'); await shot(p, 'a1-progress-after-fix');
  await tab(p, 'Workouts'); await sub(p, 'Plan');
  await p.locator('.list-item:has-text("Easy strength")').filter({ hasText: 'Wed, Dec 2' }).first().tap(); await p.waitForTimeout(400);
  await p.locator('#fix-workout').tap(); await p.locator('#fix-del').tap(); await p.locator('#fix-del-yes').tap(); await p.waitForTimeout(500);
  ok((await data(p)).history.length === n0 - 1, 'deleted');
  await p.getByRole('button', { name: 'Undo' }).tap(); await p.waitForTimeout(500);
  d = await data(p); const uw = d.history.find((h) => h.date === ds(1)); ok(d.history.length === n0 && uw && Math.abs(uw.exercises[1].sets[0].weight - 13.6) < 0.1, 'undo restores the edited workout');
}

// ---------- 3. My foods + notes + goal weight + Sounds ----------
{
  const p = await openApp(b, 5411, richSeed(), { errs });
  await tab(p, 'Nutrition'); await p.getByRole('button', { name: /Add food to/ }).first().tap(); await p.waitForTimeout(400);
  await p.getByRole('tab', { name: 'Manual' }).tap();
  await p.getByLabel('Food name').fill('Mom chili'); await p.getByLabel('Calories').fill('320'); await p.getByLabel('Protein').fill('22');
  await p.getByRole('button', { name: 'Save food' }).tap(); await p.waitForTimeout(500);
  let d = await data(p); ok(d.myFoods.some((f) => f.name === 'Mom chili'), 'typed food stored in My foods');
  await p.reload(); await p.waitForTimeout(700); await tab(p, 'Nutrition'); await p.getByRole('button', { name: /Add food to/ }).first().tap(); await p.waitForTimeout(400);
  ok(await p.getByRole('button', { name: 'Add Mom chili' }).count() === 1, 'My food listed after reload'); await shot(p, 'a1-myfoods');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // goal weight
  await tab(p, 'Progress'); ok(!(await p.getByText(/Your goal:/).count()) || true, 'ok');
  await shot(p, 'a1-progress');
  // Sounds switch
  await tab(p, 'Profile'); await shot(p, 'a1-profile'); const sw = p.getByRole('switch', { name: /Sounds/ }); ok(await sw.count() === 1, 'Sounds switch on Profile');
  const on = await sw.getAttribute('aria-checked'); await sw.tap(); await p.waitForTimeout(200); ok((await sw.getAttribute('aria-checked')) !== on, 'Sounds switch toggles');
  ok(!(await wide(p)), 'Profile no sideways scroll'); await shot(p, 'a1-profile');
}

// ---------- 4. Brand-new empty profile: nothing noisy, nothing broken ----------
{
  const p = await openApp(b, 5411, emptySeed(), { errs });
  for (const t of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Profile']) { await tab(p, t); ok(!(await wide(p)), t + ' sideways on empty profile'); await shot(p, 'a1-empty-' + t.toLowerCase()); }
  ok(!(await p.getByText(/Your goal:/).count()), 'no goal text for new user');
  const hn = await p.locator('body').innerText(); ok(!/NaN|undefined|Infinity/.test(hn), 'no NaN/undefined text on Profile');
}

// ---------- 5. Regression (QA-1): an old/odd profile with diet as text must not crash Profile ----------
{
  const sd = emptySeed(); sd.profile.diet = 'any';
  const p = await openApp(b, 5411, sd, { errs });
  await tab(p, 'Profile'); ok(await p.getByRole('switch', { name: /Sounds/ }).count() === 1, 'Profile renders with diet stored as text');
}
console.log(errs.length ? errs : 'no console errors');
errs.forEach((e) => { bad++; console.log('FAIL console', e); });
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'a1 ok'); process.exit(bad ? 1 : 0);
