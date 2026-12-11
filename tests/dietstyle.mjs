// Phase 23 R9: 12 vegetarian and dairy-free meals, a "Dairy-free" chip, and the eating style from setup puts matching meal ideas first.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5481); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
const open = async (diet, dark, zoom) => {
  const seed = emptySeed(); if (diet) seed.profile.diet = diet;
  const p = await openApp(b, 5481, seed, { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(400);
  return p;
};
const cards = (p) => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  // No eating style chosen: the usual order, no note.
  let p = await open(null, dark, zoom);
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards(p);
  ok(ids.length === 64 && ids[0] === 'd1' && ids.slice(20, 26).join() === 'd21,d22,d23,d24,d25,d26', 'no preference: usual order with the 6 R9 dinners after d20: ' + ids.join());
  ok(await p.locator('#idea-diet-note').count() === 0, 'no note without an eating style');
  const chip = p.locator('#idea-filters [data-tag="df"]');
  ok((await chip.innerText()).trim() === 'Dairy-free', 'there is a Dairy-free chip');
  const box = await chip.boundingBox(); const vw = await p.evaluate(() => innerWidth);
  ok(box && box.height >= 40 && box.x >= 0 && box.x + box.width <= vw, 'the Dairy-free chip is fully on screen: ' + JSON.stringify(box));
  await chip.tap(); await p.waitForTimeout(200);
  ids = await cards(p);
  ok(ids.includes('d25') && ids.includes('d26') && ids.includes('d22') && !ids.includes('d21') && !ids.includes('d24') && !ids.includes('d15'), 'Dairy-free dinners leave out the cheese ones: ' + ids.join());
  ok(await p.locator('#idea-df-note').count() === 1, 'a plain line says to check labels');
  if (shots) await p.screenshot({ path: `${shots}/df-chip-${tag}.png` });
  await chip.tap(); await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(p); ok(ids.length === 62 && ids.slice(20, 24).join() === 'l21,l22,l23,l24', '4 new lunches: ' + ids.join());
  await p.locator('#idea-search').fill('peanut noodles'); await p.waitForTimeout(200);
  await p.getByRole('button', { name: 'How to make Peanut noodles with edamame' }).tap(); await p.waitForTimeout(300);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Sarah's Vegan Kitchen/.test(vid) && !/\bmin\b/.test(vid), 'l21 shows its video with no guessed length: ' + vid);
  ok(await p.getByText('Before you start:').count() === 1, 'l21 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/l21full-${tag}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
  // Vegetarian chosen in setup: vegetarian dinners first, the rest still there.
  p = await open(['Vegetarian'], dark, zoom);
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(p);
  ok(ids.length === 64 && ids.slice(0, 18).join() === 'd7,d17,d19,d20,d21,d22,d23,d24,d29,d32,d36,d39,d44,d48,d52,d56,d58,d63' && ids[18] === 'd1', 'Vegetarian: the 18 vegetarian dinners first, then the rest: ' + ids.join());
  const note = await p.locator('#idea-diet-note').innerText();
  ok(/fit your eating style \(Vegetarian\) come first/.test(note), 'a plain note says why: ' + note);
  if (shots) await p.screenshot({ path: `${shots}/veg-first-${tag}.png` });
  await p.locator('#idea-filters [data-tag="veg"]').tap(); await p.waitForTimeout(200);
  ok(await p.locator('#idea-diet-note').count() === 0 && (await cards(p)).length === 18, 'no note when every meal shown already fits');
  await p.context().close();
}
// Dairy-free in setup, and a style we cannot judge.
{ let p = await open(['Dairy-free', 'High protein'], false, 1);
  let ids = await cards(p); // opens on a meal slot; go to breakfast
  await p.getByRole('button', { name: 'Breakfast', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(p); ok(ids.length === 42 && ids.slice(0, 6).join() === 'b5,b14,b16,b17,b18,b22', 'Dairy-free: dairy-free breakfasts first: ' + ids.join());
  ok(/\(Dairy-free\)/.test(await p.locator('#idea-diet-note').innerText()), 'only the style we can judge is named');
  await p.context().close();
  p = await open(['Mediterranean'], false, 1);
  await p.getByRole('button', { name: 'Breakfast', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(p); ok(ids[0] === 'b1' && await p.locator('#idea-diet-note').count() === 0, 'other styles change nothing');
  await p.context().close(); }
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'dietstyle OK'); process.exit(bad ? 1 : 0);
