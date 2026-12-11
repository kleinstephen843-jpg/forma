// LB12 batch 10: the 8 slow cooker dinners (d57-d64) show in Meal ideas with honest numbers, open full recipes from
// js/data/recipes-pan.js, each make 4 dinners and say so, name the safe temperature or the doneness sign, and carry a checked video.
import fs from 'node:fs';
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { PAN_RECIPES } from '../js/data/recipes-pan.js';
import { RECIPES } from '../js/data/recipes.js';
import { IDEAS } from '../js/data/recipes-ideas.js';
import { TAGS, RECIPE_TIME } from '../js/data/recipes-tags.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['d57', 'd58', 'd59', 'd60', 'd61', 'd62', 'd63', 'd64'];
const MEAT = ['d57', 'd59', 'd60', 'd61', 'd62', 'd64'], VEG = ['d58', 'd63'], DF = ['d57', 'd58', 'd59', 'd60', 'd62', 'd64'];
// Pure checks first.
ok(Object.keys(PAN_RECIPES).slice(40, 48).join() === IDS.join() && IDS.every((id) => RECIPES[id] === PAN_RECIPES[id]), 'the 8 slow cooker dinners follow the snacks in recipes-pan.js and recipes.js merges them in');
ok(fs.statSync(new URL('../js/data/recipes-pan.js', import.meta.url)).size <= 150 * 1024, 'the recipe file is under the 150 KB cap');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.calories >= 350 && m.calories <= 650 && m.protein >= 20), 'all 8 resolve with sensible numbers: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(meals.every((m) => /^Slow cooker /.test(m.name) && !/bowl|soup/i.test(m.name) && m.slot === 'dinner'), 'every one is a dinner whose name starts with "Slow cooker"');
ok(meals.every((m) => /Makes four (dinners|sandwiches)\.$/.test(m.note || m.desc || m.blurb || IDEAS.find((i) => i[0] === m.id)[3])), 'every card says it makes four');
const text = (id) => JSON.stringify(PAN_RECIPES[id]);
for (const id of IDS) {
  const r = PAN_RECIPES[id]; const v = r.video; const steps = r.steps.join(' '); const tools = r.need[r.need.length - 1];
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.title.length <= 80 && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(/^4 people \(the numbers are for one (plate|sandwich|serving)\)$/.test(r.serves) && /^This makes 4 dinners\./.test(r.before[0]) && r.before.length === 3, id + ' says it makes 4 and that the numbers are for one');
  ok(r.need.length === r.amounts.length && r.need.length >= 6 && /^A slow cooker \(4 to 6 quarts\)/.test(tools) && tools === r.amounts[r.amounts.length - 1], id + ' lists the slow cooker and both lists match');
  ok(/Put the lid on/.test(steps) && /\b(LOW|HIGH)\b/.test(steps) && /Leave the lid on while it cooks/.test(steps) && /It is done when|it is done when/.test(steps), id + ' names the setting, says to leave the lid on and how to tell it is done');
  ok(/a quarter of/.test(r.steps[r.steps.length - 1]) && /^For one (plate|sandwich|serving),|^Heat the rice\. For one plate,/.test(r.steps[r.steps.length - 1]), id + ' ends by serving a quarter');
  ok(r.steps.length >= 7 && r.steps.every((s) => s.length < 260) && r.swaps.length === 3 && r.mistakes.length === 2 && r.mistakes.every((m) => m.wrong && m.fix) && r.tip && r.keep, id + ' has the full in-depth shape');
  ok(/fridge within 2 hours/.test(r.keep) && /use within 3 days/.test(r.keep) && /steaming hot, 165°F \(74°C\)/.test(r.keep) && /not in the slow cooker/.test(r.keep), id + ' says how to keep leftovers and to reheat until steaming hot, not in the slow cooker');
  ok(r.time === RECIPE_TIME[id] && /^(15|20) min, then (4|8) hours in the slow cooker$/.test(r.time) && !/quick|nocook|budget/.test(TAGS[id]), id + ' has the same time in both files and is not tagged 10 minutes, No cooking or Budget');
  // The card and the recipe agree: every food on the card is named in the recipe's list.
  const foods = IDEAS.find((i) => i[0] === id)[4].map((f) => f[0].split(/[,/(]/)[0].trim().toLowerCase().replace(/^canned /, '').replace(/s$/, ''));
  const list = r.amounts.join(' ').toLowerCase();
  ok(foods.every((f) => f.split(' ').some((w) => w.length >= 3 && list.includes(w))), id + ' recipe amounts name every food on the card: ' + foods.join(' | '));
}
ok(new Set(IDS.map((id) => PAN_RECIPES[id].video.id)).size === 8 && !Object.keys(PAN_RECIPES).slice(0, 40).some((k) => IDS.some((id) => PAN_RECIPES[id].video.id === PAN_RECIPES[k].video.id)), 'eight different videos, none shared with earlier meals in the file');
ok(MEAT.every((id) => /Wash your hands with soap/.test(text(id)) && /thaw it in the fridge overnight/.test(text(id))), 'raw meat: wash hands, and thaw frozen meat first');
ok(/165°F \(74°C\) in the thickest part, with no pink inside/.test(text('d57')), 'the chicken dinner names 165°F');
ok(/breaks apart when you press it/.test(text('d59')), 'the beef stew says how to tell the beef is tender');
ok(/165°F \(74°C\) in the thickest part, with no pink inside/.test(text('d62')), 'the chicken cacciatore names 165°F');
ok(/145°F \(63°C\) on a food thermometer in the thickest part/.test(text('d64')) && /rest for 3 minutes/.test(text('d64')), 'the pork tenderloin names 145°F and a 3 minute rest');
ok(/pulls apart easily with a fork/.test(text('d60')) && /falls apart as soon as you push a fork into it/.test(text('d61')), 'the pot roast and the pulled pork say how to tell the meat is tender');
ok(/Dry beans need boiling first/.test(text('d63')), 'the bean chili says to use canned beans, not dry ones');
ok(filterIdeas(all, { tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === VEG.join(), 'two of them are vegetarian');
ok(VEG.every((id) => !/chicken|turkey|beef|pork|shrimp|salmon|bacon|\bham\b|tuna|cod\b|tilapia|meat/i.test(JSON.stringify([PAN_RECIPES[id].need, PAN_RECIPES[id].amounts, PAN_RECIPES[id].before, PAN_RECIPES[id].steps, PAN_RECIPES[id].swaps]))), 'the vegetarian ones name no meat or fish');
ok(filterIdeas(all, { tags: ['df'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === DF.join(), 'six of them are dairy-free');
ok(DF.every((id) => !/\bbutter\b|cheese|milk|yogurt|cream|parmesan|feta|cheddar/i.test(JSON.stringify([PAN_RECIPES[id].need, PAN_RECIPES[id].amounts, PAN_RECIPES[id].steps, PAN_RECIPES[id].swaps]))), 'the dairy-free ones name no dairy (butternut squash is not butter)');
ok(IDS.every((id) => !/\bfish\b/.test(TAGS[id])), 'none carries the hidden fish tag');
ok(filterIdeas(all, { query: 'slow cooker' }).map((m) => m.id).join() === 'd12,' + IDS.join(), 'searching "slow cooker" finds these 8 and the older salsa chicken: ' + filterIdeas(all, { query: 'slow cooker' }).map((m) => m.id).join());
ok(!/lose weight|burn fat|detox|cleanse|healthier|healthy|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5659); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5659, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.length === 64 && ids.slice(56).join() === IDS.join(), 'the 8 slow cooker dinners follow the first 56 in Dinner: ' + ids.slice(55).join());
  await p.locator('#idea-search').fill('slow cooker'); await p.waitForTimeout(250);
  ids = await cards(); ok(IDS.every((id) => ids.includes(id)) && ids.length === 9, 'searching "slow cooker" shows all 8 and the older one: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/slowcooker-cards-${tag}.png` });
  if (shots) await p.screenshot({ path: `${shots}/slowcooker-cardsfull-${tag}.png`, fullPage: true });
  await p.getByRole('button', { name: 'How to make Slow cooker teriyaki chicken with broccoli and rice' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Slow Cooker Teriyaki Chicken with Vegetables/.test(vid) && /OnePotChefShow/.test(vid) && !/\bmin\b/.test(vid), 'd57 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/This makes 4 dinners/.test(sheet) && /165°F \(74°C\)/.test(sheet) && /Wash your hands/.test(sheet) && /1½ lb boneless, skinless chicken thighs/.test(sheet) && /4 hours in the slow cooker/.test(sheet), 'd57 shows the makes-4 line, the safe temperature, the hand-washing line, the exact amounts and the time');
  ok(await p.getByText('Before you start:').count() === 1, 'd57 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/slowcooker-d57-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'slowcooker OK'); process.exit(bad ? 1 : 0);
