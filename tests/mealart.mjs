// LB2: every meal idea card and every recipe shows a small picture of its kind (drawn in code, 8 kinds), and a recipe opens at its top.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5474); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const p = await openApp(b, 5474, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  // The picker: all 8 kinds are used by the real meal list, every kind draws something, and it never throws.
  const kinds = await p.evaluate(async () => {
    const { mealKind, mealKindName, MEAL_KINDS } = await import('./js/screens/recipeview.js'); const { buildMealIdeas, loadIdeas } = await import('./js/mealideas.js'); await loadIdeas(); const { FOODS } = await import('./js/data/foods.js');
    const all = buildMealIdeas(FOODS); const by = {}; for (const m of all) by[m.id] = mealKind(m);
    return { by, used: [...new Set(Object.values(by))].sort(), all: [...MEAL_KINDS].sort(), odd: [mealKind(null), mealKind({}), mealKind({ slot: 'zzz' })], names: MEAL_KINDS.map(mealKindName) };
  });
  ok(kinds.used.join() === kinds.all.join() && kinds.all.length === 8, 'all 8 kinds are used: ' + kinds.used.join());
  ok(kinds.by.l9 === 'soup' && kinds.by.l13 === 'soup' && kinds.by.l12 === 'bowl' && kinds.by.d1 === 'sheetpan' && kinds.by.l10 === 'nocook' && kinds.by.s1 === 'snack' && kinds.by.b2 === 'breakfast' && kinds.by.l14 === 'lunch' && kinds.by.l15 === 'lunch' && kinds.by.l16 === 'nocook' && kinds.by.l8 === 'nocook' && kinds.by.d2 === 'dinner', 'kinds match the meals');
  ok(kinds.odd.every((k) => k === 'lunch') && kinds.names.every((n) => n && n !== 'Meal'), 'odd input is safe and every kind has a plain name');
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  const cards = await p.locator('[data-idea]').evaluateAll((els) => els.map((e) => { const a = e.querySelector('.meal-art'); const r = a && a.getBoundingClientRect(); const n = e.querySelector('b').getBoundingClientRect(); return { id: e.dataset.idea, kind: a && a.dataset.kind, drawn: a ? a.querySelectorAll('svg > *').length : 0, hidden: a && a.getAttribute('aria-hidden'), w: r ? r.width : 0, h: r ? r.height : 0, clear: r ? r.right <= n.left + 1 : false, img: e.querySelectorAll('img').length }; }));
  ok(cards.length === 62 && cards.every((c) => c.kind === kinds.by[c.id] && c.drawn >= 3), 'every lunch card has its picture');
  ok(cards.every((c) => c.w === 48 && c.h === 48 && c.clear && c.hidden === 'true' && c.img === 0), 'pictures are round 48px tiles beside the name, hidden from screen readers, no image files');
  await p.locator('[data-idea="l12"]').scrollIntoViewIfNeeded();
  if (shots) await p.screenshot({ path: `${shots}/art-list-${dark ? 'dark' : 'light'}-${zoom}.png` });
  // Open a recipe from far down the list: it starts at the top, with its picture and the kind in words.
  await p.locator('[data-idea="l16"]').scrollIntoViewIfNeeded();
  await p.getByRole('button', { name: 'How to make Cobb salad' }).tap(); await p.waitForTimeout(350);
  const rec = await p.evaluate(() => { const sh = document.querySelector('.sheet'); const a = document.querySelector('#recipe-art .meal-art'); const r = a.getBoundingClientRect(); return { top: sh.scrollTop, kind: a.dataset.kind, text: document.querySelector('#recipe-art').innerText.trim(), visible: r.top >= 0 && r.bottom <= innerHeight, w: r.width }; });
  ok(rec.top === 0 && rec.visible, 'a recipe opens at its top (scrollTop ' + rec.top + ')');
  ok(rec.kind === 'nocook' && rec.text === 'Salad or cold plate' && rec.w === 64, 'recipe shows its picture and says what kind of meal it is: ' + rec.text);
  if (shots) await p.screenshot({ path: `${shots}/art-recipe-${dark ? 'dark' : 'light'}-${zoom}.png` });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'mealart OK'); process.exit(bad ? 1 : 0);
