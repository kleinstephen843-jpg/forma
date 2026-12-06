// LB7: every food in the list is checked for wrong numbers. Pure test (no browser), so it runs in tests/run-fast.sh every time.
// Rule: calories must be within 20% of 4×protein + 4×carbs + 9×fat. Alcohol is excepted (its calories come from the alcohol),
// and so are a few high-fibre or sugar-alcohol foods whose printed label is honestly lower than the sum.
import { FOODS, searchFoods } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
ok(FOODS.length >= 1032, 'the list never shrinks (ids are positions): ' + FOODS.length);
ok(FOODS.every((f, i) => f.id === 'f' + i), 'ids are f0, f1, ... in order');
const ALCOHOL = /\b(wine|beer|seltzer|margarita|vodka|whiskey|gin|mimosa|sangria|spritz|spritzer|old fashioned|moscow mule|colada|cosmopolitan|bloody mary|martini|mojito|prosecco|champagne)\b/i;
const LABEL_OK = new Set(['Cereal, Fiber One', 'Protein bar, Quest', 'Protein bar, Built Bar']);   // fibre and sugar alcohols: the label is right
const off = [];
for (const f of FOODS) {
  const nums = [f.calories, f.protein, f.carbs, f.fat];
  ok(nums.every((x) => typeof x === 'number' && Number.isFinite(x) && x >= 0), f.id + ' ' + f.name + ' has real, non-negative numbers');
  ok(typeof f.name === 'string' && f.name.trim() === f.name && f.name.length >= 2, f.id + ' has a clean name');
  ok(typeof f.serving === 'string' && f.serving.trim() === f.serving && /[a-z0-9½¼¾⅓⅔]/i.test(f.serving), f.id + ' ' + f.name + ' has a serving');
  ok(f.calories <= 1500 && f.protein <= 120, f.id + ' ' + f.name + ' is one sensible serving: ' + f.calories + ' cal');
  ok(4 * f.protein <= f.calories * 1.2 + 8, f.id + ' ' + f.name + ' does not claim more protein than its calories allow');
  const est = 4 * f.protein + 4 * f.carbs + 9 * f.fat; const gap = Math.abs(f.calories - est);
  if (gap > 10 && gap / Math.max(f.calories, est) > 0.2 && !ALCOHOL.test(f.name) && !LABEL_OK.has(f.name)) off.push(`${f.id} ${f.name} (${f.serving}): ${f.calories} cal, but the protein, carbs and fat add up to ${Math.round(est)}`);
}
ok(off.length === 0, 'calories match protein, carbs and fat within 20%:\n  ' + off.join('\n  '));
// Every alcohol exception really is a drink, and every label exception still exists.
ok(FOODS.filter((f) => ALCOHOL.test(f.name)).every((f) => /Drinks|Wine & cocktails|Common foods|Restaurants|Meals|Mediterranean|sauce/i.test(f.category)), 'alcohol exceptions are drinks or dishes');
for (const n of LABEL_OK) ok(FOODS.some((f) => f.name === n), n + ' is still in the list');
// Duplicates: the same name may appear twice only with a clearly different serving (a teaspoon and a tablespoon of butter), or as a hidden twin.
const TWO_SIZES = new Set(['butter', 'hummus', 'feta cheese', 'kombucha', "mcdonald's chicken mcnuggets"]);
const by = new Map(); for (const f of FOODS) { const k = f.name.toLowerCase(); by.set(k, [...(by.get(k) || []), f]); }
for (const [k, list] of by) {
  if (list.length === 1) continue;
  const shown = list.filter((f) => !f._twin);
  ok(shown.length === 1 || (TWO_SIZES.has(k) && new Set(shown.map((f) => f.serving)).size === shown.length), 'duplicate name: ' + list.map((f) => `${f.id} ${f.name} (${f.serving})`).join(' and '));
}
ok(FOODS.filter((f) => f._twin).length === 7, 'seven hidden twins');
for (const q of ['tortilla chips', 'green tea', 'applesauce pouch', 'hard seltzer', 'cobb salad', 'chicken caesar salad', 'pita bread whole wheat']) {
  const hits = searchFoods(q).filter((f) => f.name.toLowerCase().replace(/,/g, '') === q);
  ok(hits.length === 1, `searching "${q}" shows it once, got ${hits.length}`);
}
ok(searchFoods('butter').filter((f) => f.name === 'Butter').length === 2, 'butter still shows both sizes');
ok(new Set(FOODS.map((f) => f.name.toLowerCase() + '|' + f.serving)).size === FOODS.length, 'no two foods share a name and a serving');
console.log(bad ? `${bad} FAILED` : `foodcheck: all passed (${FOODS.length} foods)`); process.exit(bad ? 1 : 0);
