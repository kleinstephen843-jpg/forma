// LB12 batch 6: the 8 sheet-pan meals (l51-l54, d53-d56) show in Meal ideas with honest numbers, open full recipes from
// js/data/recipes-pan.js, really roast on one baking sheet, name the safe temperature for each meat or fish, and carry a checked video.
import fs from 'node:fs';
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { PAN_RECIPES } from '../js/data/recipes-pan.js';
import { RECIPES } from '../js/data/recipes.js';
import { IDEAS } from '../js/data/recipes-ideas.js';
import { TAGS, RECIPE_TIME } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['l51', 'l52', 'l53', 'l54', 'd53', 'd54', 'd55', 'd56'];
// Pure checks first.
ok(Object.keys(PAN_RECIPES).slice(8, 16).join() === IDS.join() && IDS.every((id) => RECIPES[id] === PAN_RECIPES[id]), 'the 8 sheet-pan meals follow the skillet meals in recipes-pan.js and recipes.js merges them in');
ok(fs.statSync(new URL('../js/data/recipes-pan.js', import.meta.url)).size <= 150 * 1024, 'the recipe file is under the 150 KB cap');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.calories >= 400 && m.calories <= 650 && m.protein >= 20), 'all 8 resolve with sensible numbers: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(meals.every((m) => /^Sheet-pan /.test(m.name) && !/bowl|soup/i.test(m.name)), 'every name starts with "Sheet-pan"');
ok(meals.slice(0, 4).every((m) => m.slot === 'lunch') && meals.slice(4).every((m) => m.slot === 'dinner'), 'four lunches and four dinners');
const text = (id) => JSON.stringify(PAN_RECIPES[id]);
for (const id of IDS) {
  const r = PAN_RECIPES[id]; const v = r.video; const steps = r.steps.join(' ');
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.title.length <= 80 && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(r.serves === '1 person' && r.need.length === r.amounts.length && r.need.length >= 6, id + ' is for one person and both lists match');
  ok(/baking sheet/.test(r.need[r.need.length - 1]) && /oven mitts/.test(r.need[r.need.length - 1]) && /one baking sheet/.test(r.before[0]) && r.before.length === 3, id + ' says it roasts on one baking sheet and lists oven mitts');
  ok(!/\b(skillet|frying pan|saucepan|stove)\b/i.test(JSON.stringify([r.need, r.amounts, r.steps])), id + ' needs no pan on the stove');
  ok(/^Heat the oven to 425°F \(220°C\)\. Line the baking sheet/.test(r.steps[0]) && /middle rack/.test(steps) && /(It is|is|are) done when/.test(steps), id + ' starts by heating the oven, names the rack and says how to tell it is done');
  ok(/oven mitts/.test(steps), id + ' reminds her to use oven mitts');
  ok(r.steps.length >= 8 && r.steps.every((s) => s.length < 260) && r.swaps.length === 3 && r.mistakes.length === 2 && r.mistakes.every((m) => m.wrong && m.fix) && r.tip && r.keep, id + ' has the full in-depth shape');
  ok(/steaming hot/.test(r.keep) && /fridge for \d days/.test(r.keep), id + ' says how long it keeps and to reheat until steaming hot');
  ok(r.time === RECIPE_TIME[id] && /^\d+ min$/.test(r.time) && parseInt(r.time, 10) > 10 && !/quick|nocook|budget/.test(TAGS[id]) && /\bonepan\b/.test(TAGS[id]), id + ' has the same time in both files, is One pan, and is not tagged 10 minutes, No cooking or Budget');
  // The card and the recipe agree: every food on the card is named in the recipe's list.
  const foods = IDEAS.find((i) => i[0] === id)[4].map((f) => f[0].split(/[,/(]/)[0].trim().toLowerCase().replace(/^canned /, '').replace(/s$/, ''));
  const list = r.amounts.join(' ').toLowerCase();
  ok(foods.every((f) => f.split(' ').some((w) => w.length >= 3 && list.includes(w))), id + ' recipe amounts name every food on the card: ' + foods.join(' | '));
}
ok(new Set(IDS.map((id) => PAN_RECIPES[id].video.id)).size === 8 && !Object.keys(PAN_RECIPES).slice(0, 8).some((k) => IDS.some((id) => PAN_RECIPES[id].video.id === PAN_RECIPES[k].video.id)), 'eight different videos, none shared with the skillet meals');
ok(/no pink, 165°F \(74°C\)/.test(text('l51')) && /no pink left, 165°F \(74°C\)/.test(text('d54')), 'chicken and ground turkey name 165°F');
ok(/145°F \(63°C\) on a food thermometer/.test(text('d53')) && /rest for 3 minutes/.test(text('d53')), 'the pork chop names 145°F and a 3 minute rest');
ok(/145°F \(63°C\)/.test(text('l52')) && /145°F \(63°C\)/.test(text('d55')), 'shrimp and salmon name 145°F');
ok(['l51', 'l52', 'd53', 'd54', 'd55'].every((id) => /Wash your hands/.test(text(id))), 'raw meat and fish: wash hands');
ok(/hot soapy water/.test(text('l51')), 'raw chicken: the knife and board get washed too');
ok(filterIdeas(all, { tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'l53,l54,d56', 'three of them are vegetarian');
ok(['l53', 'l54', 'd56'].every((id) => !/chicken|turkey|beef|pork|shrimp|salmon|bacon|\bham\b|tuna|cod\b|tilapia/i.test(JSON.stringify([PAN_RECIPES[id].need, PAN_RECIPES[id].amounts, PAN_RECIPES[id].steps, PAN_RECIPES[id].swaps]))), 'the vegetarian ones name no meat or fish');
ok(filterIdeas(all, { tags: ['df'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'l51,l52,d53,d55,d56', 'five are dairy-free');
ok(['l51', 'l52', 'd53', 'd55', 'd56'].every((id) => !/butter|cheese|milk|yogurt|cream|parmesan|feta|cheddar/i.test(JSON.stringify([PAN_RECIPES[id].need, PAN_RECIPES[id].amounts, PAN_RECIPES[id].steps, PAN_RECIPES[id].swaps]))), 'the dairy-free ones name no dairy');
ok(['l52', 'd55'].every((id) => /\bfish\b/.test(TAGS[id])) && IDS.filter((id) => /\bfish\b/.test(TAGS[id])).length === 2, 'the shrimp and salmon meals carry the hidden fish tag');
ok(filterIdeas(all, { query: 'sheet-pan' }).map((m) => m.id).join() === 'l51,l52,l53,l54,d9,d14,d53,d54,d55,d56', 'searching "sheet-pan" finds these 8 and the 2 older sheet-pan dinners: ' + filterIdeas(all, { query: 'sheet-pan' }).map((m) => m.id).join());
ok(!/lose weight|burn fat|detox|cleanse|healthier|healthy|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5655); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5655, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.length === 62 && ids.slice(50, 54).join() === 'l51,l52,l53,l54', 'the 4 sheet-pan lunches follow the first 50 in Lunch: ' + ids.slice(49, 54).join());
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.length === 64 && ids.slice(52, 56).join() === 'd53,d54,d55,d56', 'the 4 sheet-pan dinners follow the first 52 in Dinner: ' + ids.slice(51, 56).join());
  await p.locator('#idea-search').fill('sheet-pan'); await p.waitForTimeout(250);
  ids = await cards(); ok(IDS.every((id) => ids.includes(id)) && ids.length === 10, 'searching "sheet-pan" shows all 8 (and the 2 older ones), whichever meal is picked: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/sheetpan-cards-${tag}.png` });
  await p.getByRole('button', { name: 'How to make Sheet-pan salmon with asparagus and sweet potato' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Sheet Pan Salmon & Asparagus/.test(vid) && /Wyse Guide/.test(vid) && !/\bmin\b/.test(vid), 'd55 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/Everything roasts on one baking sheet/.test(sheet) && /145°F \(63°C\)/.test(sheet) && /Wash your hands/.test(sheet) && /1 salmon fillet, about 5 oz raw/.test(sheet), 'd55 shows the one-sheet line, the safe temperature, the hand-washing line and the exact amounts');
  ok(await p.getByText('Before you start:').count() === 1, 'd55 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/sheetpan-d55-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'sheetpan OK'); process.exit(bad ? 1 : 0);
