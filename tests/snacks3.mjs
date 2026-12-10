// LB12 batch 4 (2026-12-08): the 8 extra snacks (s23-s30) show in Meal ideas with honest numbers,
// open full recipes, say how to tell the cooked ones are done, and carry a checked video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { WEEK_RECIPES } from '../js/data/recipes-week.js';
import { IDEAS } from '../js/data/recipes-ideas.js'; import { TAGS } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['s23', 's24', 's25', 's26', 's27', 's28', 's29', 's30'];
// Pure checks first.
ok(IDS.every((id) => WEEK_RECIPES[id]), 'the file holds the 8 snacks');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.slot === 'snacks' && m.calories >= 150 && m.calories <= 330 && m.protein >= 12), 'all 8 are snacks of 150 to 330 calories with at least 12 g protein: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(IDEAS.findIndex((i) => i[0] === 's23') === IDEAS.findIndex((i) => i[0] === 's22') + 1, 'they sit right after s22, so snacks stay together');
for (const id of IDS) {
  const r = WEEK_RECIPES[id]; const v = r.video; const steps = r.steps.join(' ');
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.title.length <= 80 && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(r.need.length === r.amounts.length && r.need[r.need.length - 1] === r.amounts[r.amounts.length - 1], id + ' both lists match and end with the tools');
  ok(/no cooking/.test(r.time) === /\bnocook\b/.test(TAGS[id]), id + ' says "no cooking" exactly when it has the No cooking tag');
  ok(/no cooking/.test(r.time) || /(It is|is|are) done when/.test(steps), id + ' says how to tell it is done (unless nothing is cooked)');
  ok(r.steps.length >= 6 && r.before.length === 2 && r.swaps.length === 3 && r.mistakes.length === 2 && r.tip && r.keep, id + ' has the full in-depth shape');
  ok(/\bveg\b/.test(TAGS[id]) === !/ham|sausage|bacon|chicken|turkey|salmon|tuna/i.test(JSON.stringify([r.need, r.amounts])), id + ' is tagged vegetarian exactly when it has no meat or fish');
}
ok(new Set(IDS.map((id) => WEEK_RECIPES[id].video.id)).size === 8, 'eight different videos');
const text = (id) => JSON.stringify(WEEK_RECIPES[id]);
ok(/no runny egg is left/.test(text('s27')) && /45 seconds/.test(text('s27')) && /Wash your hands/.test(text('s27')), 'the mug eggs cook until no runny egg is left, in short bursts');
ok(/400°F \(200°C\)/.test(text('s30')) && /8 minutes/.test(text('s30')) && /oven mitts/.test(text('s30')) && /steaming hot/.test(WEEK_RECIPES.s30.keep), 'the pita pizza gives the oven heat, the minutes and a safe reheat');
ok(/within 3 days/.test(WEEK_RECIPES.s24.keep) && /more than 2 hours/.test(WEEK_RECIPES.s24.keep), 'smoked salmon says how long it keeps and not to leave it out');
ok(/at least 2 hours/.test(text('s23')) && /within 3 days/.test(WEEK_RECIPES.s23.keep) && /2 tablespoons chia seeds/.test(text('s23')), 'the chia pudding says how long to chill and how long it keeps');
ok(filterIdeas(all, { slot: 'snacks', tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 's23,s25,s26,s27,s28,s30', 'six of them are vegetarian');
ok(filterIdeas(all, { slot: 'snacks', tags: ['df'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 's29', 'one is dairy-free, and it really has no dairy: ' + WEEK_RECIPES.s29.need.join());
ok(!/butter|cheese|milk|yogurt|cream/i.test(JSON.stringify([WEEK_RECIPES.s29.need, WEEK_RECIPES.s29.amounts, WEEK_RECIPES.s29.steps])), 's29 names no dairy');
ok(filterIdeas(all, { slot: 'snacks', tags: ['nocook'] }).filter((m) => IDS.includes(m.id)).length === 6, 'six need no cooking');
ok(IDS.every((id) => !/\bbudget\b/.test(TAGS[id])), 'none carries the Budget tag');
ok(!/lose weight|burn fat|detox|cleanse|healthier|healthy|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5653); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5653, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Snacks', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.length === 38 && ids.slice(22, 30).join() === IDS.join(), 'the 8 new snacks follow the first 22 in Snacks: ' + ids.slice(21, 31).join());
  await p.locator('[data-idea="s23"]').scrollIntoViewIfNeeded();
  if (shots) await p.screenshot({ path: `${shots}/sn3-cards-${tag}.png` });
  await p.locator('#idea-search').fill('pita pizza'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.join() === 's30', 'searching "pita pizza" finds only it: ' + ids.join());
  await p.getByRole('button', { name: 'How to make Mini pita pizza' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Easy Pita Bread Pizza Recipe/.test(vid) && /Sip Bite Go/.test(vid) && !/\bmin\b/.test(vid), 's30 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/cheese is melted and bubbling/.test(sheet) && /¼ cup shredded mozzarella/.test(sheet), 's30 shows how to tell it is done and the exact amounts');
  ok(await p.getByText('Before you start:').count() === 1, 's30 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/sn3-s30-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'snacks3 OK'); process.exit(bad ? 1 : 0);
