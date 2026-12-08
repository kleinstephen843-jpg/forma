// Phase 23 R11: every recipe is checked for the things a beginner trips on. Pure test (no browser), so it runs in tests/run-fast.sh every time.
import { RECIPES } from '../js/data/recipes.js';
import { IDEAS } from '../js/data/recipes-ideas.js'; import { RECIPE_TIME } from '../js/data/recipes-tags.js';
import { FOODS } from '../js/data/foods.js';
import { mealKind } from '../js/screens/recipeview.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const food = new Map(FOODS.map((f) => [f.name, f]));
const amountOf = (r, word) => (r.amounts.find((a) => a.toLowerCase().includes(word)) || '');
ok(IDEAS.length >= 94, 'the list of meal ideas never shrinks: ' + IDEAS.length);
for (const [id, slot, name, , foods] of IDEAS) {
  const r = RECIPES[id]; ok(!!r, id + ' has a recipe'); if (!r) continue;
  // 1. Every part of the in-depth recipe is there (a tip is optional).
  for (const k of ['time', 'need', 'steps', 'serves', 'amounts', 'before', 'swaps', 'mistakes', 'keep', 'video']) ok(r[k] != null && r[k].length !== 0, `${id} ${name} has "${k}"`);
  ok(r.steps.length >= 2 && r.steps.every((s) => s.length <= 330 && /[.!]$/.test(s)), id + ' steps are short sentences');
  ok(Math.abs(r.need.length - r.amounts.length) <= 2, id + ' "what you need" and the exact amounts list the same things');
  // 2. Honest numbers: every food is in the food list, so the card's calories and protein are real.
  let cal = 0, pro = 0;
  for (const [fname, n] of foods) { const f = food.get(fname); ok(!!f, `${id} uses a food that is in the list: ${fname}`); if (f) { cal += f.calories * n; pro += f.protein * n; } }
  ok(cal >= 100 && cal <= 800 && pro >= 5, `${id} ${name} has sensible numbers: ${Math.round(cal)} cal, ${Math.round(pro)} g protein`);
  // 3. Safe cooking: when a step tells her to look for "no pink" or flaking fish, the steps also give the safe temperature.
  const steps = r.steps.join(' ');
  if (/no pink|hint of pink|flakes (apart|easily)/.test(steps)) ok(/1(45|60|65)°F/.test(steps), `${id} ${name}: the steps name the safe temperature`);
  // 4. One spelling for one country (the app is written in American English).
  ok(!/colour|flavour|\bgrey|favourite|yoghurt|\bcentre|avocado[^.]{0,40}\bstone/i.test(JSON.stringify(r)), id + ' uses American spellings');
  ok(!/—/.test(JSON.stringify(r)), id + ' has no long dashes (COPY.md)');
  // 4b. Words an American beginner knows (R11 part 2), and the extra lines are whole sentences.
  ok(!/baking paper|shop-bought|washing up|shrivelled|oven shelf|stock cube|straight away|the jug\b|keen on/i.test(JSON.stringify(r)), id + ' uses American kitchen words');
  ok(r.before.length >= 2 && r.swaps.length >= 2 && r.mistakes.every((m) => m.wrong && /[.!]$/.test(m.fix)) && /[.!]$/.test(r.keep), id + ' has full before, swaps, mistakes and keep lines');
  // 4c. Raw meat or fish in the amounts means the recipe says to wash your hands.
  const rawMeat = r.amounts.some((a) => /chicken|turkey|beef|pork|salmon|cod\b|tilapia|shrimp|sausage|fish|bacon/i.test(a) && !/cooked|canned|can |deli|rotisserie|leftover|saved|broth|sliced turkey|slices/i.test(a));
  if (rawMeat) ok(/wash your hands|wash them again/i.test(JSON.stringify(r)), `${id} ${name}: says to wash your hands after raw meat or fish`);
  // 4d. The video button shows at most 80 letters of a title, so a longer one would be cut mid-word (LB12, 2026-12-07).
  if (r.video && r.video.title) ok(r.video.title.length <= 80, `${id} ${name}: the video title fits the button (${r.video.title.length} letters)`);
  // 5. Anything called a bowl gets the bowl picture, and a soup gets the soup picture.
  if (/\bbowl\b/i.test(name) && slot !== 'snacks') ok(mealKind({ id, slot }) === 'bowl', `${id} ${name} shows the bowl picture`);
  if (/\bsoup\b/i.test(name) && !/pasta/i.test(name)) ok(mealKind({ id, slot }) === 'soup', `${id} ${name} shows the soup picture`);
}
// 6. Amounts that once disagreed with the numbers on the card stay fixed.
ok(/2 tablespoons/.test(amountOf(RECIPES.b1, 'walnut')), 'b1: half a serving of walnuts is 2 tablespoons');
ok(/2 tablespoons/.test(amountOf(RECIPES.b4, 'almond')), 'b4: half a serving of almonds is 2 tablespoons');
ok(RECIPES.l1.need.some((n) => /2 tablespoons vinaigrette/.test(n)) && RECIPES.l7.need.some((n) => /2 tablespoons vinaigrette/.test(n)), 'l1 and l7: the dressing is 2 tablespoons in both lists');
ok(RECIPES.b6.need.some((n) => /2 tablespoons peanut butter/.test(n)), 'b6: 2 tablespoons of peanut butter in both lists');
ok(/⅔ cup of water/.test(RECIPES.l6.steps.join(' ')), 'l6: a third of a cup of quinoa cooks in two-thirds of a cup of water');
// R12: the short time list the meal cards use (so the long text can load on demand) must say exactly what the recipes say.
ok(JSON.stringify(Object.keys(RECIPE_TIME).sort()) === JSON.stringify(Object.keys(RECIPES).sort()), 'RECIPE_TIME lists exactly the meals that have a recipe');
for (const id of Object.keys(RECIPES)) ok(RECIPE_TIME[id] === RECIPES[id].time, id + ': RECIPE_TIME matches the recipe time (' + RECIPE_TIME[id] + ' vs ' + RECIPES[id].time + ')');
console.log(bad ? bad + ' FAILED' : 'recipecheck OK (' + IDEAS.length + ' recipes)');
process.exit(bad ? 1 : 0);
