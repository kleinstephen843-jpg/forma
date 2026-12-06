// Phase 23 R8: the 8 budget meals (l17-l20, d17-d20) show under the "Budget" filter chip and open their recipes with a verified video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5479); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const p = await openApp(b, 5479, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(400);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  const chip = p.locator('#idea-filters [data-tag="budget"]');
  ok((await chip.innerText()).trim() === 'Budget', 'there is a Budget chip');
  const box = await chip.boundingBox(); const vw = await p.evaluate(() => innerWidth);
  ok(box && box.height >= 40 && box.x >= 0 && box.x + box.width <= vw, 'the Budget chip is fully on screen and easy to tap: ' + JSON.stringify(box));
  if (shots) await p.screenshot({ path: `${shots}/budget-chips-${dark ? 'dark' : 'light'}-${zoom}.png` });
  await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  await chip.tap(); await p.waitForTimeout(200);
  ok(await chip.getAttribute('aria-pressed') === 'true', 'the chip says it is on');
  let ids = await cards(); ok(ids.join() === 'l17,l18,l19,l20', 'Budget lunches: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/budget-lunch-${dark ? 'dark' : 'light'}-${zoom}.png` });
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.join() === 'd17,d18,d19,d20', 'Budget dinners: ' + ids.join());
  await p.locator('#idea-filters [data-tag="veg"]').tap(); await p.waitForTimeout(150);
  ids = await cards(); ok(ids.join() === 'd17,d19,d20', 'Budget and Vegetarian leaves out the salmon: ' + ids.join());
  await p.getByRole('button', { name: 'Breakfast', exact: true }).tap(); await p.waitForTimeout(200);
  ok(await p.locator('#idea-empty').count() === 1, 'no budget breakfasts yet shows the kind empty card');
  await p.locator('#idea-empty button').tap(); await p.waitForTimeout(200);
  ok((await cards()).length === 16, 'the empty card button shows all breakfasts again');
  await p.locator('#idea-search').fill('salmon patties'); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.includes('d18'), 'search finds the salmon patties: ' + ids.join());
  await p.getByRole('button', { name: 'How to make Salmon patties with vegetables' }).tap(); await p.waitForTimeout(300);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Inspired Taste/.test(vid) && !/\bmin\b/.test(vid), 'd18 shows its video with no guessed length: ' + vid);
  ok(await p.getByText('Before you start:').count() === 1 && await p.getByText(/already cooked/).count() >= 1, 'd18 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/d18full-${dark ? 'dark' : 'light'}-${zoom}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'budget OK'); process.exit(bad ? 1 : 0);
