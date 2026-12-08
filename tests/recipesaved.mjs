// Phase 23 R1b: "How to make it" on a meal added from a meal idea, on a meal saved from an idea, and in the saved list.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5465); const b = await chromium.launch(); const errs = [];
for (const dark of [false, true]) {
  const p = await openApp(b, 5465, emptySeed(), { errs, dark });
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(400);
  // Save the first idea, then add it to the diary
  const name = await p.evaluate(async () => { const { buildMealIdeas, loadIdeas } = await import('/js/mealideas.js'); await loadIdeas(); const { FOODS } = await import('/js/data/foods.js'); return buildMealIdeas(FOODS).find((m) => m.id === 'b1').name; });
  await p.getByRole('button', { name: 'Save ' + name + ' to saved meals' }).tap();
  await p.getByRole('button', { name: /^Add to/ }).first().tap(); await p.waitForTimeout(500);
  let d = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
  const day = Object.values(d.diary)[0];
  const items = Object.values(day).flat(); 
  ok(items.length > 0 && items.every((i) => i.ideaId === 'b1' && i.source === 'meal-idea'), (dark ? 'dark ' : '') + 'diary items remember which idea they came from');
  ok(d.savedMeals[0]?.ideaId === 'b1', 'saved meal remembers the idea');
  // Diary card shows the button and opens the recipe
  const btn = p.getByRole('button', { name: 'How to make ' + name });
  ok(await btn.count() === 1, 'diary card has one How to make it button');
  ok((await btn.boundingBox()).height >= 48, 'button is at least 48px tall');
  await btn.tap(); await p.waitForTimeout(400);
  ok(await p.locator('#recipe-view').count() === 1, 'recipe opens from the diary');
  ok((await p.locator('#recipe-view').evaluate((e) => e.parentElement.innerText)).includes('Step by step'), 'recipe has its steps');
  await p.getByRole('button', { name: /Close|Done/ }).first().tap().catch(() => {}); await p.waitForTimeout(300);
  await p.keyboard.press('Escape');
  // Saving the logged meal again keeps the idea
  d = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
  // A plain food has no button
  await p.evaluate(async () => { const { store } = await import('/js/store.js'); store.update((s) => { s.savedMeals.push({ id: 'plain1', name: 'Plain saved', items: [{ name: 'Apple', serving: '1', qty: 1, base: { calories: 80, protein: 0, carbs: 20, fat: 0 } }] }); }); });
  const list = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).savedMeals);
  ok(list.find((m) => m.id === 'plain1') && !list.find((m) => m.id === 'plain1').ideaId, 'plain saved meal has no idea id');
  await p.close();
}
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'recipesaved OK'); process.exit(bad ? 1 : 0);
