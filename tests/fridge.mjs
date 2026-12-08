// Phase 24 W7: the matcher (pure).
import { matchIdeas, groupsOf, GROUPS, wordFor } from '../js/fridge.js';
import { loadIdeas, buildMealIdeas } from '../js/mealideas.js'; import { FOODS } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
await loadIdeas(); const ideas = buildMealIdeas(FOODS);
ok(matchIdeas(ideas, []).length === 0, 'nothing ticked, nothing shown');
let m = matchIdeas(ideas, ['eggs', 'bread']); ok(m.length === 3 && m[0].all && /eggs/i.test(m[0].meal.name), 'eggs + bread: a full match first: ' + m.map((x) => x.meal.name));
ok(m.every((x) => x.missing.length <= 2 && x.have.length >= 1), 'at most 2 missing, at least 1 had');
m = matchIdeas(ideas, ['chicken', 'rice']); ok(m[0].have.length === 2 && m[0].missing.length <= 1 && m.every((x) => /chicken/i.test(x.meal.name)) && m.some((x) => /rice/i.test(x.meal.name)), 'chicken + rice finds chicken and rice meals first (R6 and R14 added more of them): ' + m.map((x) => x.meal.name));
ok(groupsOf('Green beans').join() === 'veg' && groupsOf('Black beans').join() === 'beans' && groupsOf('Olive oil').length === 0, 'green beans are a vegetable, oil is pantry');
ok(matchIdeas(ideas, ['avocado']).every((x) => x.have.includes('Avocado')), 'every result really uses what she ticked');
ok(GROUPS.every((g) => /^[a-z ,]{2,29}$/.test(wordFor(g.id))), 'every group has a clean word for the server: ' + GROUPS.map((g) => wordFor(g.id)).filter((w) => !/^[a-z ,]{2,29}$/.test(w)));
ok(matchIdeas(ideas, GROUPS.map((g) => g.id), 3).length === 3, 'ticking everything still gives 3');
console.log(bad ? bad + ' FAILED' : 'fridge ok'); process.exit(bad ? 1 : 0);
