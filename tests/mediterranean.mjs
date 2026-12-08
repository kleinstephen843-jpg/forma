// Phase 23 R13: the 8 Mediterranean meals (l31-l34, d33-d36) show in Meal ideas with honest numbers and open full recipes with a checked video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { MED_RECIPES } from '../js/data/recipes-med.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['l31', 'l32', 'l33', 'l34', 'd33', 'd34', 'd35', 'd36'];
// Pure checks first.
ok(Object.keys(MED_RECIPES).join() === IDS.join(), 'the file holds exactly the 8 meals: ' + Object.keys(MED_RECIPES).join());
await loadIdeas(); const all = buildMealIdeas(FOODS); const med = all.filter((m) => IDS.includes(m.id));
ok(med.length === 8 && med.every((m) => m.calories >= 300 && m.calories <= 700 && m.protein >= 19), 'all 8 resolve with sensible numbers: ' + med.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
for (const id of IDS) { const v = MED_RECIPES[id].video; ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length'); }
ok(new Set(IDS.map((id) => MED_RECIPES[id].video.id)).size === 8, 'eight different videos');
const all4 = (id) => MED_RECIPES[id].steps.join(' ');
ok(/165°F \(74°C\)/.test(all4('d33')) && /145°F \(63°C\)/.test(all4('d34')), 'chicken and cod name their safe temperatures');
ok(/pink all over/.test(all4('d35')) && /wash your hands/i.test(JSON.stringify(MED_RECIPES.d35)) && /wash your hands/i.test(JSON.stringify(MED_RECIPES.d33)) && /Wash your hands/.test(JSON.stringify(MED_RECIPES.d34)), 'raw chicken, fish and shrimp: wash hands, and how to tell shrimp are done');
ok(filterIdeas(all, { slot: 'lunch', tags: ['nocook'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'l31,l32,l33', 'three of the lunches need no cooking');
const srv = await serve(5493); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const p = await openApp(b, 5493, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.slice(30, 34).join() === 'l31,l32,l33,l34', 'the 4 lunches follow the first 30 in Lunch: ' + ids.slice(29, 35).join());
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.slice(32, 36).join() === 'd33,d34,d35,d36', 'the 4 dinners follow the first 32 in Dinner: ' + ids.slice(31, 37).join());
  await p.locator('#idea-search').fill('feta'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.includes('d35'), 'searching "feta" finds the shrimp and orzo: ' + ids.join());
  await p.locator('[data-idea="d35"]').scrollIntoViewIfNeeded();
  if (shots) await p.screenshot({ path: `${shots}/med-cards-${dark ? 'dark' : 'light'}-${zoom}.png` });
  await p.getByRole('button', { name: 'How to make Shrimp and orzo with spinach and feta' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Lucy Parissi/.test(vid) && !/\bmin\b/.test(vid), 'd35 shows its video with no guessed length: ' + vid);
  ok(await p.getByText('Before you start:').count() === 1 && await p.getByText(/curled like the letter C/).count() >= 1, 'd35 has the in-depth sections and the doneness line');
  if (shots) await p.screenshot({ path: `${shots}/med-d35-${dark ? 'dark' : 'light'}-${zoom}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'mediterranean OK'); process.exit(bad ? 1 : 0);
