// LB12 batch 1 (2026-12-07): the 8 extra breakfasts (b19-b26) show in Meal ideas with honest numbers,
// open full recipes, say how to tell the eggs are done, and carry a checked video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { WEEK_RECIPES } from '../js/data/recipes-week.js';
import { IDEAS } from '../js/data/recipes-ideas.js'; import { TAGS } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['b19', 'b20', 'b21', 'b22', 'b23', 'b24', 'b25', 'b26'];
// Pure checks first.
ok(IDS.every((id) => WEEK_RECIPES[id]), 'the file holds the 8 breakfasts');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.slot === 'breakfast' && m.calories >= 280 && m.calories <= 520 && m.protein >= 20), 'all 8 are breakfasts with sensible numbers and at least 20 g protein: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(IDEAS.findIndex((i) => i[0] === 'b19') === IDEAS.findIndex((i) => i[0] === 'b18') + 1, 'they sit right after b18, so breakfasts stay together');
for (const id of IDS) {
  const r = WEEK_RECIPES[id]; const v = r.video; const steps = r.steps.join(' ');
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(r.need.length === r.amounts.length && r.need[r.need.length - 1] === r.amounts[r.amounts.length - 1], id + ' both lists match and end with the tools');
  ok(/no cooking/.test(r.time) || /(It is|is|are) done when/.test(steps), id + ' says how to tell it is done (unless nothing is cooked)');
  ok(r.steps.length >= 7 && r.before.length === 2 && r.swaps.length === 3 && r.mistakes.length === 2 && r.tip && r.keep, id + ' has the full in-depth shape');
  ok(/\bveg\b/.test(TAGS[id]) === !/ham|sausage|bacon|chicken|turkey|salmon|tuna/i.test(JSON.stringify([r.need, r.amounts])), id + ' is tagged vegetarian exactly when it has no meat or fish');
}
ok(new Set(IDS.map((id) => WEEK_RECIPES[id].video.id)).size === 8, 'eight different videos');
const text = (id) => JSON.stringify(WEEK_RECIPES[id]);
ok(['b19', 'b24'].every((id) => /no runny egg/.test(text(id))), 'scrambled eggs cook until no runny egg is left');
ok(['b22', 'b25'].every((id) => /whites are firm and white/.test(text(id))), 'eggs cooked whole: the whites must be firm');
ok(/does not wobble/.test(text('b20')) && /no wet egg/.test(text('b26')), 'baked oatmeal and French toast are cooked through');
ok(/4 squares/.test(text('b20')) && /^4 \(/.test(WEEK_RECIPES.b20.serves) && /2 cups rolled oats/.test(text('b20')), 'the baked oatmeal makes 4 and the card shows 1');
ok(filterIdeas(all, { slot: 'breakfast', tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'b19,b20,b21,b22,b23,b25,b26', 'seven of them are vegetarian');
ok(filterIdeas(all, { slot: 'breakfast', tags: ['df'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'b22', 'one is dairy-free, and it really has no dairy: ' + WEEK_RECIPES.b22.need.join());
ok(!/butter|cheese|milk|yogurt/i.test(JSON.stringify([WEEK_RECIPES.b22.need, WEEK_RECIPES.b22.amounts, WEEK_RECIPES.b22.steps])), 'b22 names no dairy');
ok(!/lose weight|burn fat|detox|cleanse|healthier|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5650); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5650, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Breakfast', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.length === 26 && ids.slice(18, 26).join() === IDS.join(), 'the 8 new breakfasts follow the first 18 in Breakfast: ' + ids.slice(17).join());
  await p.locator('#idea-search').fill('french toast'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.includes('b26'), 'searching "french toast" finds it: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/bk-cards-${tag}.png` });
  await p.getByRole('button', { name: 'How to make French toast with yogurt and strawberries' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Simple French Toast/.test(vid) && /Allrecipes/.test(vid) && !/\bmin\b/.test(vid), 'b26 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/no wet egg comes out/.test(sheet) && /¾ cup plain nonfat Greek yogurt/.test(sheet), 'b26 shows how to tell it is done and the exact amounts');
  ok(await p.getByText('Before you start:').count() === 1, 'b26 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/bk-b26-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'breakfasts2 OK'); process.exit(bad ? 1 : 0);
