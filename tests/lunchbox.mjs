// LB12 batch 7: the 8 lunchbox lunches (l55-l62) show in Meal ideas with honest numbers, open full recipes from
// js/data/recipes-pan.js, travel in a closed container, say how to keep them cold, and carry a checked video.
import fs from 'node:fs';
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { PAN_RECIPES } from '../js/data/recipes-pan.js';
import { RECIPES } from '../js/data/recipes.js';
import { IDEAS } from '../js/data/recipes-ideas.js';
import { TAGS, RECIPE_TIME } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['l55', 'l56', 'l57', 'l58', 'l59', 'l60', 'l61', 'l62'];
const NOCOOK = ['l55', 'l58', 'l59', 'l60', 'l61']; const COOKED = ['l56', 'l57', 'l62'];
// Pure checks first.
ok(Object.keys(PAN_RECIPES).slice(16, 24).join() === IDS.join() && IDS.every((id) => RECIPES[id] === PAN_RECIPES[id]), 'the 8 lunchbox lunches follow the sheet-pan meals in recipes-pan.js and recipes.js merges them in');
ok(fs.statSync(new URL('../js/data/recipes-pan.js', import.meta.url)).size <= 150 * 1024, 'the recipe file is under the 150 KB cap');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.calories >= 400 && m.calories <= 650 && m.protein >= 20), 'all 8 resolve with sensible numbers: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(meals.every((m) => /^Lunchbox /.test(m.name) && !/bowl|soup/i.test(m.name) && m.slot === 'lunch'), 'every one is a lunch whose name starts with "Lunchbox"');
const text = (id) => JSON.stringify(PAN_RECIPES[id]);
for (const id of IDS) {
  const r = PAN_RECIPES[id]; const v = r.video; const steps = r.steps.join(' ');
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.title.length <= 80 && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(r.serves === '1 person' && r.need.length === r.amounts.length && r.need.length >= 6, id + ' is for one person and both lists match');
  ok(/(lunch container|jar) with a (tight )?lid/.test(r.need[r.need.length - 1]) && r.need[r.need.length - 1] === r.amounts[r.amounts.length - 1], id + ' lists a container with a lid');
  ok(r.before.length === 3 && /packed cold/.test(r.before.join(' ')) && /ice pack/.test(r.before.join(' ')) && /fridge/.test(r.before.join(' ')), id + ' says up front that it is packed cold and how to keep it cold');
  ok(/[Cc]lose the lid|close it and put it in the fridge/.test(steps), id + ' ends packed with the lid closed');
  ok(r.steps.length >= 5 && r.steps.every((s) => s.length < 260) && r.swaps.length === 3 && r.mistakes.length === 2 && r.mistakes.every((m) => m.wrong && m.fix) && r.tip && r.keep, id + ' has the full in-depth shape');
  ok(/fridge/.test(r.keep) && (/ice pack and eat it within 4 hours/.test(r.keep) || /steaming hot/.test(r.keep)), id + ' says how to keep it: cold with an ice pack, or reheated until steaming hot');
  ok(r.time === RECIPE_TIME[id] && !/budget/.test(TAGS[id]), id + ' has the same time in both files and no Budget tag');
  // The card and the recipe agree: every food on the card is named in the recipe's list.
  const foods = IDEAS.find((i) => i[0] === id)[4].map((f) => f[0].split(/[,/(]/)[0].trim().toLowerCase().replace(/^canned /, '').replace(/s$/, ''));
  const list = r.amounts.join(' ').toLowerCase();
  ok(foods.every((f) => f.split(' ').some((w) => w.length >= 3 && list.includes(w))), id + ' recipe amounts name every food on the card: ' + foods.join(' | '));
}
for (const id of NOCOOK) {
  const r = PAN_RECIPES[id];
  ok(/^(5|10) min, no cooking$/.test(r.time) && /\bquick\b/.test(TAGS[id]) && /\bnocook\b/.test(TAGS[id]) && !/onepan/.test(TAGS[id]), id + ' is 10 minutes or less, No cooking, and not One pan');
  ok(!/\b(skillet|frying pan|saucepan|stove|oven|microwave|boil|heat)\b/i.test(JSON.stringify([r.need, r.amounts, r.steps])), id + ' really needs no stove, oven or microwave');
}
for (const id of COOKED) ok(/^\d+ min$/.test(RECIPE_TIME[id]) && parseInt(RECIPE_TIME[id], 10) > 10 && /\bonepan\b/.test(TAGS[id]) && !/quick|nocook/.test(TAGS[id]), id + ' cooks in one pan and is not tagged 10 minutes or No cooking');
ok(new Set(IDS.map((id) => PAN_RECIPES[id].video.id)).size === 8 && !Object.keys(PAN_RECIPES).slice(0, 16).some((k) => IDS.some((id) => PAN_RECIPES[id].video.id === PAN_RECIPES[k].video.id)), 'eight different videos, none shared with the earlier meals in this file');
ok(/no pink, 165°F \(74°C\)/.test(text('l62')) && /hot soapy water/.test(text('l62')) && /steaming hot all the way through/.test(PAN_RECIPES.l62.steps.join(' ')), 'raw chicken names 165°F, washing the knife and board, and reheating until steaming hot');
ok(/within 2 hours/.test(text('l62')), 'the cooked lunch goes into the fridge within 2 hours');
ok(['l55', 'l56', 'l60', 'l62'].every((id) => /Wash your hands/.test(text(id))), 'meat and fish: wash hands');
ok(/yolk is firm/.test(text('l57')), 'the eggs are boiled until the yolk is firm');
ok(filterIdeas(all, { tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'l57,l58,l59,l61', 'four of them are vegetarian');
ok(['l57', 'l58', 'l59', 'l61'].every((id) => !/chicken|turkey|beef|pork|shrimp|salmon|bacon|\bham\b|tuna|cod\b|tilapia/i.test(JSON.stringify([PAN_RECIPES[id].need, PAN_RECIPES[id].amounts, PAN_RECIPES[id].steps, PAN_RECIPES[id].swaps]))), 'the vegetarian ones name no meat or fish');
ok(filterIdeas(all, { tags: ['df'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'l62', 'one is dairy-free');
ok(!/butter|cheese|milk|yogurt|cream|parmesan|feta|cheddar/i.test(JSON.stringify([PAN_RECIPES.l62.need, PAN_RECIPES.l62.amounts, PAN_RECIPES.l62.steps, PAN_RECIPES.l62.swaps])), 'the dairy-free one names no dairy');
ok(/\bfish\b/.test(TAGS.l60) && IDS.filter((id) => /\bfish\b/.test(TAGS[id])).length === 1, 'the tuna lunch carries the hidden fish tag');
ok(filterIdeas(all, { query: 'lunchbox' }).map((m) => m.id).join() === IDS.join() + ',s8', 'searching "lunchbox" finds these 8 and the older pinwheel snack: ' + filterIdeas(all, { query: 'lunchbox' }).map((m) => m.id).join());
ok(!/lose weight|burn fat|detox|cleanse|healthier|healthy|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5656); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5656, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.slice(54, 62).join() === IDS.join(), 'the 8 lunchbox lunches follow the first 54 in Lunch: ' + ids.slice(53).join());
  await p.locator('#idea-search').fill('lunchbox'); await p.waitForTimeout(250);
  ids = await cards(); ok(IDS.every((id) => ids.includes(id)) && ids.length === 9, 'searching "lunchbox" shows all 8 (and the older pinwheel snack), whichever meal is picked: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/lunchbox-cards-${tag}.png` });
  await p.getByRole('button', { name: 'How to make Lunchbox chicken, rice and broccoli' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Simple & Fast Chicken Meal Prep/.test(vid) && /Taylor Makes/.test(vid) && !/\bmin\b/.test(vid), 'l62 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/packed cold and reheated at work/.test(sheet) && /165°F \(74°C\)/.test(sheet) && /Wash your hands/.test(sheet) && /5 oz raw chicken breast/.test(sheet), 'l62 shows the packing line, the safe temperature, the hand-washing line and the exact amounts');
  ok(await p.getByText('Before you start:').count() === 1, 'l62 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/lunchbox-l62-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'lunchbox OK'); process.exit(bad ? 1 : 0);
