// Phase 23 R5: the 8 new lunches (l9-l16) show on the Meal ideas sheet and open their recipes with a verified video.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5473); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const p = await openApp(b, 5473, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(400);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  await p.getByRole('button', { name: 'Lunch', exact: true }).tap(); await p.waitForTimeout(200);
  let ids = await cards();
  ok(ids.length === 20 && ['l9', 'l10', 'l11', 'l12', 'l13', 'l14', 'l15', 'l16'].every((x) => ids.includes(x)), 'lunch shows 20 ideas incl. the new ones: ' + ids.join());
  await p.locator('[data-idea="l9"]').scrollIntoViewIfNeeded();
  if (shots) await p.screenshot({ path: `${shots}/lunch-${dark ? 'dark' : 'light'}-${zoom}.png` });
  await p.locator('#idea-filters [data-tag="nocook"]').tap(); await p.waitForTimeout(150);
  ids = await cards(); ok(['l10', 'l11', 'l15'].every((x) => ids.includes(x)) && !ids.includes('l9'), 'No cooking lunches: ' + ids.join());
  await p.locator('#idea-filters [data-tag="nocook"]').tap(); await p.waitForTimeout(150);
  await p.locator('#idea-search').fill('soup'); await p.waitForTimeout(200);
  ids = await cards(); ok(ids.includes('l9') && ids.includes('l13'), 'search finds both new soups: ' + ids.join());
  await p.locator('#idea-search-clear').tap(); await p.waitForTimeout(150);
  await p.getByRole('button', { name: 'How to make Chicken noodle soup' }).tap(); await p.waitForTimeout(300);
  const vid = await p.locator('#recipe-video').innerText();
  ok(/The Stay At Home Chef/.test(vid) && !/\bmin\b/.test(vid), 'l9 shows its video with no guessed length: ' + vid);
  ok(await p.getByText('Before you start:').count() === 1 && await p.getByText(/165°F/).count() >= 1, 'l9 has the in-depth sections and the safe reheating temperature');
  if (shots) await p.screenshot({ path: `${shots}/l9-${dark ? 'dark' : 'light'}-${zoom}.png` });
  if (shots) await p.screenshot({ path: `${shots}/l9full-${dark ? 'dark' : 'light'}-${zoom}.png`, fullPage: true });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'lunches OK'); process.exit(bad ? 1 : 0);
