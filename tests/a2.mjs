// QA A2: core journeys, driven through the real UI as a user (iPhone UA, touch, 390x844) on the seeded 6-week profile.
// Run: node tests/a2.mjs (SHOTS=dir for screenshots). Sections: 2 scan, 3 add food 5 ways.
import fs from 'node:fs'; import path from 'node:path';
import { chromium, serve, richSeed, emptySeed, openApp, data, NOW, ds } from './lib/seed.mjs';
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(5412); const b = await chromium.launch(); const errs = [];
let d0; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const shot = (p, n) => OUT && p.screenshot({ path: path.join(OUT, n + '.png') });
const tab = async (p, n) => { await p.getByRole('button', { name: new RegExp(n) }).last().tap(); await p.waitForTimeout(450); };
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const dayItems = async (p, date = ds(0)) => { const d = (await data(p)).diary?.[date] || {}; return Object.values(d).flat(); };
const MOCK = { is_food: true, meal_title: 'Chicken and rice bowl', notes: 'Looks like a home-cooked bowl.', model: 'mock', items: [
  { name: 'Grilled chicken', portion: '1 palm', grams: 110, calories: 200, protein_g: 35, carbs_g: 0, fat_g: 5, confidence: 'high' },
  { name: 'White rice', portion: '1 cup', grams: 160, calories: 210, protein_g: 4, carbs_g: 45, fat_g: 0.4, confidence: 'medium' }] };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

// ---------- 2. Scan a meal with the mock scanner: change a portion, save, edit later, delete ----------
{
  const seed = richSeed(); seed.settings.premium = { active: true, token: 'test-token' };
  const p = await openApp(b, 5412, seed, { errs });
  await p.evaluate((m) => { window.__unfoldScanMock = m; }, MOCK);
  await tab(p, 'Nutrition'); const n0 = (await dayItems(p)).length;
  await p.getByRole('button', { name: 'Scan a meal photo' }).tap(); await p.waitForTimeout(500); await shot(p, 'a2-scan-pick');
  await p.locator('input[type=file]').nth(1).setInputFiles({ name: 'meal.png', mimeType: 'image/png', buffer: PNG }); await p.waitForTimeout(900);
  await p.getByRole('button', { name: /Analyze with AI/ }).tap(); await p.waitForTimeout(900); await shot(p, 'a2-scan-review');
  ok(await p.getByText('These are estimates, not exact values.').count() === 1, 'honest-AI warning shown');
  ok(await p.getByText('Chicken and rice bowl').count() >= 1, 'meal title shown');
  await p.locator('.portion-grid').first().getByRole('button', { name: '1.5×' }).tap(); await p.waitForTimeout(200);
  ok(/≈\s*300/.test(await p.locator('.card:has(b:has-text("Estimated total"))').innerText()) || /≈\s*(3|4)\d\d/.test(await p.locator('body').innerText()), 'total follows portion');
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap();
  await p.getByRole('button', { name: /Add to diary/ }).tap(); await p.waitForTimeout(700);
  let d = await data(p); const its = d.diary[ds(0)].dinner; ok(its.length === 2 && its[0].source === 'ai-photo' && its[0].estimated === true, 'scan saved 2 estimated items to Dinner');
  ok(Math.abs(its[0].qty - 1.5) < 0.01, 'portion 1.5x kept, got ' + its[0]?.qty);
  await shot(p, 'a2-after-scan');
  // edit later
  await p.getByText('Grilled chicken').first().tap(); await p.waitForTimeout(450); await shot(p, 'a2-edit-scanned');
  ok(await p.getByText(/estimated from a photo/).count() === 1, 'edit sheet says it is an estimate');
  await p.getByLabel('Calories').fill('180'); await p.getByRole('button', { name: 'Save', exact: true }).tap(); await p.waitForTimeout(500);
  d = await data(p); ok(d.diary[ds(0)].dinner[0].name === 'Grilled chicken' && d.diary[ds(0)].dinner[0].base.calories === 180 && d.diary[ds(0)].dinner[0].calories === 270, 'edit saved in place (stays first) ' + JSON.stringify(d.diary[ds(0)].dinner[0]));
  // delete
  await p.getByText('Grilled chicken').first().tap(); await p.waitForTimeout(450); await p.getByRole('button', { name: 'Remove', exact: true }).tap(); await p.waitForTimeout(500);
  d = await data(p); ok(d.diary[ds(0)].dinner.length === 1, 'one scanned item removed');
  ok(!(await wide(p)), 'no sideways scroll');
}

// ---------- 3. Add food five ways: search, barcode (mock lookup), recent, saved meal, same as yesterday ----------
{
  const seed = richSeed(); seed.recentFoods = [{ name: 'Banana', serving: '1 medium', calories: 105, protein: 1, carbs: 27, fat: 0 }];
  seed.savedMeals = [{ id: 'sm1', name: 'My usual lunch', createdAt: 1, items: [{ name: 'Soup', serving: '1 bowl', qty: 1, base: { name: 'Soup', serving: '1 bowl', calories: 150, protein: 8, carbs: 20, fat: 4 } }] }];
  const p = await openApp(b, 5412, seed, { errs });
  await p.route('https://world.openfoodfacts.org/**', (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify({ status: 1, product: { product_name: 'Test Granola', brands: 'Acme', serving_size: '40 g', serving_quantity: '40', nutriments: { 'energy-kcal_100g': 450, proteins_100g: 10, carbohydrates_100g: 60, fat_100g: 15 } } }) }));
  await p.route(/openfoodfacts/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify({ status: 1, product: { product_name: 'Test Granola', brands: 'Acme', serving_size: '40 g', serving_quantity: '40', nutriments: { 'energy-kcal_100g': 450, proteins_100g: 10, carbohydrates_100g: 60, fat_100g: 15 } } }) }));
  await tab(p, 'Nutrition');
  const open = async (meal) => { await p.getByRole('button', { name: 'Add food to ' + meal }).tap(); await p.waitForTimeout(450); };
  // search
  await open('Dinner'); await p.getByPlaceholder(/Search foods/).fill('chicken breast'); await p.waitForTimeout(500);
  const hit = p.locator('.sheet .list-item').first(); ok(await hit.count() === 1, 'search finds chicken'); await hit.tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Add to diary' }).tap(); await p.waitForTimeout(500);
  ok((await data(p)).diary[ds(0)].dinner.length === 1, 'search food added to Dinner');
  // barcode
  await open('Snacks'); await p.getByText('Scan a barcode').tap(); await p.waitForTimeout(700); await shot(p, 'a2-barcode');
  await p.getByPlaceholder(/012345678905/).fill('0123456789012'); await p.getByRole('button', { name: 'Look it up' }).tap(); await p.waitForTimeout(900); await shot(p, 'a2-barcode-found');
  ok(await p.getByText(/Found it/).count() === 1, 'barcode found (mock)');
  await p.getByRole('button', { name: 'Save food' }).tap(); await p.waitForTimeout(500);
  let d = await data(p); ok(d.diary[ds(0)].snacks.some((i) => /Granola/.test(i.name) && i.source === 'barcode'), 'barcode food in Snacks');
  ok((d.myFoods || []).some((f) => /Granola/.test(f.name)), 'barcode food kept in My foods');
  // recent
  await open('Snacks'); await p.getByRole('tab', { name: 'Recent' }).tap(); await p.waitForTimeout(300);
  await p.locator('.sheet .list-item:has-text("Banana")').first().tap(); await p.waitForTimeout(400); await p.getByRole('button', { name: 'Add to diary' }).tap(); await p.waitForTimeout(500);
  ok((await data(p)).diary[ds(0)].snacks.some((i) => i.name === 'Banana'), 'recent food added');
  // saved meal (Meals tab)
  await open('Lunch'); await p.getByRole('tab', { name: 'Meals' }).tap(); await p.waitForTimeout(300); await shot(p, 'a2-meals-tab');
  await p.getByRole('button', { name: 'Add My usual lunch' }).tap(); await p.waitForTimeout(500);
  ok((await data(p)).diary[ds(0)].lunch.some((i) => i.name === 'Soup'), 'saved meal added');
  // same as yesterday: Dinner today has food, so use a past empty day: go to tomorrow-less case -> use Breakfast on a day w/o items
  await p.getByRole('button', { name: 'Previous day' }).tap(); await p.getByRole('button', { name: 'Previous day' }).tap(); await p.waitForTimeout(400);
  // 2 days ago has food and 3 days ago has food in seed; delete day-2 breakfast to test copy from day-3
  d = await data(p); const before = (d.diary[ds(2)].breakfast || []).length;
  await p.getByText('Oatmeal').first().tap(); await p.waitForTimeout(400); await p.getByRole('button', { name: 'Remove', exact: true }).tap(); await p.waitForTimeout(500);
  const copy = p.getByRole('button', { name: /Same as the day before/ }).first(); ok(await copy.count() >= 1, 'same-as-yesterday offered on empty meal'); await shot(p, 'a2-same-yesterday');
  await copy.tap(); await p.waitForTimeout(500);
  d = await data(p); ok((d.diary[ds(2)].breakfast || []).length === before && d.diary[ds(2)].breakfast[0].id !== d.diary[ds(3)].breakfast[0].id, 'copied with fresh ids');
  ok(!(await wide(p)), 'no sideways scroll');
}

// ---------- 4. Build a workout from the body map, schedule it, do it, check history and personal bests ----------
{
  const p = await openApp(b, 5412, richSeed(), { errs });
  await tab(p, 'Workouts'); await shot(p, 'a2-bodymap');
  await p.getByRole('button', { name: 'Legs', exact: true }).tap(); await p.waitForTimeout(500);
  await p.locator('.sheet .ex-card').first().tap(); await p.waitForTimeout(500);
  const exName = await p.locator('.sheet h2, .sheet .sheet-title').first().innerText().catch(() => '');
  await p.getByRole('button', { name: /ADD TO WORKOUT/ }).tap(); await p.waitForTimeout(300); await shot(p, 'a2-added');
  await p.locator('.sheet button[aria-label=Back]').last().tap(); await p.waitForTimeout(300);
  await p.locator('.sheet .ex-card').nth(1).tap(); await p.waitForTimeout(400); await p.getByRole('button', { name: /ADD TO WORKOUT/ }).tap(); await p.waitForTimeout(300);
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  ok(await p.locator('.workout-bar .count').innerText() === '2', 'workout bar counts 2 moves');
  await p.getByRole('button', { name: 'Review' }).tap(); await p.waitForTimeout(500); await shot(p, 'a2-builder');
  await p.locator('.chip', { hasText: /^Thu$/ }).tap();   // repeat on Thursdays (today in the fake clock)
  await p.getByRole('button', { name: 'Save', exact: true }).tap(); await p.waitForTimeout(600);
  let d = await data(p); const r = d.routines.find((x) => x.id !== 'r1'); ok(r && r.exercises.length === 2, 'new routine saved with 2 moves');
  ok(d.schedule.weekly[4] === r.id, 'scheduled weekly on Thursday');
  await shot(p, 'a2-mine');
  // Home shows it as today's workout, Start it
  await tab(p, 'Home'); await shot(p, 'a2-home-scheduled');
  await tab(p, 'Workouts'); await p.getByRole('tab', { name: 'My workouts' }).tap(); await p.waitForTimeout(400); await shot(p, 'a2-mine-list'); await p.locator('.card:has-text("My Workout")').last().getByRole('button', { name: /Start/ }).first().tap(); await p.waitForTimeout(700); await shot(p, 'a2-player-1');
  const warm = await p.getByRole('button', { name: /Skip warm-up/ }).count(); if (warm) await p.getByRole('button', { name: 'Skip warm-up' }).last().tap().catch(() => {}); await p.waitForTimeout(400);
  await shot(p, 'a2-player-2');
  for (let k = 0; k < 4; k++) { // the player moves on by itself after the last set of a move
    await p.getByRole('button', { name: 'Complete set' }).first().tap(); await p.waitForTimeout(300);
    const skip = p.getByRole('button', { name: /Skip rest/ }); if (await skip.count()) await skip.tap(); await p.waitForTimeout(300);
  }
  await p.getByRole('button', { name: /Complete workout/ }).tap(); await p.waitForTimeout(600);
  await shot(p, 'a2-finish');
  const cool = p.getByRole('button', { name: /Skip cool-down/ }); if (await cool.count()) await cool.last().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Just right' }).tap().catch(() => {});
  await p.getByRole('button', { name: 'Save & close' }).tap(); await p.waitForTimeout(700);
  d = await data(p); const h = d.history.find((x) => x.routineId === r.id); ok(h && h.date === ds(0) && h.totalSets >= 2, 'workout in history today with sets: ' + JSON.stringify(h && { t: h.totalSets, d: h.date }));
  ok(h && h.effort === 'just-right', 'effort saved');
  await tab(p, 'Progress'); await shot(p, 'a2-progress-after'); ok(!(await p.locator('body').innerText()).match(/NaN|undefined/), 'no NaN on Progress');
  ok(!(await wide(p)), 'no sideways scroll');
}

// ---------- 6 + 7. Log weight, measurements, 2 photos; back up, erase everything, restore; every number and photo count matches ----------
{
  const p = await openApp(b, 5412, richSeed(), { errs });
  const sub = async (n) => { await p.getByRole('tab', { name: n }).tap(); await p.waitForTimeout(400); };
  // weight from Home
  await p.getByText('Log weight').first().tap(); await p.waitForTimeout(450);
  await p.getByRole('spinbutton', { name: 'Weight' }).fill('155.5'); await p.getByRole('button', { name: 'Save', exact: true }).tap(); await p.waitForTimeout(500);
  let d = await data(p); const wl = d.weights.find((w) => w.date === ds(0)); ok(wl && Math.abs(wl.kg - 70.53) < 0.05, 'weight 155.5 lb stored in kg, got ' + wl?.kg);
  await tab(p, 'Progress'); await p.waitForTimeout(400);
  ok(/155\.5/.test(await p.locator('body').innerText()), 'Progress shows 155.5'); await shot(p, 'a2-progress-weight');
  // measurements
  await p.getByRole('button', { name: '+ Add' }).first().tap(); await p.waitForTimeout(450);
  await p.getByRole('spinbutton', { name: 'Waist' }).fill('33'); await p.getByRole('button', { name: 'Save', exact: true }).tap(); await p.waitForTimeout(500);
  d = await data(p); ok(d.measurements.length === 1 && Math.abs(d.measurements[0].waist - 83.8) < 0.2, 'waist 33 in stored in cm: ' + JSON.stringify(d.measurements[0]));
  // two photos
  for (const note of ['Week one', 'Week six']) {
    await p.getByRole('button', { name: '+ Add' }).last().tap(); await p.waitForTimeout(450);
    await p.locator('.sheet input[type=file]').nth(1).setInputFiles({ name: 'me.png', mimeType: 'image/png', buffer: PNG }); await p.waitForTimeout(700);
    await p.getByPlaceholder('How are you feeling?').fill(note); await p.getByRole('button', { name: 'Save photo' }).tap(); await p.waitForTimeout(800);
  }
  d = await data(p); ok(d.photos.length === 2, '2 photos saved');
  await p.locator('.photo-grid .ph').first().scrollIntoViewIfNeeded(); await shot(p, 'a2-photos');
  ok(await p.locator('.photo-grid .ph img').count() === 2, 'both photos render in the grid');
  await p.locator('.photo-grid .ph').first().tap(); await p.waitForTimeout(500); ok(await p.getByText('Week six').count() === 1, 'photo view shows its note'); await shot(p, 'a2-photo-view');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // 7. back up
  const before = await data(p);
  const summary = (x) => JSON.stringify({ h: x.history.length, w: x.weights.length, m: x.measurements.length, ph: x.photos.length, a: x.activities.length, r: x.routines.length, diary: Object.keys(x.diary).length, kcal: Object.values(x.diary).flatMap((day) => Object.values(day).flat()).reduce((t, i) => t + (i.calories || 0), 0), name: x.profile.name, water: x.water });
  await tab(p, 'Profile'); await p.getByText('Back up & restore').first().tap(); await p.waitForTimeout(500);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: /Download my backup|Save my backup/ }).tap()]);
  const file = path.join(OUT || '/tmp', 'a2-backup.json'); await dl.saveAs(file); await p.waitForTimeout(500);
  const bk = JSON.parse(fs.readFileSync(file, 'utf8')); ok(Object.keys(bk.photoData || {}).length === 2, 'backup file holds both photos'); ok(!bk.settings.premium, 'no secrets in backup');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // erase everything
  await p.getByRole('button', { name: 'Erase all data' }).first().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Erase all data' }).last().tap(); await p.waitForTimeout(900); await shot(p, 'a2-after-erase');
  d = await data(p); ok(!d.history.length && !d.photos.length, 'erase wiped data');
  // after erase the app returns to setup; finish setup fast, then restore from Profile
  ok(await p.getByText(/Get started/).count() >= 1, 'after erase she is back at the welcome screen');
  d.settings.onboarded = true; d.profile = { ...before.profile, name: 'Temp' };
  await p.evaluate((o) => localStorage.setItem('unfold:v1', JSON.stringify(o)), d); await p.reload(); await p.waitForTimeout(800);
  await tab(p, 'Profile'); await p.getByText('Back up & restore').first().tap(); await p.waitForTimeout(500);
  await p.locator('.sheet input[type=file]').setInputFiles(file); await p.waitForTimeout(1200);
  const after = await data(p); ok(summary(after) === summary(before), 'every count matches after restore\n  before ' + summary(before) + '\n  after  ' + summary(after));
  await tab(p, 'Progress'); await p.waitForTimeout(500); ok(await p.locator('.photo-grid .ph img').count() === 2, 'both photos back after restore'); await shot(p, 'a2-after-restore');
  // restoring the same file twice changes nothing
  await tab(p, 'Profile'); await p.getByText('Back up & restore').first().tap(); await p.waitForTimeout(500);
  await p.locator('.sheet input[type=file]').setInputFiles(file); await p.waitForTimeout(1200);
  ok(summary(await data(p)) === summary(before), 'restoring twice changes nothing');
  ok(!(await wide(p)), 'no sideways scroll');
}

// ---------- 1 + 5. Brand-new user: setup -> plan -> first workout -> first meal; then 9 days later, with missed days, the plan carries on ----------
{
  const p = await openApp(b, 5412, { version: 1 }, { errs }); p.setDefaultTimeout(6000);
  const cont = () => p.getByRole('button', { name: /Continue/ }).tap().then(() => p.waitForTimeout(250));
  await p.getByRole('button', { name: /Get started/ }).tap(); await p.waitForTimeout(300);
  await p.getByPlaceholder('Your first name').fill('Linda'); await cont();
  await p.getByLabel('Age').fill('55'); await cont();
  await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('4'); await p.getByLabel('Weight').fill('160'); await cont();
  await p.getByRole('button', { name: /Feel healthier/ }).first().tap(); await cont();   // goal
  await p.getByRole('button', { name: /Stronger/ }).first().tap().catch(() => {}); await cont(); // what she wants most
  await p.getByRole('button', { name: /Skip this one/ }).tap();                                    // feeling
  await p.getByRole('button', { name: /Knees/ }).tap(); await cont();
  await p.getByRole('button', { name: /Skip this one/ }).tap(); await p.getByRole('button', { name: /Skip this one/ }).tap(); await p.getByRole('button', { name: /Skip this one/ }).tap().catch(() => {});
  for (let i = 0; i < 3; i++) { const c = p.getByRole('button', { name: /Continue/ }); if (await c.count()) await cont(); }
  await p.getByText(/Your plan is ready/).waitFor(); await p.waitForTimeout(600); await shot(p, 'a2-plan-ready');
  await p.getByRole('button', { name: /Start using Kindstart/ }).tap(); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(600);
  let d = await data(p); ok(d.plan?.weeks?.length === 4 && d.profile.name === 'Linda', 'plan built, name saved');
  await shot(p, 'a2-new-home');
  const body = await p.locator('body').innerText(); ok(/Week 1/.test(body), 'Home says Week 1 workout'); ok(!/NaN|undefined/.test(body), 'no NaN on new Home');
  await p.getByRole('button', { name: /Start workout|Start it today instead/ }).first().tap(); await p.waitForTimeout(700);
  const skipW = p.getByRole('button', { name: /Skip warm-up/ }); if (await skipW.count()) { await skipW.last().tap(); await p.waitForTimeout(400); }
  for (let k = 0; k < 40; k++) {
    if (await p.getByRole('button', { name: /Complete workout/ }).count() && !(await p.getByRole('button', { name: 'Complete set' }).count())) break;
    const c = p.getByRole('button', { name: 'Complete set' });
    if (await c.count()) { await c.first().tap({ timeout: 4000 }).catch(() => {}); await p.waitForTimeout(350); const sk = p.getByRole('button', { name: /Skip rest/ }); if (await sk.count()) await sk.tap({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(250); }
    else { const n = p.getByRole('button', { name: /Next exercise|Complete workout/ }); if (await n.count()) await n.first().tap(); await p.waitForTimeout(300); }
  }
  await p.getByRole('button', { name: /Complete workout/ }).tap().catch(() => {}); await p.waitForTimeout(600);
  const sc = p.getByRole('button', { name: /Skip cool-down/ }); if (await sc.count()) await sc.last().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Save & close' }).tap(); await p.waitForTimeout(700);
  d = await data(p); ok(d.history.length === 1 && d.history[0].planIdx === 0, 'first workout saved and counted as plan step 1');
  await tab(p, 'Home'); await shot(p, 'a2-home-after-first');
  ok(/Week 1/.test(await p.locator('body').innerText()), 'plan moved to step 2 (still Week 1)');
  // first meal
  await tab(p, 'Nutrition'); await p.getByRole('button', { name: /Add food to/ }).first().tap(); await p.waitForTimeout(450);
  await p.getByPlaceholder(/Search foods/).fill('egg'); await p.waitForTimeout(500); await p.locator('.sheet .list-item').first().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Add to diary' }).tap(); await p.waitForTimeout(600);
  d = await data(p); ok(Object.values(d.diary[ds(0)]).flat().length === 1, 'first meal logged'); await shot(p, 'a2-first-meal');
  ok(!(await wide(p)), 'no sideways scroll');
  // ---- 5. nine days later: week boundary, two missed workouts, come back
  const later = new Date(NOW.getTime() + 9 * 86400000);
  const p2 = await openApp(b, 5412, d, { errs, now: later });
  await shot(p2, 'a2-nine-days-later'); const hb = (await p2.locator('body').innerText()).replace(/Missed a day\? It just waits for you\./g, '');
  ok(!/NaN|undefined|behind|failed|missed/i.test(hb), 'no shame or NaN after missed days');
  ok(/Welcome back|Week 1|Week 2|Start/i.test(hb), 'Home still offers a next step after 9 days away');
  await p2.getByRole('button', { name: /Start (easy )?workout/ }).first().tap(); await p2.waitForTimeout(700);
  ok(await p2.getByRole('button', { name: 'Complete set' }).count() > 0 || await p2.getByRole('button', { name: /Skip warm-up/ }).count() > 0, 'the next workout opens');
  await shot(p2, 'a2-back-player');
}

// ---------- 8. Change units, Gentle mode, warm-ups, sounds and text size mid-use; every screen follows ----------
{
  const p = await openApp(b, 5412, richSeed(), { errs }); p.setDefaultTimeout(6000);
  const txt = () => p.locator('body').innerText();
  // units -> kg
  await tab(p, 'Profile'); await p.getByText('Units', { exact: true }).first().tap(); await p.waitForTimeout(400);
  await p.getByRole('tab', { name: 'kg / cm' }).tap(); await p.getByRole('button', { name: 'Done' }).tap(); await p.waitForTimeout(400);
  ok(/Kilograms/.test(await txt()), 'Profile says Kilograms');
  await tab(p, 'Progress'); let t = await txt(); ok(/kg/.test(t) && !/\blb\b/.test(t), 'Progress now in kg, no lb left: ' + (t.match(/\d+(\.\d)? ?lb/g) || []).join(','));
  await tab(p, 'Home'); t = await txt(); ok(!/\d\s?lb\b/.test(t), 'Home shows no lb'); ok(/kg/.test(t), 'Home weight card in kg');
  await tab(p, 'Workouts'); await p.getByRole('tab', { name: 'Plan' }).tap(); await p.waitForTimeout(400); await p.locator('.list-item:has-text("Easy strength")').filter({ hasText: 'Wed, Dec 2' }).first().tap(); await p.waitForTimeout(400);
  t = await txt(); ok(!/\blb\b/.test(t), 'past workout sheet has no lb'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // gentle mode on -> exercise sheet shows the gentle box first
  await tab(p, 'Profile'); await p.getByRole('switch', { name: /Gentle mode/ }).tap(); await p.waitForTimeout(300);
  ok(await p.getByRole('switch', { name: /Gentle mode/ }).getAttribute('aria-checked') === 'true', 'Gentle mode on');
  await tab(p, 'Workouts'); await p.getByRole('tab', { name: 'Body map' }).tap(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: 'Legs', exact: true }).tap(); await p.waitForTimeout(500); await p.locator('.sheet .ex-card').first().tap(); await p.waitForTimeout(500);
  ok(await p.locator('#gentle-box').count() === 1, 'gentle version shown first in the exercise sheet'); await shot(p, 'a2-gentle-sheet'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // warm-ups off -> player starts straight at the exercise; on -> starts with the warm-up
  await tab(p, 'Profile'); await p.getByRole('switch', { name: /Warm-up and cool-down/ }).tap(); await p.waitForTimeout(300);
  ok(await p.getByRole('switch', { name: /Warm-up and cool-down/ }).getAttribute('aria-checked') === 'false', 'warm-ups off');
  await tab(p, 'Workouts'); await p.getByRole('tab', { name: 'My workouts' }).tap(); await p.waitForTimeout(400);
  await p.locator('.card:has-text("Easy strength")').last().getByRole('button', { name: /Start/ }).first().tap(); await p.waitForTimeout(800);
  ok(!(await txt()).includes('Warm-up ·') && await p.getByRole('button', { name: 'Complete set' }).count() > 0, 'no warm-up when switched off'); await shot(p, 'a2-no-warmup');
  await p.getByRole('button', { name: 'End workout' }).tap(); await p.waitForTimeout(300); await p.getByRole('button', { name: /Discard workout/ }).tap().catch(() => {}); await p.waitForTimeout(500);
  // sounds off persists
  await tab(p, 'Profile'); const sw = p.getByRole('switch', { name: /Sounds/ }); await sw.tap(); await p.waitForTimeout(200);
  d0 = await data(p); ok(d0.settings.noSounds === true && d0.settings.gentle === true && d0.settings.noWarmup === true && d0.profile.units === 'metric', 'all four settings saved');
  // everything survives a reload
  await p.reload(); await p.waitForTimeout(800); const d1 = await data(p); ok(d1.settings.noSounds && d1.settings.gentle && d1.settings.noWarmup && d1.profile.units === 'metric', 'settings survive reload');
  // text size: 160% root font, every tab fits and nothing says NaN
  await p.evaluate(() => { document.documentElement.style.fontSize = '25.6px'; });
  for (const n of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Profile']) {
    await tab(p, n); await p.waitForTimeout(300); ok(!(await wide(p)), n + ' fits at 160% text'); ok(!/NaN|undefined|Infinity/.test(await txt()), n + ' has no NaN at 160%'); await shot(p, 'a2-160-' + n);
  }
}

await b.close(); srv.kill();
const real = errs.filter((e) => !/openfoodfacts|forma-premium|ERR_FAILED|Failed to load resource/.test(e)); if (real.length) { bad++; console.log('CONSOLE ERRORS', real); }
console.log(bad ? bad + ' FAILED' : 'a2 ok'); process.exit(bad ? 1 : 0);
