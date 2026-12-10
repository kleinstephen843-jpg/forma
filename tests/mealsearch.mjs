// Phase 23 R4: the Meal ideas sheet has a search box and filter chips, and the 8 new breakfasts open their recipes.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5471); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const p = await openApp(b, 5471, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(400);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Breakfast', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards();
  ok(ids.length === 42 && ids.includes('b9') && ids.includes('b16'), 'breakfast shows 42 ideas incl. the new ones: ' + ids.join());
  if (shots) await p.screenshot({ path: `${shots}/ideas-${dark ? 'dark' : 'light'}-${zoom}.png` });
  // filters
  await p.locator('#idea-filters [data-tag="nocook"]').tap(); await p.waitForTimeout(150);
  ids = await cards(); ok(ids.length >= 4 && ids.every((x) => ['b1', 'b4', 'b8', 'b9', 'b21', 'b31', 'b32', 'b35', 'b36', 'b37', 'b38'].includes(x)), 'No cooking breakfasts: ' + ids.join());
  ok(await p.locator('#idea-filters [data-tag="nocook"]').getAttribute('aria-pressed') === 'true', 'chip says it is on');
  await p.locator('#idea-filters [data-tag="onepan"]').tap(); await p.waitForTimeout(150);
  ok(await p.locator('#idea-empty').count() === 1, 'no match shows a friendly empty card');
  await p.locator('#idea-empty button').tap(); await p.waitForTimeout(150);
  ok((await cards()).length === 42, 'empty card button clears filters');
  // search looks across meals
  await p.locator('#idea-search').fill('salmon'); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.includes('l7') && ids.includes('d1') && !ids.includes('b1'), 'search finds salmon lunches and dinners: ' + ids.join());
  ok(await p.locator('#idea-search-note').count() === 1, 'search says it covers all meals');
  if (shots) await p.screenshot({ path: `${shots}/search-${dark ? 'dark' : 'light'}-${zoom}.png` });
  await p.locator('#idea-search-clear').tap(); await p.waitForTimeout(150);
  ok((await cards()).length === 42 && await p.locator('#idea-search').inputValue() === '', 'clear button empties the search');
  // a new recipe opens with its verified video
  await p.getByRole('button', { name: 'How to make Overnight oats with berries' }).tap(); await p.waitForTimeout(300);
  ok(/Downshiftology/.test(await p.locator('#recipe-video').innerText()), 'b9 shows its video');
  ok(await p.getByText('Before you start:').count() === 1, 'b9 has the in-depth sections');
  if (shots) await p.screenshot({ path: `${shots}/b9-${dark ? 'dark' : 'light'}-${zoom}.png`, fullPage: false });
  // no sideways scroll
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'mealsearch OK'); process.exit(bad ? 1 : 0);
