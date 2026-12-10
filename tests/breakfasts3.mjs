// LB12 batch 3 (2026-12-08): 8 more breakfasts (b27-b34) show in Meal ideas with honest numbers,
// open full recipes, say how to tell each one is done, and carry a checked video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { WEEK_RECIPES } from '../js/data/recipes-week.js';
import { IDEAS } from '../js/data/recipes-ideas.js'; import { TAGS } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['b27', 'b28', 'b29', 'b30', 'b31', 'b32', 'b33', 'b34'];
// Pure checks first.
ok(IDS.every((id) => WEEK_RECIPES[id]), 'the file holds the 8 breakfasts');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.slot === 'breakfast' && m.calories >= 300 && m.calories <= 500 && m.protein >= 22), 'all 8 are breakfasts with sensible numbers and at least 22 g protein: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(IDEAS.findIndex((i) => i[0] === 'b27') === IDEAS.findIndex((i) => i[0] === 'b26') + 1, 'they sit right after b26, so breakfasts stay together');
for (const id of IDS) {
  const r = WEEK_RECIPES[id]; const v = r.video; const steps = r.steps.join(' ');
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.title.length <= 80 && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(r.need.length === r.amounts.length && r.need[r.need.length - 1] === r.amounts[r.amounts.length - 1], id + ' both lists match and end with the tools');
  ok(/no cooking/.test(r.time) || /(It is|is|are) done when/.test(steps), id + ' says how to tell it is done (unless nothing is cooked)');
  ok(r.steps.length >= 6 && r.before.length === 2 && r.swaps.length === 3 && r.mistakes.length === 2 && r.tip && r.keep, id + ' has the full in-depth shape');
  ok(/\bveg\b/.test(TAGS[id]) === !/ham|sausage|bacon|chicken|turkey|salmon|tuna/i.test(JSON.stringify([r.need, r.amounts])), id + ' is tagged vegetarian exactly when it has no meat or fish');
}
ok(new Set(IDS.map((id) => WEEK_RECIPES[id].video.id)).size === 8, 'eight different videos');
const text = (i) => JSON.stringify(WEEK_RECIPES[i]);
ok(/no cooking/.test(WEEK_RECIPES.b31.time) && /no cooking/.test(WEEK_RECIPES.b32.time) && ['b31', 'b32'].every((i) => /\bnocook\b/.test(TAGS[i])) && IDS.filter((i) => /\bnocook\b/.test(TAGS[i])).length === 2, 'exactly the yogurt cup and the smoothie are "No cooking"');
ok(['b29', 'b30'].every((i) => /no runny egg/.test(text(i))), 'scrambled eggs cook until no runny egg is left');
ok(/more than 2 hours/.test(WEEK_RECIPES.b27.keep) && /3 days/.test(WEEK_RECIPES.b27.keep), 'smoked salmon: how long it keeps and not to leave it out');
ok(/Rinse/.test(text('b34')) && /water is gone/.test(text('b34')) && /⅓ cup dry quinoa/.test(text('b34')), 'quinoa is rinsed and cooked until the water is gone');
ok(/off the heat/.test(text('b28')) && /pumpkin pie filling/.test(text('b28')), 'pumpkin oatmeal: plain puree, and the powder goes in off the heat');
ok(filterIdeas(all, { slot: 'breakfast', tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'b28,b29,b30,b31,b32,b33,b34', 'seven of them are vegetarian');
ok(filterIdeas(all, { slot: 'breakfast', tags: ['quick'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'b27,b28,b29,b31,b32,b33', 'six are ready in 10 minutes or less');
ok(IDS.every((i) => !/\bdf\b/.test(TAGS[i])), 'none claims to be dairy-free (each has milk, yogurt, butter, cheese or whey)');
ok(!/lose weight|burn fat|detox|cleanse|healthier|healthy|probiotic|gut|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5652); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5652, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Breakfast', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.length === 42 && ids.slice(26, 34).join() === IDS.join(), 'the 8 new breakfasts follow the first 26 in Breakfast: ' + ids.slice(25).join());
  await p.locator('#idea-search').fill('quinoa'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.includes('b34'), 'searching "quinoa" finds it: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/bk3-cards-${tag}.png` });
  await p.getByRole('button', { name: 'How to make Warm apple cinnamon quinoa' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Apple & Cinnamon Quinoa/.test(vid) && /At Home With Shay/.test(vid) && !/\bmin\b/.test(vid), 'b34 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/each grain shows a tiny white curl/.test(sheet) && /⅓ cup plain nonfat Greek yogurt/.test(sheet), 'b34 shows how to tell it is done and the exact amounts');
  ok(await p.getByText('Before you start:').count() === 1, 'b34 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/bk3-b34-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'breakfasts3 OK'); process.exit(bad ? 1 : 0);
