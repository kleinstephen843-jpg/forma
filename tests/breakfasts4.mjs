// LB12 batch 8 (2026-12-10): 8 more breakfasts (b35-b42) show in Meal ideas with honest numbers, open full recipes
// from js/data/recipes-pan.js, say how to tell each one is done, and carry a checked video.
import fs from 'node:fs';
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { PAN_RECIPES } from '../js/data/recipes-pan.js';
import { RECIPES } from '../js/data/recipes.js';
import { IDEAS } from '../js/data/recipes-ideas.js';
import { TAGS, RECIPE_TIME } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['b35', 'b36', 'b37', 'b38', 'b39', 'b40', 'b41', 'b42'];
const NOCOOK = ['b35', 'b36', 'b37', 'b38']; const COOKED = ['b39', 'b40', 'b41', 'b42'];
// Pure checks first.
ok(Object.keys(PAN_RECIPES).slice(24, 32).join() === IDS.join() && IDS.every((id) => RECIPES[id] === PAN_RECIPES[id]), 'the 8 breakfasts follow the lunchbox lunches in recipes-pan.js and recipes.js merges them in');
ok(fs.statSync(new URL('../js/data/recipes-pan.js', import.meta.url)).size <= 150 * 1024, 'the recipe file is under the 150 KB cap');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.slot === 'breakfast' && m.calories >= 300 && m.calories <= 500 && m.protein >= 22), 'all 8 are breakfasts with sensible numbers and at least 22 g protein: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(IDEAS.findIndex((i) => i[0] === 'b35') === IDEAS.findIndex((i) => i[0] === 'b34') + 1, 'they sit right after b34, so breakfasts stay together');
ok(meals.every((m) => !/bowl|soup/i.test(m.name)), 'no "bowl" or "soup" in a name');
const text = (id) => JSON.stringify(PAN_RECIPES[id]);
for (const id of IDS) {
  const r = PAN_RECIPES[id]; const v = r.video; const steps = r.steps.join(' ');
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.title.length <= 80 && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(r.serves === '1 person' && r.need.length === r.amounts.length && r.need.length >= 6 && r.need[r.need.length - 1] === r.amounts[r.amounts.length - 1], id + ' is for one person, both lists match and end with the tools');
  ok(r.steps.length >= 6 && r.steps.every((s) => s.length < 260) && r.before.length === 2 && r.swaps.length === 3 && r.mistakes.length === 2 && r.mistakes.every((m) => m.wrong && m.fix) && r.tip && r.keep, id + ' has the full in-depth shape');
  ok(r.time === RECIPE_TIME[id] && !/budget|\bdf\b|fish/.test(TAGS[id]), id + ' has the same time in both files and no Budget, Dairy-free or fish tag');
  ok(/\bveg\b/.test(TAGS[id]) === !/ham|sausage|bacon|chicken|turkey|salmon|tuna/i.test(JSON.stringify([r.need, r.amounts])), id + ' is tagged vegetarian exactly when it has no meat or fish');
  ok(/\bquick\b/.test(TAGS[id]) === (parseInt(r.time, 10) <= 10), id + ' is tagged 10 minutes exactly when it takes 10 minutes or less');
  // The card and the recipe agree: every food on the card is named in the recipe's list.
  const foods = IDEAS.find((i) => i[0] === id)[4].map((f) => f[0].split(/[,/(]/)[0].trim().toLowerCase().replace(/s$/, ''));
  const list = r.amounts.join(' ').toLowerCase();
  ok(foods.every((f) => f.split(' ').some((w) => w.length >= 3 && list.includes(w))), id + ' recipe amounts name every food on the card: ' + foods.join(' | '));
}
for (const id of NOCOOK) {
  const r = PAN_RECIPES[id];
  ok(/^(3|5) min, no cooking$/.test(r.time) && /\bnocook\b/.test(TAGS[id]) && !/onepan/.test(TAGS[id]), id + ' is No cooking and not One pan');
  ok(!/\b(skillet|frying pan|saucepan|stove|oven|boil|heat)\b/i.test(JSON.stringify([r.need, r.amounts, r.steps])), id + ' really needs no stove or oven');
}
for (const id of COOKED) {
  ok(/^\d+ min$/.test(RECIPE_TIME[id]) && !/quick|nocook/.test(TAGS[id]), id + ' is cooked and not tagged 10 minutes or No cooking');
  ok(/(is|are) done when/.test(PAN_RECIPES[id].steps.join(' ')), id + ' says how to tell it is done');
}
ok(/\bonepan\b/.test(TAGS.b42) && IDS.filter((id) => /\bonepan\b/.test(TAGS[id])).length === 1, 'only the pita pocket is One pan (the oatmeal and grits use a pot and a pan)');
ok(new Set(IDS.map((id) => PAN_RECIPES[id].video.id)).size === 8 && !Object.keys(PAN_RECIPES).slice(0, 24).some((k) => IDS.some((id) => PAN_RECIPES[id].video.id === PAN_RECIPES[k].video.id)), 'eight different videos, none shared with the earlier meals in this file');
ok(['b40', 'b42'].every((id) => /no runny egg left/.test(text(id))), 'scrambled eggs cook until no runny egg is left');
ok(/whites are firm and the yolks have set/.test(text('b39')) && /yolk is firm/.test(text('b41')), 'fried and boiled eggs are cooked until the yolk is set');
ok(/Wash your hands/.test(text('b42')) && /fully cooked/.test(PAN_RECIPES.b42.before.join(' ')) && /165°F \(74°C\)/.test(text('b42')) && /steaming hot all the way through/.test(PAN_RECIPES.b42.steps.join(' ')), 'the sausage one: wash hands, check it is fully cooked, 165°F for raw links, heat until steaming hot');
ok(/more than 2 hours/.test(PAN_RECIPES.b41.keep) && /3 days/.test(PAN_RECIPES.b41.keep), 'egg salad: how long it keeps and not to leave it out');
ok(filterIdeas(all, { slot: 'breakfast', tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'b35,b36,b37,b38,b39,b40,b41', 'seven of them are vegetarian');
ok(filterIdeas(all, { slot: 'breakfast', tags: ['quick'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === NOCOOK.join(), 'four are ready in 10 minutes or less');
ok(filterIdeas(all, { query: 'smoothie' }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'b35,b36', 'searching "smoothie" finds the two new ones');
ok(!/lose weight|weight loss|burn fat|detox|cleanse|healthier|healthy|probiotic|gut|guilt|Lazy/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5657); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5657, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Breakfast', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.length === 42 && ids.slice(34, 42).join() === IDS.join(), 'the 8 new breakfasts follow the first 34 in Breakfast: ' + ids.slice(33).join());
  await p.locator('#idea-search').fill('grits'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.join() === 'b40', 'searching "grits" finds it: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/bk4-cards-${tag}.png` });
  await p.getByRole('button', { name: 'How to make Cheesy grits with scrambled eggs and tomatoes' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Grits Breakfast Bowl/.test(vid) && /The Toasty Kitchen/.test(vid) && !/\bmin\b/.test(vid), 'b40 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/thick and smooth and no longer gritty/.test(sheet) && /¼ cup dry quick grits, plus 1 cup water/.test(sheet) && /no runny egg left/.test(sheet), 'b40 shows how to tell it is done and the exact amounts');
  ok(await p.getByText('Before you start:').count() === 1, 'b40 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/bk4-b40-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'breakfasts4 OK'); process.exit(bad ? 1 : 0);
