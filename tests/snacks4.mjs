// LB12 batch 9 (2026-12-10): the 8 extra snacks (s31-s38) show in Meal ideas with honest numbers,
// open full recipes, say how to tell the cooked ones are done, and carry a checked video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { PAN_RECIPES } from '../js/data/recipes-pan.js';
import { IDEAS } from '../js/data/recipes-ideas.js'; import { TAGS } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['s31', 's32', 's33', 's34', 's35', 's36', 's37', 's38'];
// Pure checks first.
ok(IDS.every((id) => PAN_RECIPES[id]), 'the file holds the 8 snacks');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.slot === 'snacks' && m.calories >= 150 && m.calories <= 330 && m.protein >= 16), 'all 8 are snacks of 150 to 330 calories with at least 16 g protein: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(IDEAS.findIndex((i) => i[0] === 's31') === IDEAS.findIndex((i) => i[0] === 's30') + 1, 'they sit right after s30, so snacks stay together');
for (const id of IDS) {
  const r = PAN_RECIPES[id]; const v = r.video; const steps = r.steps.join(' ');
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.title.length <= 80 && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(r.need.length === r.amounts.length && r.need[r.need.length - 1] === r.amounts[r.amounts.length - 1], id + ' both lists match and end with the tools');
  ok(/no cooking/.test(r.time) === /\bnocook\b/.test(TAGS[id]), id + ' says "no cooking" exactly when it has the No cooking tag');
  ok(/no cooking/.test(r.time) || /(It is|is|are) done when/.test(steps), id + ' says how to tell it is done (unless nothing is cooked)');
  ok(r.steps.length >= 6 && r.before.length === 2 && r.swaps.length === 3 && r.mistakes.length === 2 && r.tip && r.keep, id + ' has the full in-depth shape');
  ok(/\bveg\b/.test(TAGS[id]) === !/\bham\b|sausage|bacon|chicken|turkey|salmon|tuna|shrimp/i.test(JSON.stringify([r.need, r.amounts])), id + ' is tagged vegetarian exactly when it has no meat or fish');
}
ok(new Set(IDS.map((id) => PAN_RECIPES[id].video.id)).size === 8, 'eight different videos');
const text = (id) => JSON.stringify(PAN_RECIPES[id]);
ok(Object.keys(PAN_RECIPES).slice(32, 40).join() === IDS.join(), 'they follow the breakfasts in recipes-pan.js');
for (const id of IDS) ok(/quick/.test(TAGS[id]) === (parseInt(PAN_RECIPES[id].time, 10) <= 10), id + ' has the 10 minutes tag exactly when it takes 10 minutes or less');
ok(/golden and crisp and the cheese is melted/.test(text('s32')) && /medium heat/.test(text('s32')) && /½ cup shredded mozzarella/.test(text('s32')), 'the quesadilla says the heat, the amount and how to tell it is done');
ok(/broiler/.test(text('s33')) && /2 to 3 minutes/.test(text('s33')) && /oven mitts/.test(text('s33')) && /Wash your hands/.test(text('s33')) && /keeps for 2 days/.test(text('s33')), 'the tuna melt gives the broiler minutes, oven mitts, hand washing and how long open tuna keeps');
ok(/already cooked/.test(text('s34')) && /Wash your hands/.test(text('s34')) && /more than 2 hours/.test(PAN_RECIPES.s34.keep) && /3 ounces cooked rotisserie chicken/.test(text('s34')), 'the chicken salad uses cooked chicken, says to wash hands and not to leave it out');
ok(/says \\"cooked\\"/.test(text('s37')) && /cold water/.test(text('s37')) && /Wash your hands/.test(text('s37')) && /same day/.test(PAN_RECIPES.s37.keep) && /more than 2 hours/.test(PAN_RECIPES.s37.keep) && /do not freeze them again/.test(PAN_RECIPES.s37.keep), 'the shrimp are bought cooked, thawed in cold water, eaten the same day and not left out');
ok(/1 cup low-fat chocolate milk/.test(text('s35')) && /½ scoop/.test(text('s35')) && /1½ teaspoons peanut butter/.test(text('s35')), 'the shake amounts match the card');
ok(filterIdeas(all, { slot: 'snacks', tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 's31,s32,s35,s36,s38', 'five of them are vegetarian');
ok(filterIdeas(all, { slot: 'snacks', tags: ['df'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 's37', 'one is dairy-free, and it really has no dairy: ' + PAN_RECIPES.s37.need.join());
ok(!/butter|cheese|milk|yogurt|cream/i.test(JSON.stringify([PAN_RECIPES.s37.need, PAN_RECIPES.s37.amounts, PAN_RECIPES.s37.steps])), 's37 names no dairy');
ok(/\bfish\b/.test(TAGS.s33) && /\bfish\b/.test(TAGS.s37) && IDS.filter((id) => /\bfish\b/.test(TAGS[id])).length === 2, 'the tuna melt and the shrimp carry the hidden fish tag, and nothing else does');
ok(filterIdeas(all, { slot: 'snacks', tags: ['nocook'] }).filter((m) => IDS.includes(m.id)).length === 5, 'five need no cooking');
ok(IDS.every((id) => !/\bbudget\b/.test(TAGS[id])), 'none carries the Budget tag');
ok(!/lose weight|burn fat|detox|cleanse|healthier|healthy|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5658); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5658, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Snacks', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.length === 38 && ids.slice(30).join() === IDS.join(), 'the 8 new snacks follow the first 30 in Snacks: ' + ids.slice(29).join());
  await p.locator('[data-idea="s31"]').scrollIntoViewIfNeeded();
  if (shots) await p.screenshot({ path: `${shots}/sn4-cards-${tag}.png` });
  await p.locator('#idea-search').fill('tuna melt'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.includes('s33') && !ids.includes('s31'), 'searching "tuna melt" finds the new snack: ' + ids.join());
  await p.getByRole('button', { name: 'How to make English muffin tuna melt' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/English Muffin Tuna Melts/.test(vid) && /Betty's Kitchen/.test(vid) && !/\bmin\b/.test(vid), 's33 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/cheese is melted and bubbling/.test(sheet) && /¼ cup shredded cheddar/.test(sheet), 's33 shows how to tell it is done and the exact amounts');
  ok(await p.getByText('Before you start:').count() === 1, 's33 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/sn4-s33-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'snacks4 OK'); process.exit(bad ? 1 : 0);
