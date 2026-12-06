// Phase 23 R7: the 8 new snacks and simple desserts (s7-s14) show on the Meal ideas sheet and open their recipes with a verified video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5478); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const p = await openApp(b, 5478, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(400);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Snacks', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards();
  ok(ids.length === 14 && ['s7', 's8', 's9', 's10', 's11', 's12', 's13', 's14'].every((x) => ids.includes(x)), 'snacks shows 14 ideas incl. the new ones: ' + ids.join());
  await p.locator('[data-idea="s8"]').scrollIntoViewIfNeeded();
  if (shots) await p.screenshot({ path: `${shots}/snacks-${dark ? 'dark' : 'light'}-${zoom}.png` });
  await p.locator('#idea-filters [data-tag="veg"]').tap(); await p.waitForTimeout(150);
  ids = await cards(); ok(['s7', 's10', 's11', 's12', 's13', 's14'].every((x) => ids.includes(x)) && !ids.includes('s8') && !ids.includes('s9'), 'Vegetarian snacks leave out turkey and tuna: ' + ids.join());
  await p.locator('#idea-filters [data-tag="veg"]').tap(); await p.waitForTimeout(150);
  await p.locator('#idea-search').fill('chickpeas'); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.includes('s10'), 'search finds the roasted chickpeas: ' + ids.join());
  await p.locator('#idea-search-clear').tap(); await p.waitForTimeout(150);
  await p.getByRole('button', { name: 'How to make Crunchy roasted chickpeas' }).tap(); await p.waitForTimeout(300);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/Feelgoodfoodie/.test(vid) && !/\bmin\b/.test(vid), 's10 shows its video with no guessed length: ' + vid);
  ok(await p.getByText('Before you start:').count() === 1 && await p.getByText(/400°F/).count() >= 1, 's10 has the in-depth sections and the oven heat');
  if (shots) await p.screenshot({ path: `${shots}/s10-${dark ? 'dark' : 'light'}-${zoom}.png` });
  if (shots) await p.screenshot({ path: `${shots}/s10full-${dark ? 'dark' : 'light'}-${zoom}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'snacks OK'); process.exit(bad ? 1 : 0);
