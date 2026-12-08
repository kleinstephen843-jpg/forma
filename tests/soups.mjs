// Phase 23 R14: the 8 soups for the week (l35-l38, d37-d40) show in Meal ideas with honest numbers for ONE bowl,
// open full recipes that make 4 bowls, say how long each keeps in the fridge and the freezer, and carry a checked video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { WEEK_RECIPES } from '../js/data/recipes-week.js';
import { loadIdeas, buildMealIdeas, filterIdeas } from '../js/mealideas.js';
import { mealKind } from '../js/screens/recipeview.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const IDS = ['l35', 'l36', 'l37', 'l38', 'd37', 'd38', 'd39', 'd40'];
// Pure checks first.
ok(IDS.every((id) => WEEK_RECIPES[id]), 'the file holds the 8 soups');
await loadIdeas(); const all = buildMealIdeas(FOODS); const soups = all.filter((m) => IDS.includes(m.id));
ok(soups.length === 8 && soups.every((m) => m.calories >= 300 && m.calories <= 600 && m.protein >= 19), 'all 8 resolve with sensible numbers for one bowl: ' + soups.map((m) => `${m.id} ${m.calories}/${m.protein}`).join(', '));
ok(soups.every((m) => mealKind(m) === 'soup'), 'every one gets the soup picture');
for (const id of IDS) {
  const r = WEEK_RECIPES[id]; const v = r.video;
  ok(v && /^[\w-]{11}$/.test(v.id) && v.title && v.channel && v.minutes == null, id + ' has a video id, title and channel and no guessed length');
  ok(/^4 bowls/.test(r.serves) && /4 bowls on purpose/.test(r.before[0]), id + ' says it makes 4 bowls');
  ok(/fridge for 3 to 4 days/.test(r.keep) && /fr(ee|o)zen? for up to \d months|freezer for up to \d months/.test(r.keep) && /steaming hot all the way through/.test(r.keep), id + ' gives fridge and freezer times and how to reheat');
  ok(/cool on the counter for up to 1 hour/.test(r.steps.at(-1)), id + ' ends by cooling and storing the other three bowls');
  ok(r.need.length === r.amounts.length && r.steps.length >= 9 && r.swaps.length >= 2 && r.mistakes.length === 2 && r.tip, id + ' has the full in-depth shape');
}
ok(new Set(IDS.map((id) => WEEK_RECIPES[id].video.id)).size === 8, 'eight different videos');
const text = (id) => JSON.stringify(WEEK_RECIPES[id]);
ok(/no pink at all, 165°F \(74°C\)/.test(text('d37')) && /no pink at all, 160°F \(71°C\)/.test(text('d40')), 'ground turkey and ground beef name their safe temperatures');
ok(/Wash your hands/.test(text('d37')) && /Wash your hands/.test(text('d40')), 'raw meat: wash hands');
ok(filterIdeas(all, { tags: ['veg'] }).filter((m) => IDS.includes(m.id)).map((m) => m.id).join() === 'l36,l37,l38,d39', 'four of the soups are vegetarian');
ok(filterIdeas(all, { query: 'soup' }).filter((m) => IDS.includes(m.id)).length === 8, 'searching "soup" finds all 8, the minestrone too');
ok(!/lose weight|burn fat|detox|cleanse/i.test(IDS.map(text).join(' ')), 'no health or weight claims');
const srv = await serve(5647); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const p = await openApp(b, 5647, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(500);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(); ok(ids.slice(34, 38).join() === 'l35,l36,l37,l38', 'the 4 soup lunches follow the first 34 in Lunch: ' + ids.slice(33, 39).join());
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.slice(36, 40).join() === 'd37,d38,d39,d40', 'the 4 soup dinners follow the first 36 in Dinner: ' + ids.slice(35, 41).join());
  await p.locator('#idea-search').fill('kale'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.includes('l37'), 'searching "kale" finds the white bean soup: ' + ids.join());
  await p.locator('#idea-search').fill('taco'); await p.waitForTimeout(250);
  ids = await cards(); ok(ids.includes('d37'), 'searching "taco" finds the turkey taco soup: ' + ids.join());
  await p.locator('[data-idea="d37"]').scrollIntoViewIfNeeded();
  if (shots) await p.screenshot({ path: `${shots}/soup-cards-${dark ? 'dark' : 'light'}-${zoom}.png` });
  await p.getByRole('button', { name: 'How to make Turkey taco soup' }).tap(); await p.waitForTimeout(400);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/From Dorothy's Kitchen/.test(vid) && !/\bmin\b/.test(vid), 'd37 shows its video with no guessed length: ' + vid);
  const sheet = await p.locator('.sheet').last().innerText();
  ok(/4 bowls/.test(sheet) && /freezer for up to 3 months/.test(sheet) && /no pink at all/.test(sheet), 'd37 says 4 bowls, the freezer time and the doneness line');
  ok(await p.getByText('Before you start:').count() === 1, 'd37 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/soup-d37-${dark ? 'dark' : 'light'}-${zoom}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'soups OK'); process.exit(bad ? 1 : 0);
