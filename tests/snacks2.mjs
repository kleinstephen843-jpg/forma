// LB12 batch 2 (2026-12-08): the 8 extra snacks (s15-s22) show in Meal ideas with honest numbers,
// open full recipes, say how to tell the eggs are done, and carry a checked video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { WEEK_RECIPES } from '../js/data/recipes-week.js';
import { IDEAS } from '../js/data/recipes-ideas.js'; import { TAGS } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['s15', 's16', 's17', 's18', 's19', 's20', 's21', 's22'];
// Pure checks first.
ok(IDS.every((id) => WEEK_RECIPES[id]), 'the file holds the 8 snacks');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.slot === 'snacks' && m.calories >= 150 && m.calories <= 330 && m.protein >= 9), 'all 8 are snacks of 150 to 330 calories with at least 9 g protein: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(IDEAS.findIndex((i) => i[0] === 's15') === IDEAS.findIndex((i) => i[0] === 's14') + 1, 'they sit right after s14, so snacks stay together');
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
ok(['s16', 's21'].every((id) => /12 minutes/.test(text(id)) && /yolks? (is|are) firm/.test(text(id))), 'boiled eggs: 12 minutes and a firm yolk');
ok(/within 2 days/.test(WEEK_RECIPES.s21.keep) && /more than 2 hours/.test(WEEK_RECIPES.s21.keep), 'deviled eggs say how long they keep and not to leave them out');
ok(/12 bites/.test(text('s15')) && /^6 \(/.test(WEEK_RECIPES.s15.serves) && /1 cup rolled oats/.test(text('s15')), 'the oat bites make 12 and the card shows 2');
ok(filterIdeas(all, { slot: 'snacks', tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 's15,s16,s17,s18,s20,s21,s22', 'seven of them are vegetarian');
ok(filterIdeas(all, { slot: 'snacks', tags: ['df'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 's16', 'one is dairy-free, and it really has no dairy: ' + WEEK_RECIPES.s16.need.join());
ok(!/butter|cheese|milk|yogurt/i.test(JSON.stringify([WEEK_RECIPES.s16.need, WEEK_RECIPES.s16.amounts, WEEK_RECIPES.s16.steps])), 's16 names no dairy (its swap to crackers aside)');
ok(!/lose weight|burn fat|detox|cleanse|healthier|healthy|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5651); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5651, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Snacks', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.length === 30 && ids.slice(14, 22).join() === IDS.join(), 'the 8 new snacks follow the first 14 in Snacks: ' + ids.slice(13, 23).join());
  await p.locator('[data-idea="s15"]').scrollIntoViewIfNeeded();
  if (shots) await p.screenshot({ path: `${shots}/sn-cards-${tag}.png` });
  await p.locator('#idea-search').fill('deviled eggs'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.includes('s21'), 'searching "deviled eggs" finds it: ' + ids.join());
  await p.getByRole('button', { name: 'How to make Deviled eggs with yogurt' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Creamy Deviled Eggs/.test(vid) && /The Mediterranean Dish/.test(vid) && !/\bmin\b/.test(vid), 's21 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/yolks are firm and pale yellow/.test(sheet) && /3 tablespoons plain nonfat Greek yogurt/.test(sheet), 's21 shows how to tell it is done and the exact amounts');
  ok(await p.getByText('Before you start:').count() === 1, 's21 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/sn-s21-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'snacks2 OK'); process.exit(bad ? 1 : 0);
