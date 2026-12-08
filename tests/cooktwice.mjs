// Phase 23 R10: "Cook once, eat twice" (6 batch dinners, each with a next-day meal from the leftovers) and a shopping list button on every recipe.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { FOODS } from '../js/data/foods.js';
import { loadIdeas, buildMealIdeas, FILTERS } from '../js/mealideas.js';
import { RECIPES, shoppingItems, shoppingText } from '../js/data/recipes.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// ---- data ----
await loadIdeas(); const ideas = buildMealIdeas(FOODS); const byId = new Map(ideas.map((m) => [m.id, m]));
const twice = ideas.filter((m) => m.tags.includes('twice'));
ok(FILTERS.some(([id, l]) => id === 'twice' && l === 'Cook once, eat twice'), 'there is a Cook once, eat twice filter');
ok(twice.length === 12, 'batch meals come in pairs: ' + twice.length);
for (const m of twice) {
  const r = RECIPES[m.id]; const t = r && r.twice;
  ok(t && (t.next || t.from) && !(t.next && t.from), m.id + ' links to its pair');
  const other = t && byId.get(t.next || t.from); const back = other && RECIPES[other.id] && RECIPES[other.id].twice;
  ok(other && other.name === t.name, m.id + ' names its pair exactly: ' + (t && t.name));
  ok(back && (t.next ? back.from === m.id : back.next === m.id), m.id + ' and its pair point at each other');
  ok(other && t.slot && other.slot === t.slot.toLowerCase(), m.id + ' says the right meal slot for its pair');
  if (t && t.next) ok(typeof t.save === 'string' && t.save.length > 10 && /tomorrow|freez|fridge/i.test(r.steps.join(' ')), m.id + ' says what to save for tomorrow');
  if (t && t.from) ok(/No leftovers\?/.test((r.before || []).join(' ')), m.id + ' says what to do without leftovers');
  ok(m.protein >= 20 && m.calories >= 300 && m.calories <= 700, m.id + ' has honest, sensible numbers: ' + m.calories + ' cal, ' + m.protein + ' g');
  ok(r.steps.length >= 5 && r.amounts.length === r.need.length && r.mistakes.length >= 2 && r.swaps.length >= 2 && r.keep, m.id + ' has the full in-depth recipe');
}
ok(/165°F/.test(RECIPES.d27.steps.join(' ')) && /165°F/.test(RECIPES.d28.steps.join(' ')), 'poultry is cooked to 165°F');
ok(/steaming hot/.test(RECIPES.l26.steps.join(' ')), 'leftover chili is reheated until steaming hot');
ok(/165°F \(74°C\)/.test(RECIPES.d30.steps.join(' ')) && /145°F \(63°C\)/.test(RECIPES.d31.steps.join(' ')), 'part 2: chicken to 165°F, salmon to 145°F');
ok(/steaming hot/.test(RECIPES.l28.steps.join(' ')) && /steaming hot/.test(RECIPES.l30.steps.join(' ')), 'part 2: reheated leftovers are steaming hot');
ok(twice.filter((m) => m.slot === 'dinner').length === 6 && twice.filter((m) => m.slot === 'lunch').length === 6, '6 batch dinners and 6 next-day lunches');
// The shopping list: every recipe gives one, foods only (no pans or bowls).
for (const m of ideas) {
  if (!RECIPES[m.id]) continue; const items = shoppingItems(m);
  ok(items.length >= 1 && shoppingText(m).startsWith('Shopping list: ' + m.name), m.id + ' has a shopping list');
  ok(!items.some((x) => /^(A|An) [^,]*\b(pan|pot|bowl|tray|knife|plate|jar)\b/i.test(x) && !/\bof\b/.test(x)), m.id + ' shopping list has no tools: ' + items.join(' | '));
}
ok(shoppingItems({ id: 'nope' }).length === 0 && shoppingText(null) === '', 'unknown meals give an empty list, no crash');
ok(shoppingItems(byId.get('d28')).length === 7 && shoppingItems(byId.get('d28'))[0] === '1 lb (450 g) raw lean ground turkey', 'the chili list is the 7 foods with amounts');

// ---- in the app ----
const srv = await serve(5483); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS;
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5483, emptySeed(), { errs, dark });
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await p.evaluate(() => { try { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); } catch {} });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(400);
  const chip = p.locator('#idea-filters [data-tag="twice"]');
  ok((await chip.innerText()).trim() === 'Cook once, eat twice', 'the chip is there');
  const box = await chip.boundingBox(); const vw = await p.evaluate(() => innerWidth);
  ok(box && box.height >= 40 && box.x >= 0 && box.x + box.width <= vw, 'the chip is fully on screen: ' + JSON.stringify(box));
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await chip.tap(); await p.waitForTimeout(200);
  let ids = await p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  ok(ids.join() === 'd27,d28,d29,d30,d31,d32', 'the chip shows the batch dinners: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/twice-chip-${tag}.png` });
  await p.getByRole('button', { name: 'How to make Big-pot turkey and bean chili' }).tap(); await p.waitForTimeout(300);
  const note = await p.locator('#recipe-twice').innerText();
  ok(/Cook once, eat twice/.test(note) && /Chili-stuffed baked potato/.test(note) && /Save tonight:/.test(note), 'the batch recipe explains tomorrow: ' + note);
  const shop = p.locator('#recipe-shop'); const sb = await shop.boundingBox();
  ok(sb && sb.height >= 48 && /Copy shopping list/.test(await shop.innerText()), 'a Copy shopping list button, at least 48px tall');
  await shop.tap(); await p.waitForTimeout(300);
  ok(/copied|did not copy/i.test(await p.locator('#recipe-shop-note').innerText()), 'tapping it says what happened');
  const clip = await p.evaluate(() => navigator.clipboard.readText()).catch(() => null);
  if (clip !== null) ok(/^Shopping list: Big-pot turkey and bean chili\n• 1 lb/.test(clip) && !/wooden spoon/.test(clip), 'the copied list has the foods and no tools: ' + clip);
  if (shots) await p.screenshot({ path: `${shots}/twice-d28-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.locator('#recipe-twice-open').tap(); await p.waitForTimeout(300);
  const note2 = await p.locator('#recipe-twice').innerText();
  ok(/Made from leftovers/.test(note2) && /Big-pot turkey and bean chili/.test(note2), 'the button opens the leftovers recipe: ' + note2);
  ok(await p.getByText('No leftovers?', { exact: false }).count() === 1, 'it says what to do without leftovers');
  if (shots) await p.screenshot({ path: `${shots}/twice-l26-${tag}.png`, fullPage: true });
  await p.locator('#recipe-twice-open').tap(); await p.waitForTimeout(300);
  ok(/Cook once, eat twice/.test(await p.locator('#recipe-twice').innerText()), 'and back again');
  // An ordinary recipe has the shopping button and no eat-twice note.
  await p.getByRole('button', { name: 'Back to meal ideas' }).last().tap(); await p.waitForTimeout(200);
  await chip.tap(); await p.locator('#idea-search').fill('frittata'); await p.waitForTimeout(200);
  await p.getByRole('button', { name: 'How to make Mushroom and spinach frittata' }).tap(); await p.waitForTimeout(300);
  ok(await p.locator('#recipe-shop').count() === 1 && await p.locator('#recipe-twice').count() === 0, 'ordinary recipes get the shopping button only');
  await p.context().close();
}
await b.close(); srv.kill ? srv.kill() : srv.close && srv.close();
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
console.log(bad ? `${bad} FAILED` : 'cooktwice: all passed'); process.exit(bad ? 1 : 0);
