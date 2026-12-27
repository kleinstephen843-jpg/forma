// LB3: "This week's meals". Pure helpers first, then the sheet in light, dark and 160% text.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { amountOf, PLAN_DAYS, readPlan, planAdd, planRemove, planClear, planCount, shoppingList, shoppingText, shopName, fmtQty, dayKey, MAX_PER_DAY } from '../js/mealplan.js';
import { loadIdeas, buildMealIdeas } from '../js/mealideas.js'; import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
await loadIdeas(); const ideas = buildMealIdeas(FOODS);
// ---- pure ----
for (const junk of [undefined, null, {}, { mealPlan: 'x' }, { mealPlan: { days: 5 } }, { mealPlan: { days: { mon: 'd1', tue: [1, null, 'nope', 'd1', 'd1'] } } }]) {
  const p = readPlan(junk, ideas);
  ok(PLAN_DAYS.every(([k]) => Array.isArray(p.days[k])) && planCount(p) <= 1, 'damaged or missing plans read as a clean week: ' + JSON.stringify(junk));
}
ok(readPlan({ mealPlan: { days: { tue: ['nope', 'd1', 'd1'] } } }, ideas).days.tue.join() === 'd1', 'unknown meals and repeats are dropped');
const st = { profile: { name: 'A' } };
ok(planAdd(st, 'mon', 'd10') && planAdd(st, 'wed', 'd15') && planAdd(st, 'wed', 'b9') && !planAdd(st, 'mon', 'd10') && !planAdd(st, 'xyz', 'd1') && !planAdd(st, 'mon', 7), 'add: once per day, known days only');
ok(planCount(readPlan(st)) === 3 && st.profile.name === 'A', 'three planned, nothing else touched');
for (let i = 0; i < 10; i++) planAdd(st, 'sun', 'x' + i);
ok(readPlan(st).days.sun.length === MAX_PER_DAY, 'a day holds at most ' + MAX_PER_DAY);
const list = shoppingList(readPlan(st, ideas), ideas);
const turkey = list.find((r) => r.name === 'Cooked ground turkey'), oil = list.find((r) => r.name === 'Olive oil');
ok(turkey && turkey.qty === 1.5 && turkey.meals === 2 && turkey.amount === '6 oz', 'the same food in two meals is added up: ' + JSON.stringify(turkey));
ok(oil && oil.meals === 2 && oil.amount === '¾ tbsp', 'small amounts round to a quarter: ' + JSON.stringify(oil));
ok(list.length >= 12 && list.every((r, i) => !i || list[i - 1].name.localeCompare(r.name) <= 0) && new Set(list.map((r) => r.name)).size === list.length, 'one row per food, sorted');
// W39: names read like a shopping list, not a food table
for (const [a, b] of [['Onion, raw', 'Onion'], ['Oats, rolled, dry', 'Rolled oats'], ['Spinach, raw', 'Spinach'], ['Greek yogurt, plain nonfat', 'Plain nonfat Greek yogurt'], ['Wrap, whole wheat (10")', 'Whole wheat wrap (10")'], ['Chicken breast, rotisserie, no skin', 'Rotisserie chicken breast, no skin'], ['Egg, fried in oil', 'Egg, fried in oil'], ['Tuna, canned in water', 'Tuna, canned in water'], ['Brown rice, cooked', 'Cooked brown rice'], ['Olive oil', 'Olive oil'], ['', ''], [null, '']]) ok(shopName(a) === b, 'shopping name of ' + a + ': ' + shopName(a));
{ const all = new Map(); for (const m of ideas) for (const it of m.items) { const n = shopName(it.name); ok(!/, (raw|dry)\b/.test(n) && /^[A-Z0-9]/.test(n), 'tidy shopping name: ' + n); all.set(n, (all.get(n) || new Set()).add(it.serving)); }
  ok([...all.values()].every((v) => v.size === 1), 'two foods share a shopping name only when they share a serving: ' + [...all].filter(([, v]) => v.size > 1).map(([n]) => n).join(', '));
  const both = shoppingList({ days: { mon: ideas.filter((m) => m.items.some((i) => /^Strawberries/.test(i.name))).map((m) => m.id) } }, ideas).filter((r) => r.name === 'Strawberries');
  ok(both.length === 1 && both[0].meals >= 2, 'whole and sliced strawberries become one line'); }
const text = shoppingText(list, 3);
ok(text.startsWith("Shopping list for this week's meals (3 meals)") && text.split('\n').filter((l) => l.startsWith('- ')).length === list.length, 'text has every row');
ok(fmtQty(1) === '1' && fmtQty(0.33) === '¼' && fmtQty(2.75) === '2¾' && fmtQty(0) === '¼' && fmtQty('x') === '¼', 'amounts: ' + [1, 0.33, 2.75, 0].map(fmtQty));
ok(amountOf(0.5, '½ cup chopped') === '¼ cup chopped' && amountOf(2, '1 cup') === '2 cups' && amountOf(0.5, '2 cups') === '1 cup' && amountOf(1.5, '4 oz (113 g)') === '6 oz' && amountOf(0.5, '1 medium') === '½ medium' && amountOf(2, '2 slices') === '4 slices' && amountOf(1, '1 egg') === '1 egg' && amountOf(3, '1 egg') === '3 eggs', 'servings are multiplied out in plain words');
ok(amountOf(2, '10 carrots + 2 tbsp') === '2 × 10 carrots + 2 tbsp' && amountOf(1, 'bowl') === 'bowl' && amountOf(2, '') === '2 × ' && typeof amountOf() === 'string', 'odd servings keep the plain form and never throw');
ok(planRemove(st, 'wed', 'b9') && !planRemove(st, 'wed', 'b9') && readPlan(st).days.wed.join() === 'd15', 'remove');
ok(planClear(st) && planCount(readPlan(st)) === 0, 'clear');
ok(dayKey(new Date(2026, 11, 6)) === 'sun' && dayKey(new Date(2026, 11, 7)) === 'mon', 'day of the week');
ok(shoppingList(null, ideas).length === 0 && shoppingList({ days: { mon: ['zzz'] } }, ideas).length === 0, 'never throws');
// ---- the sheet ----
const srv = await serve(5477); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS;
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const seed = emptySeed(); if (dark) seed.mealPlan = 'damaged'; // a damaged field must not break the screen
  const p = await openApp(b, 5477, seed, { errs, dark });
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  await p.evaluate(() => { window.__copied = null; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.__copied = t; } } }); Object.defineProperty(navigator, 'share', { configurable: true, value: undefined }); });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  ok(/Plan a few meals/.test(await p.locator('#meal-plan-open').innerText()), 'the card invites her to plan');
  await p.locator('#meal-plan-open').tap(); await p.waitForTimeout(400);
  ok(await p.locator('#plan-empty').count() === 1 && await p.locator('#plan-list-open').count() === 0, 'empty week: a friendly line, no shopping list yet');
  ok(await p.locator('[data-day]').count() === 7 && await p.getByText('· Today').count() === 1, 'seven days, today marked in words');
  if (shots) await p.screenshot({ path: `${shots}/plan-empty-${tag}.png` });
  await p.getByRole('button', { name: 'Add a meal for Monday' }).tap(); await p.waitForTimeout(300);
  ok((await p.locator('[data-pick]').count()) === 59 && /Dinners show first/.test(await p.locator('.sheet').last().innerText()), 'the picker opens on dinners and says so');
  if (shots) await p.screenshot({ path: `${shots}/plan-pick-${tag}.png` });
  await p.locator('[data-pick="d10"]').tap(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: 'Add a meal for Wednesday' }).tap(); await p.waitForTimeout(300);
  await p.locator('#plan-search').fill('spaghetti'); await p.waitForTimeout(200);
  await p.locator('[data-pick="d15"]').tap(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: 'Add a meal for Monday' }).tap(); await p.waitForTimeout(300);
  ok(await p.locator('[data-pick="d10"]').count() === 0, 'a meal already planned for that day is not offered twice');
  await p.getByRole('button', { name: 'Breakfast', exact: true }).tap(); await p.waitForTimeout(200);
  await p.locator('[data-pick="b9"]').tap(); await p.waitForTimeout(300);
  ok(await p.locator('[data-day="mon"] [data-planned]').count() === 2 && await p.locator('[data-day="wed"] [data-planned="d15"]').count() === 1, 'meals show under their days');
  let saved = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
  ok(saved.mealPlan.days.mon.join() === 'd10,b9' && saved.mealPlan.days.wed.join() === 'd15' && saved.profile && Array.isArray(saved.savedMeals), 'saved in the optional mealPlan field, the rest untouched');
  const small = await p.locator('.sheet button').evaluateAll((els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.height < 47.5 || r.width < 47.5); }).map((e) => e.getAttribute('aria-label') || e.textContent.trim()));
  ok(small.length === 0, 'every button is at least 48 px: ' + small.join(' | '));
  if (shots) await p.screenshot({ path: `${shots}/plan-week-${tag}.png` });
  if (shots) await p.screenshot({ path: `${shots}/plan-weekfull-${tag}.png`, fullPage: true });
  // W36: a planned meal opens its recipe, and Back returns to the same week
  ok(/^How to make /.test(await p.locator('[data-planned="d10"] .plan-recipe').getAttribute('aria-label') || '') && /See the recipe/.test(await p.locator('[data-planned="d10"] .plan-recipe').innerText()), 'a planned meal says it opens its recipe');
  await p.locator('[data-planned="d10"] .plan-recipe').tap(); await p.locator('#recipe-view').waitFor({ timeout: 15000 }).catch(() => {});
  ok(await p.locator('#recipe-view').count() === 1 && await p.locator('#cook-start').count() === 1 && await p.locator('[data-planned]').count() === 0, 'the recipe opens from the planner');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'recipe from the planner: no sideways scroll');
  if (shots) await p.screenshot({ path: `${shots}/plan-recipe-${tag}.png` });
  await p.locator('#plan-recipe-back').tap(); await p.waitForTimeout(300);
  ok(await p.locator('[data-day="mon"] [data-planned]').count() === 2 && await p.locator('#recipe-view').count() === 0, 'Back to this week returns to the plan, nothing lost');
  await p.locator('#plan-list-open').tap(); await p.waitForTimeout(300);
  const rows = await p.locator('#plan-list li').allInnerTexts();
  ok(rows.length >= 12 && rows.some((r) => /Cooked ground turkey/.test(r) && /6 oz/.test(r) && /in\s2\smeals/.test(r)), 'the shopping list adds the two turkey meals together: ' + rows.length);
  ok(/Rice, pasta and other grains are listed cooked too/.test(await p.locator('.sheet').last().innerText()), 'the list says grains are listed cooked (W38)');
  ok(await p.locator('#plan-share').count() === 0, 'no Share button when the phone cannot share');
  await p.locator('#plan-copy').tap(); await p.waitForTimeout(200);
  const copied = await p.evaluate(() => window.__copied);
  ok(/^Shopping list for this week's meals \(3 meals\)/.test(copied || '') && /- Kidney beans: /.test(copied) && /Copied/.test(await p.locator('#plan-note').innerText()), 'Copy list puts the whole list on the clipboard and says so');
  if (shots) await p.screenshot({ path: `${shots}/plan-list-${tag}.png` });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.getByRole('button', { name: 'Back to this week' }).tap(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: 'Remove Overnight oats with berries from Monday' }).tap(); await p.waitForTimeout(200);
  ok(await p.locator('[data-day="mon"] [data-planned]').count() === 1, 'remove takes one meal off');
  // closing and reloading keeps the plan; the card now shows the count
  await p.getByRole('button', { name: 'Close' }).first().tap().catch(() => {}); await p.waitForTimeout(300);
  // WK5: in Playwright WebKit, reload() now and then leaves the tab on about:blank (no request for the app is ever made, and the
  // seed script throws "The operation is insecure" there). That is the test tool, not the app, so open the same address again.
  await p.reload().catch(() => {}); await p.waitForTimeout(800);
  if (p.url() === 'about:blank') { console.log('NOTE reload left the tab on about:blank; opening the app again'); for (let i = errs.length - 1; i >= 0; i--) if (/operation is insecure/i.test(errs[i])) errs.splice(i, 1); await p.goto('http://127.0.0.1:5477/'); await p.waitForTimeout(800); }
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  ok(/2 meals planned/.test(await p.locator('#meal-plan-open').innerText()), 'the card shows 2 meals planned after a reload: ' + await p.locator('#meal-plan-open').innerText());
  await p.locator('#meal-plan-open').tap(); await p.waitForTimeout(300);
  await p.locator('#plan-clear').tap(); await p.waitForTimeout(150);
  ok(await p.locator('[data-planned]').count() === 2 && /Tap again/.test(await p.locator('#plan-clear').innerText()), 'Clear asks for a second tap');
  await p.locator('#plan-clear').tap(); await p.waitForTimeout(300);
  ok(await p.locator('[data-planned]').count() === 0 && await p.locator('#plan-empty').count() === 1, 'second tap clears the week');
  await p.context().close();
}
// the phone's share sheet is used when there is one
{ const p = await openApp(b, 5477, emptySeed(), { errs });
  await p.evaluate(() => { window.__shared = null; Object.defineProperty(navigator, 'share', { configurable: true, value: async (d) => { window.__shared = d.text; } }); });
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.locator('#meal-plan-open').tap(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: 'Add a meal for Friday' }).tap(); await p.waitForTimeout(300);
  await p.locator('[data-pick="d13"]').tap(); await p.waitForTimeout(300);
  await p.locator('#plan-list-open').tap(); await p.waitForTimeout(300);
  await p.locator('#plan-share').tap(); await p.waitForTimeout(200);
  ok(/\(1 meal\)/.test(await p.evaluate(() => window.__shared) || '') && await p.locator('#plan-copy').count() === 1, 'Share list hands the text to the phone, Copy stays as a second choice');
  await p.context().close(); }
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'mealplan OK'); process.exit(bad ? 1 : 0);
