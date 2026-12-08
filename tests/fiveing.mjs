// Phase 23 R16: the 8 five-ingredient meals (l43-l46, d45-d48) show in Meal ideas with honest numbers,
// open full recipes, really have five ingredients (salt, pepper, oil and water not counted), and carry a checked video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { WEEK_RECIPES } from '../js/data/recipes-week.js';
import { IDEAS } from '../js/data/recipes-ideas.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['l43', 'l44', 'l45', 'l46', 'd45', 'd46', 'd47', 'd48'];
const FREE = /^(Salt|Olive oil|Cooking oil|Water)\b/; // the things the roadmap says are not counted
// Pure checks first.
ok(IDS.every((id) => WEEK_RECIPES[id]), 'the file holds the 8 five-ingredient meals');
await loadIdeas(); const all = buildMealIdeas(FOODS); const meals = all.filter((m) => IDS.includes(m.id));
ok(meals.length === 8 && meals.every((m) => m.calories >= 300 && m.calories <= 650 && m.protein >= 20), 'all 8 resolve with sensible numbers: ' + meals.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(meals.every((m) => /^5-ingredient /.test(m.name) && /^Five ingredients: /.test(m.hint)), 'every name starts with "5-ingredient" and every line names the five');
for (const id of IDS) {
  const r = WEEK_RECIPES[id]; const v = r.video; const steps = r.steps.join(' ');
  const need = r.need.slice(0, -1).filter((n) => !FREE.test(n)); const amounts = r.amounts.slice(0, -1).filter((a) => !/salt|olive oil|cooking oil/i.test(a));
  ok(need.length === 5 && amounts.length === 5, id + ' needs exactly five ingredients besides salt, pepper, oil and water: ' + need.join(' | '));
  const foods = IDEAS.find((i) => i[0] === id)[4].map((f) => f[0]).filter((n) => !/^Olive oil$/.test(n));
  ok(foods.length === 5, id + ' card is built from the same five foods: ' + foods.join(' | '));
  ok(/water/i.test(r.before[0]) && /^Five ingredients, not counting salt, pepper, oil and water\.$/.test(r.before[0]) && r.before.length >= 2, id + ' says what is not counted');
  ok(!/garlic powder|paprika|cumin|chili|oregano|butter\b/i.test(JSON.stringify([r.need, r.amounts, r.steps])), id + ' sneaks in no sixth ingredient');
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(r.serves === '1 person' && r.need.length === r.amounts.length, id + ' is for one person and both lists match');
  ok(/no cooking/.test(r.time) || /(It is|is|are) done when/.test(steps), id + ' says how to tell it is done (unless nothing is cooked)');
  ok(r.steps.length >= 7 && r.swaps.length === 3 && r.mistakes.length === 2 && r.tip && r.keep, id + ' has the full in-depth shape');
}
ok(new Set(IDS.map((id) => WEEK_RECIPES[id].video.id)).size === 8, 'eight different videos');
const text = (id) => JSON.stringify(WEEK_RECIPES[id]);
ok(/no pink, 165°F \(74°C\)/.test(text('d45')) && /no pink left, 165°F \(74°C\)/.test(text('d47')), 'chicken and ground turkey name 165°F');
ok(/145°F \(63°C\)/.test(text('d46')), 'salmon names 145°F');
ok(['d45', 'd46', 'd47'].every((id) => /Wash your hands/.test(text(id))), 'raw meat and fish: wash hands');
ok(filterIdeas(all, { tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'l44,l46,d48', 'three of them are vegetarian');
for (const q of ['5-ingredient', '5 ingredient', 'five ingredients']) ok(filterIdeas(all, { query: q }).map((m) => m.id).join() === IDS.join(), `searching "${q}" finds exactly these 8`);
ok(!/lose weight|burn fat|detox|cleanse|healthier|guilt/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5649); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5649, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.slice(42, 46).join() === 'l43,l44,l45,l46', 'the 4 five-ingredient lunches follow the first 42 in Lunch: ' + ids.slice(41).join());
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.slice(44, 48).join() === 'd45,d46,d47,d48', 'the 4 five-ingredient dinners follow the first 44 in Dinner: ' + ids.slice(43).join());
  await p.locator('#idea-search').fill('5 ingredient'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.join() === IDS.join(), 'searching "5 ingredient" shows all 8, whichever meal is picked: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/five-cards-${tag}.png` });
  await p.getByRole('button', { name: 'How to make 5-ingredient salsa chicken with rice and beans' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Salsa Chicken Skillet/.test(vid) && !/\bmin\b/.test(vid), 'd45 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/Five ingredients, not counting salt, pepper, oil and water\./.test(sheet) && /165°F \(74°C\)/.test(sheet) && /Wash your hands/.test(sheet), 'd45 shows the five-ingredient line, the safe temperature and the hand-washing line');
  ok(await p.getByText('Before you start:').count() === 1, 'd45 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/five-d45-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'fiveing OK'); process.exit(bad ? 1 : 0);
