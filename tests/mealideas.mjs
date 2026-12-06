import { buildMealIdeas, ideasFor, mealTotals, SLOTS } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const all = buildMealIdeas(FOODS);
ok(all.length === 30, 'all 30 ideas resolve, got ' + all.length);
ok(new Set(all.map((m) => m.id)).size === all.length, 'unique ids');
for (const [slot] of SLOTS) ok(ideasFor(all, slot).length >= 4, 'enough ' + slot);
for (const m of all) {
  const min = m.slot === 'snacks' ? 8 : 20;
  ok(m.protein >= min, `${m.name} protein ${m.protein} >= ${min}`);
  ok(m.calories >= 100 && m.calories <= (m.slot === 'snacks' ? 350 : 750), `${m.name} calories ${m.calories}`);
  ok(m.items.length >= 1 && m.items.every((i) => i.qty > 0 && i.base.calories >= 0), m.name + ' items');
  ok(m.hint && m.hint.length < 120, m.name + ' hint');
}
ok(mealTotals([{ base: { calories: 100, protein: 10, carbs: 5, fat: 2 }, qty: 1.5 }]).calories === 150, 'totals');
// Every meal idea has a beginner-friendly recipe.
const { RECIPES, recipeVideoUrl } = await import('../js/data/recipes.js');
for (const m of all) {
  const r = RECIPES[m.id];
  ok(r && r.time && r.need.length >= 1 && r.steps.length >= 2, m.name + ' has a recipe');
  ok(r && r.steps.every((s) => s.length > 8 && s.length < 260), m.name + ' steps are short');
  ok(/^https:\/\/www\.youtube\.com\/(results\?search_query=|watch\?v=[\w-]{11}$)/.test(recipeVideoUrl(m)), m.name + ' video link (a search, or one verified video)');
}
ok(Object.keys(RECIPES).every((id) => all.some((m) => m.id === id)), 'no orphan recipes');
console.log(bad ? 'FAILED' : 'mealideas ok (' + all.length + ')'); process.exit(bad ? 1 : 0);
