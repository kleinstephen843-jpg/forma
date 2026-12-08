// Phase 23 R15: the 8 air fryer meals (l39-l42, d41-d44) show in Meal ideas with honest numbers,
// open full recipes, give oven directions for anyone without an air fryer, and carry a checked video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { WEEK_RECIPES } from '../js/data/recipes-week.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['l39', 'l40', 'l41', 'l42', 'd41', 'd42', 'd43', 'd44'];
// Pure checks first.
ok(IDS.every((id) => WEEK_RECIPES[id]), 'the file holds the 8 air fryer meals');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.calories >= 300 && m.calories <= 650 && m.protein >= 25), 'all 8 resolve with sensible numbers: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(meals.every((m) => /^Air fryer /.test(m.name)), 'every name starts with "Air fryer"');
for (const id of IDS) {
  const r = WEEK_RECIPES[id]; const v = r.video; const steps = r.steps.join(' ');
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(r.serves === '1 person' && /An air fryer/.test(r.need.at(-1)) && /An air fryer/.test(r.amounts.at(-1)), id + ' is for one person and lists the air fryer');
  ok(/^No air fryer\? Use the oven: heat it to 4(00|25)°F \(2[02]0°C\), line a baking tray with parchment paper, .*\d+ (to \d+ )?minutes/.test(r.before[2]), id + ' gives oven directions with a temperature and minutes: ' + r.before[2]);
  ok(/preheat button/.test(r.before[0]) && r.before.length === 3, id + ' starts with the preheat line');
  ok(/Cook at (400°F \(200°C\)|370°F \(190°C\)) for \d+/.test(steps) && /in one layer/.test(steps), id + ' names the air fryer temperature, the minutes and "one layer"');
  ok(/(It is|They are|is|are) done when/.test(steps), id + ' says how to tell it is done');
  ok(r.need.length === r.amounts.length && r.steps.length >= 8 && r.swaps.length === 3 && r.mistakes.length === 2 && r.tip && r.keep, id + ' has the full in-depth shape');
}
ok(new Set(IDS.map((id) => WEEK_RECIPES[id].video.id)).size === 8, 'eight different videos');
const text = (id) => JSON.stringify(WEEK_RECIPES[id]);
ok(/no pink, 165°F \(74°C\)/.test(text('l40')) && /165°F \(74°C\)/.test(text('d41')), 'chicken names 165°F');
ok(/145°F \(63°C\)/.test(text('d42')) && /Rest the chop on the plate for 3 minutes/.test(text('d42')), 'pork names 145°F and the 3 minute rest');
ok(/145°F \(63°C\)/.test(text('l39')) && /145°F \(63°C\)/.test(text('d43')), 'fish names 145°F');
ok(['l39', 'l40', 'd41', 'd42', 'd43'].every((id) => /Wash your hands/.test(text(id))), 'raw meat and fish: wash hands');
ok(filterIdeas(all, { tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'l41,l42,d44', 'three of them are vegetarian');
ok(filterIdeas(all, { query: 'air fryer' }).map((m) => m.id).join() === 'l39,l40,l41,l42,d41,d42,d43,d44', 'searching "air fryer" finds exactly these 8');
ok(!/lose weight|burn fat|detox|cleanse|healthier|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5648); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5648, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.slice(38, 42).join() === 'l39,l40,l41,l42', 'the 4 air fryer lunches follow the first 38 in Lunch: ' + ids.slice(37, 43).join());
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.slice(40, 44).join() === 'd41,d42,d43,d44', 'the 4 air fryer dinners follow the first 40 in Dinner: ' + ids.slice(39, 45).join());
  await p.locator('#idea-search').fill('air fryer'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.join() === IDS.join(), 'searching "air fryer" shows all 8, whichever meal is picked: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/af-cards-${tag}.png` });
  await p.getByRole('button', { name: 'How to make Air fryer pork chop with sweet potato and broccoli' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Everyday Family Cooking/.test(vid) && !/\bmin\b/.test(vid), 'd42 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/No air fryer\? Use the oven: heat it to 425°F/.test(sheet) && /145°F \(63°C\)/.test(sheet) && /Wash your hands/.test(sheet), 'd42 shows the oven directions, the safe temperature and the hand-washing line');
  ok(await p.getByText('Before you start:').count() === 1, 'd42 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/af-d42-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'airfryer OK'); process.exit(bad ? 1 : 0);
