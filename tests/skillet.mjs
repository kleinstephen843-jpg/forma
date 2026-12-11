// LB12 batch 5: the 8 skillet meals (l47-l50, d49-d52) show in Meal ideas with honest numbers, open full recipes from the new
// js/data/recipes-pan.js, really cook in one pan, name the safe temperature for each meat or fish, and carry a checked video.
import fs from 'node:fs';
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { PAN_RECIPES } from '../js/data/recipes-pan.js';
import { RECIPES } from '../js/data/recipes.js';
import { IDEAS } from '../js/data/recipes-ideas.js';
import { TAGS, RECIPE_TIME } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['l47', 'l48', 'l49', 'l50', 'd49', 'd50', 'd51', 'd52'];
// Pure checks first.
ok(Object.keys(PAN_RECIPES).slice(0, 8).join() === IDS.join() && IDS.every((id) => RECIPES[id] === PAN_RECIPES[id]), 'the new file starts with the 8 skillet meals and recipes.js merges them in');
ok(fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8').includes("'./js/data/recipes-pan.js'"), 'the new file is in the offline shell list');
ok(fs.statSync(new URL('../js/data/recipes-pan.js', import.meta.url)).size <= 150 * 1024, 'the new file is under the 150 KB cap');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.calories >= 400 && m.calories <= 650 && m.protein >= 20), 'all 8 resolve with sensible numbers: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(meals.every((m) => /^Skillet /.test(m.name) && !/bowl|soup/i.test(m.name)), 'every name starts with "Skillet"');
ok(meals.slice(0, 4).every((m) => m.slot === 'lunch') && meals.slice(4).every((m) => m.slot === 'dinner'), 'four lunches and four dinners');
const text = (id) => JSON.stringify(PAN_RECIPES[id]);
for (const id of IDS) {
  const r = PAN_RECIPES[id]; const v = r.video; const steps = r.steps.join(' ');
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.title.length <= 80 && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(r.serves === '1 person' && r.need.length === r.amounts.length && r.need.length >= 6, id + ' is for one person and both lists match');
  ok(/skillet/i.test(r.need[r.need.length - 1]) && /one skillet/.test(r.before[0]) && r.before.length >= 2, id + ' says it cooks in one skillet');
  ok(!/\b(pot|saucepan|baking sheet|oven)\b/i.test(JSON.stringify([r.need, r.amounts, r.steps])), id + ' needs no second pan and no oven');
  ok(/(It is|is|are) done when/.test(steps) && /medium heat/.test(steps), id + ' names the heat and says how to tell it is done');
  ok(r.steps.length >= 8 && r.swaps.length === 3 && r.mistakes.length === 2 && r.mistakes.every((m) => m.wrong && m.fix) && r.tip && r.keep, id + ' has the full in-depth shape');
  ok(/steaming hot/.test(r.keep) && /fridge for \d days/.test(r.keep), id + ' says how long it keeps and to reheat until steaming hot');
  ok(r.time === RECIPE_TIME[id] && /^\d+ min$/.test(r.time) && parseInt(r.time, 10) > 10 && !/quick|nocook|budget/.test(TAGS[id]) && /\bonepan\b/.test(TAGS[id]), id + ' has the same time in both files, is One pan, and is not tagged 10 minutes, No cooking or Budget');
  // The card and the recipe agree: every food on the card is named in the recipe's list.
  const foods = IDEAS.find((i) => i[0] === id)[4].map((f) => f[0].split(/[,/(]/)[0].trim().toLowerCase().replace(/^canned /, '').replace(/s$/, ''));
  const list = r.amounts.join(' ').toLowerCase();
  ok(foods.every((f) => f.split(' ').some((w) => w.length >= 3 && list.includes(w))), id + ' recipe amounts name every food on the card: ' + foods.join(' | '));
}
ok(new Set(IDS.map((id) => PAN_RECIPES[id].video.id)).size === 8, 'eight different videos');
ok(/no pink left, 165°F \(74°C\)/.test(text('l47')) && /no pink, 165°F \(74°C\)/.test(text('d49')), 'ground turkey and chicken name 165°F');
ok(/no pink left, 160°F \(71°C\)/.test(text('d50')), 'ground beef names 160°F');
ok(/145°F \(63°C\)/.test(text('l48')) && /145°F \(63°C\)/.test(text('d51')), 'shrimp and salmon name 145°F');
ok(/whites are solid white and the yolks are firm/.test(text('l50')), 'the eggs cook until firm');
ok(['l47', 'l48', 'l50', 'd49', 'd50', 'd51'].every((id) => /Wash your hands/.test(text(id))), 'raw meat, fish and eggs: wash hands');
ok(/hot soapy water/.test(text('d49')), 'raw chicken: the knife and board get washed too');
ok(filterIdeas(all, { tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'l49,l50,d52', 'three of them are vegetarian');
ok(['l49', 'l50', 'd52'].every((id) => !/chicken|turkey|beef|shrimp|salmon|bacon|\bham\b|tuna|cod\b|tilapia/i.test(JSON.stringify([PAN_RECIPES[id].need, PAN_RECIPES[id].amounts, PAN_RECIPES[id].steps]))), 'the vegetarian ones name no meat or fish');
ok(filterIdeas(all, { tags: ['df'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'l48,d49,d51', 'three are dairy-free');
ok(['l48', 'd49', 'd51'].every((id) => !/butter|cheese|milk|yogurt|cream|parmesan|feta|cheddar/i.test(JSON.stringify([PAN_RECIPES[id].need, PAN_RECIPES[id].amounts, PAN_RECIPES[id].steps, PAN_RECIPES[id].swaps]))), 'the dairy-free ones name no dairy');
ok(['l48', 'd51'].every((id) => /\bfish\b/.test(TAGS[id])) && IDS.filter((id) => /\bfish\b/.test(TAGS[id])).length === 2, 'the shrimp and salmon meals carry the hidden fish tag');
ok(filterIdeas(all, { query: 'skillet' }).map((m) => m.id).join() === IDS.join(), 'searching "skillet" finds exactly these 8');
ok(!/lose weight|burn fat|detox|cleanse|healthier|healthy|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5654); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5654, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.length === 62 && ids.slice(46, 50).join() === 'l47,l48,l49,l50', 'the 4 skillet lunches follow the first 46 in Lunch: ' + ids.slice(45, 50).join());
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.length === 64 && ids.slice(48, 52).join() === 'd49,d50,d51,d52', 'the 4 skillet dinners follow the first 48 in Dinner: ' + ids.slice(47, 52).join());
  await p.locator('#idea-search').fill('skillet'); await p.waitForTimeout(250);
  ids = await cards(); ok(IDS.every((id) => ids.includes(id)) && ids.length === 9 && ids.includes('l62'), 'searching "skillet" shows all 8 (and the lunchbox chicken, which also cooks in a skillet), whichever meal is picked: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/skillet-cards-${tag}.png` });
  await p.getByRole('button', { name: 'How to make Skillet lemon chicken with potatoes and green beans' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/One pot chicken\/green beans\/potatoes/.test(vid) && /Jessie Sostre/.test(vid) && !/\bmin\b/.test(vid), 'd49 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/Everything cooks in one skillet/.test(sheet) && /165°F \(74°C\)/.test(sheet) && /Wash your hands/.test(sheet) && /5 oz raw boneless, skinless chicken breast/.test(sheet), 'd49 shows the one-skillet line, the safe temperature, the hand-washing line and the exact amounts');
  ok(await p.getByText('Before you start:').count() === 1, 'd49 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/skillet-d49-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'skillet OK'); process.exit(bad ? 1 : 0);
