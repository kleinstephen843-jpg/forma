// Nick's plan step 2 (2026-12-11): smart search in Meal ideas and the week planner's meal picker.
// Typos are forgiven, filter words work when typed, the best match comes first, and the closest meals are offered instead of an empty screen.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { FOODS } from '../js/data/foods.js';
import { TAGS } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
await loadIdeas(); const all = buildMealIdeas(FOODS);
const find = (query, o = {}) => filterIdeas(all, { query, ...o }), ids = (l) => l.map((m) => m.id).join(), tagged = (t) => all.filter((m) => m.tags.includes(t));
// exact matches are unchanged and are not marked as "closest"
ok(find('salmon').length >= 8 && !find('salmon').close && find('salmon').every((m) => /salmon/i.test(m.name + m.items.map((i) => i.name).join())), 'salmon finds only salmon meals');
ok(find('').length === all.length && !find('').close && find('', { slot: 'dinner' }).every((m) => m.slot === 'dinner'), 'no words: the whole list, or the chosen meal time');
// small typos
for (const [typo, right] of [['chiken', 'chicken'], ['salmn', 'salmon'], ['brocoli', 'broccoli'], ['chikpea', 'chickpea'], ['avacado', 'avocado'], ['yoghurt', 'yogurt']]) {
  const r = find(typo); ok(r.length > 0 && r.close && r.every((m) => new RegExp(right, 'i').test(m.name + ' ' + m.hint + ' ' + m.items.map((i) => i.name).join(' '))), `"${typo}" finds ${right} meals: ${r.length}`);
}
ok(find('xqzv').length === 0 && !find('xqzv').close, 'nonsense still finds nothing');
ok(find('egg').length > 20 && !find('eg').close, 'short and partial words still match as before');
// filter words typed in the box mean the same as the chips
for (const [q, t] of [['quick', 'quick'], ['fast', 'quick'], ['10 minutes', 'quick'], ['vegetarian', 'veg'], ['meatless', 'veg'], ['vegan', 'vegan'], ['dairy-free', 'df'], ['dairy free', 'df'], ['no cook', 'nocook'], ['no cooking', 'nocook'], ['one pan', 'onepan'], ['one-pot', 'onepan'], ['budget', 'budget'], ['cheap', 'budget']])
  ok(ids(find(q)) === ids(tagged(t)) && tagged(t).length > 0, `"${q}" shows exactly the ${t} meals`);
const hp = find('high protein'); ok(hp.length > 20 && hp.every((m) => m.protein >= (m.slot === 'snacks' ? 15 : 30)) && !hp.close, '"high protein": 30 g or more (snacks 15 g)');
ok(find('high-protein snack').length > 5 && find('high-protein snack').every((m) => m.slot === 'snacks' && m.protein >= 15), '"high-protein snack" stays in snacks');
ok(find('vegetarian dinner').length > 5 && find('vegetarian dinner').every((m) => m.slot === 'dinner' && m.tags.includes('veg')), 'a meal time can be typed: "vegetarian dinner"');
ok(find('quick breakfast').every((m) => m.slot === 'breakfast' && m.tags.includes('quick')) && find('quick chicken').every((m) => m.tags.includes('quick')), 'a filter word and a food together');
ok(find('quick', { tags: ['veg'] }).every((m) => m.tags.includes('veg') && m.tags.includes('quick')), 'chips still apply on top of typed words');
// best match first: meals with the word in their name come before meals that only have it in the recipe
const t = find('tofu'); ok(/tofu/i.test(t[0].name) && t.findIndex((m) => !/tofu/i.test(m.name)) === -1 || t.slice(0, t.findIndex((m) => !/tofu/i.test(m.name))).every((m) => /tofu/i.test(m.name)), 'tofu in the name first');
const e = find('rice'), firstOther = e.findIndex((m) => !/rice/i.test(m.name)); ok(firstOther > 3 && e.slice(firstOther).every((m) => !/rice/i.test(m.name)), 'every "rice" name comes before the rest');
// closest options instead of nothing
const c = find('chicken pineapple'); ok(c.close && c.length > 0 && c.length <= 6 && c.every((m) => /chicken/i.test(m.name + m.items.map((i) => i.name).join())), 'no meal has both words: up to 6 closest are offered: ' + ids(c));
const c2 = find('salmon xqzv tacos'); ok(c2.close && c2.length <= 6 && /salmon|taco/i.test(c2[0].name), 'the closest list starts with the meal matching the most words');
ok(Object.keys(TAGS).length === all.length, 'every meal has tags');

const PORT = 5660; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS;
for (const [dark, zoom, width] of [[false, 1, 390], [true, 1, 390], [false, 1.6, 390], [false, 1.6, 320]]) {
  const p = await openApp(b, PORT, emptySeed(), { errs, dark, width });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.locator('#idea-search').waitFor({ timeout: 15000 });
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((x) => x.dataset.idea));
  const type = async (q) => { await p.locator('#idea-search').fill(q); await p.waitForTimeout(250); };
  await type('salmon'); ok(await p.locator('#idea-close').count() === 0 && (await cards()).length >= 8, 'an exact search has no "closest" line');
  await type('chiken'); let got = await cards();
  ok(got.length > 5 && await p.locator('#idea-close').innerText() === 'No exact match. These are the closest.' && await p.locator('#idea-empty').count() === 0, 'a typo shows chicken meals and says so: ' + got.length);
  if (shots) await p.screenshot({ path: `${shots}/typo-${dark ? 'dark' : 'light'}-${zoom}-${width}.png` });
  await type('chicken pineapple'); got = await cards(); ok(got.length > 0 && got.length <= 6 && await p.locator('#idea-close').count() === 1, 'closest meals instead of an empty screen: ' + got.join());
  if (shots) await p.screenshot({ path: `${shots}/close-${dark ? 'dark' : 'light'}-${zoom}-${width}.png` });
  await type('high protein'); got = await cards(); ok(got.length > 20 && await p.locator('#idea-close').count() === 0, '"high protein" typed gives a full list');
  await type('quick'); ok((await cards()).join() === ids(tagged('quick')), '"quick" typed gives the 10 minute meals');
  await type('xqzv'); ok(await p.locator('#idea-empty').count() === 1 && await p.locator('#idea-close').count() === 0, 'nonsense keeps the friendly empty card');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
// the week planner's picker uses the same search
{
  const p = await openApp(b, PORT, emptySeed(), { errs });
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.locator('#meal-plan-open').tap(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: 'Add a meal for Monday' }).tap(); await p.locator('#plan-search').waitFor({ timeout: 15000 });
  await p.locator('#plan-search').fill('spagetti'); await p.waitForTimeout(250);
  ok(await p.locator('[data-pick]').count() > 0 && await p.locator('#plan-close').count() === 1, 'planner: a typo still finds spaghetti and says it is the closest');
  if (shots) await p.screenshot({ path: `${shots}/planner-typo.png` });
  await p.locator('#plan-search').fill('spaghetti'); await p.waitForTimeout(250);
  ok(await p.locator('[data-pick]').count() > 0 && await p.locator('#plan-close').count() === 0, 'planner: the right spelling has no "closest" line');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'smartsearch OK'); process.exit(bad ? 1 : 0);
