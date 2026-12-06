import { buildMealIdeas, ideasFor, mealTotals, SLOTS, FILTERS, filterIdeas } from '../js/mealideas.js';
import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const all = buildMealIdeas(FOODS);
ok(all.length === 70, 'all 70 ideas resolve, got ' + all.length);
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
  ok(/^(https:\/\/www\.youtube\.com\/(results\?search_query=|watch\?v=[\w-]{11}$)|media\/recipes\/[\w.-]+\.mp4$)/.test(recipeVideoUrl(m)), m.name + ' video link (a search, one verified video, or our own file)');
}
ok(Object.keys(RECIPES).every((id) => all.some((m) => m.id === id)), 'no orphan recipes');
// R4: tags and the browse filters.
const tagIds = FILTERS.map(([id]) => id);
for (const m of all) {
  ok(Array.isArray(m.tags) && m.tags.every((t) => tagIds.includes(t)), m.id + ' tags are known filters');
  const r = RECIPES[m.id]; const first = Number((/\d+/.exec(r.time) || [99])[0]);
  ok(m.tags.includes('quick') === (first <= 10), m.id + ' "10 minutes" matches the recipe time (' + r.time + ')');
  ok(m.tags.includes('nocook') === /no cooking/i.test(r.time), m.id + ' "No cooking" matches the recipe time');
  if (m.tags.includes('veg')) ok(!/chicken|turkey|beef|pork|tuna|salmon|cod|shrimp|sausage|deli/i.test(m.items.map((i) => i.name).join(' ')), m.id + ' vegetarian has no meat or fish');
  if (m.tags.includes('nocook')) ok(!m.tags.includes('onepan'), m.id + ' no-cook is not one-pan');
}
ok(filterIdeas(all, { slot: 'breakfast' }).length === 16, '16 breakfasts');
ok(filterIdeas(all, { slot: 'lunch' }).length === 20, '20 lunches (R5, R8)');
ok(filterIdeas(all, { slot: 'dinner' }).length === 20, '20 dinners (R6, R8)');
ok(filterIdeas(all, { slot: 'snacks' }).length === 14, '14 snacks (R7)');
// R8: the Budget filter shows the 8 pantry meals, all with real protein.
{ const bud = all.filter((m) => m.tags.includes('budget')); ok(bud.length === 8 && bud.every((m) => m.protein >= 20 && /^(l1[7-9]|l20|d1[7-9]|d20)$/.test(m.id)), 'R8: 8 budget meals: ' + bud.map((m) => m.id + ' ' + m.protein + 'g').join(', '));
  ok(filterIdeas(all, { slot: 'dinner', tags: ['budget', 'veg'] }).map((m) => m.id).join() === 'd17,d19,d20', 'Budget plus Vegetarian dinners');
  ok(FILTERS.some(([id, l]) => id === 'budget' && l === 'Budget'), 'Budget chip exists'); }
ok(filterIdeas(all, { slot: 'snacks', query: 'yogurt' }).filter((m) => ['s11', 's13', 's14'].includes(m.id)).length === 3, 'R7 yogurt snacks are found by search');
for (const id of ['s7', 's8', 's9', 's10', 's11', 's12', 's13', 's14']) { const m = all.find((x) => x.id === id); ok(m && m.protein >= 9 && m.calories <= 330, id + ' is a real snack with protein: ' + (m && m.calories + ' cal, ' + m.protein + ' g')); }
ok(filterIdeas(all, { slot: 'dinner', query: 'stir-fry' }).filter((m) => ['d11', 'd16'].includes(m.id)).length === 2, 'R6 stir-fries are found by search');
ok(filterIdeas(all, { slot: 'lunch', query: 'soup' }).filter((m) => ['l9', 'l13'].includes(m.id)).length === 2, 'R5 soups are found by search');
ok(filterIdeas(all, { slot: 'breakfast', tags: ['nocook'] }).every((m) => m.slot === 'breakfast' && m.tags.includes('nocook')), 'slot plus filter');
ok(filterIdeas(all, { slot: 'breakfast', tags: ['veg', 'quick'] }).every((m) => m.tags.includes('veg') && m.tags.includes('quick')), 'two filters both apply');
const salmon = filterIdeas(all, { slot: 'breakfast', query: '  SALMON ' });
ok(salmon.length >= 2 && salmon.some((m) => m.slot === 'dinner') && salmon.some((m) => m.slot === 'lunch'), 'search looks across every meal');
ok(filterIdeas(all, { slot: 'lunch', query: 'overnight oats' }).map((m) => m.id).join() === 'b9', 'every word must match');
ok(filterIdeas(all, { slot: 'lunch', query: 'zzzz' }).length === 0, 'no match is an empty list');
ok(filterIdeas(all, { slot: 'breakfast', query: 'sauté' }).length === filterIdeas(all, { slot: 'breakfast', query: 'saute' }).length, 'accents ignored');
ok(filterIdeas(null, {}).length === 0 && filterIdeas(all).length === all.length, 'never throws');
console.log(bad ? 'FAILED' : 'mealideas ok (' + all.length + ')'); process.exit(bad ? 1 : 0);
