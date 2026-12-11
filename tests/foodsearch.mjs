// Nick's plan step 2, part 2 (2026-12-11): smart search in Add food. When no food has every typed word,
// the foods with the most of the words are offered under one plain line instead of "No match yet".
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { searchFoods } from '../js/data/foods.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const near = (q) => searchFoods(q, 30, false, true), names = (l) => l.map((f) => f.name).join(' ; ');
// exact searches are the same with and without the new help, and are not marked "closest"
for (const q of ['egg', 'eggs', 'chicken breast', 'chiken brest', 'greek yogurt', '2 eggs', 'ban', 'two scrambled eggs and a slice of toast with butter']) {
  const a = searchFoods(q), n = near(q);
  ok(a.length > 0 && names(a) === names(n) && !n.close, 'unchanged and not "closest": ' + q);
}
// the other callers (describe a meal, dictation) are untouched: without the switch nothing is guessed
ok(searchFoods('chicken pineapple').length === 0 && searchFoods('banana xqzv', 4).length === 0, 'without the switch a half match still gives nothing');
// closest options
const c = near('chicken pineapple');
ok(c.close && c.length > 0 && c.length <= 6 && c.every((f) => /chicken|pineapple/i.test(f.name)), 'chicken pineapple: up to 6 closest: ' + names(c));
ok(c.some((f) => /pineapple/i.test(f.name)) && c.some((f) => /chicken/i.test(f.name)), 'both words get a food in the closest list');
const c2 = near('banana xqzv'); ok(c2.close && c2[0].name === 'Banana', 'one real word and one nonsense word: the plain food first: ' + names(c2));
const c3 = near('greek yogurt mango xqzv'); ok(c3.close && c3.length === 6 && c3.every((f) => /greek/i.test(f.name) && /yogurt/i.test(f.name)), 'foods with two of the words come before foods with one: ' + names(c3));
const c4 = near('salmon quinoa'); ok(c4.close && /salmon/i.test(names(c4)) && /quinoa/i.test(names(c4)), 'salmon quinoa offers both');
const n0 = near('xqzv'); ok(n0.length === 0, 'nonsense gives nothing'); ok(near('').length === 0, 'no words: nothing');

const PORT = 5661; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS;
for (const [dark, zoom, width] of [[false, 1, 390], [true, 1, 390], [false, 1.6, 390], [false, 1.6, 320]]) {
  const seed = emptySeed(); seed.myFoods = [{ name: 'Nana banana bread', serving: '1 slice', calories: 180, protein: 3, carbs: 30, fat: 6 }];
  const p = await openApp(b, PORT, seed, { errs, dark, width });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Add food to Dinner' }).tap(); await p.waitForTimeout(450);
  const box = p.getByLabel('Search foods'), rows = () => p.locator('.sheet button.list-item .u-fw5').allInnerTexts();
  const type = async (q) => { await box.fill(q); await p.waitForTimeout(300); };
  await type('chicken'); ok((await rows()).length > 10 && await p.locator('#food-close').count() === 0, 'an exact search has no "closest" line');
  await type('chicken pineapple'); let got = await rows();
  ok(got.length > 0 && got.length <= 6 && await p.locator('#food-close').innerText() === 'No exact match. These are the closest.' && await p.getByText('No match yet').count() === 0, 'closest foods instead of "No match yet": ' + got.join(' ; '));
  const line = await p.locator('#food-close').boundingBox(), first = await p.locator('.sheet button.list-item').first().boundingBox();
  ok(line && first && line.y + line.height <= first.y + 1 && line.x >= 0 && line.x + line.width <= width, 'the line sits above the first food and inside the screen');
  ok(first.height >= 48, 'each closest food is easy to tap: ' + first.height);
  if (shots) await p.screenshot({ path: `${shots}/food-close-${dark ? 'dark' : 'light'}-${zoom}-${width}.png` });
  await p.locator('.sheet button.list-item').first().tap(); await p.waitForTimeout(400);
  ok(await p.getByText('No match yet').count() === 0 && await p.locator('#food-close').count() === 0, 'tapping a closest food opens it');
  await p.context().close();
  // her own food matches every word: no "closest" line; nonsense keeps the friendly card with its button
  const p2 = await openApp(b, PORT, seed, { errs, dark, width });
  await p2.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p2.waitForTimeout(400);
  await p2.getByRole('button', { name: 'Add food to Dinner' }).tap(); await p2.waitForTimeout(450);
  const box2 = p2.getByLabel('Search foods');
  await box2.fill('nana banana bread'); await p2.waitForTimeout(300);
  ok(await p2.getByText('My food', { exact: true }).count() >= 1 && await p2.locator('#food-close').count() === 0, 'My foods match: no "closest" line');
  await box2.fill('xqzv'); await p2.waitForTimeout(300);
  ok(await p2.getByText('No match yet').count() === 1 && await p2.locator('#food-close').count() === 0 && await p2.getByRole('button', { name: 'Add it by hand' }).count() === 1, 'nonsense keeps "No match yet" and "Add it by hand"');
  ok(await p2.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p2.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'foodsearch OK'); process.exit(bad ? 1 : 0);
