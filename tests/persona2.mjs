// KK5 persona 2 (vegetarian): protein ideas never list meat or fish for Vegetarian or Vegan, eggs and dairy only go for Vegan; with no preference nothing changes.
import { FOODS } from '../js/data/foods.js';
import { proteinIdeas, isMeat } from '../js/protein.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const base = proteinIdeas(FOODS, 'all').length;
ok(proteinIdeas(FOODS, 'all', ['No preference']).length === base, 'no preference keeps the full list');
ok(proteinIdeas(FOODS, 'all', []).length === base, 'empty diet keeps the full list');
for (const g of ['all', 'light', 'quick', 'dairy', 'plant']) {
  const veg = proteinIdeas(FOODS, g, ['Vegetarian']);
  ok(veg.length > 5, 'vegetarian still has ideas in ' + g + ': ' + veg.length);
  ok(!veg.some(isMeat), 'vegetarian ' + g + ' has no meat or fish: ' + veg.filter(isMeat).map((f) => f.name).slice(0, 3));
  const vegan = proteinIdeas(FOODS, g, ['Vegan']);
  ok(!vegan.some((f) => f.category === 'Dairy & eggs' && !/plant/i.test(f.name)), 'vegan ' + g + ' has no dairy or eggs');
}
ok(proteinIdeas(FOODS, 'meat', ['Vegetarian']).length > 0, 'asking for the Meat chip still works (nothing is locked away)');
// in the real sheet
import { chromium, serve, emptySeed, openApp } from './lib/seed.mjs';
const srv = await serve(5632); const b = await chromium.launch(); const errs = [];
const seed = emptySeed(); seed.profile.diet = ['Vegetarian'];
const p = await openApp(b, 5632, seed, { errs });
await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.waitForTimeout(500);
await p.getByText(/protein ideas/i).first().scrollIntoViewIfNeeded(); await p.getByText(/protein ideas/i).first().tap(); await p.waitForTimeout(600);
const sheet = await p.locator('.sheet').innerText();
ok(/Protein ideas/.test(sheet), 'the sheet opened');
ok(!/chicken|turkey|beef|salmon|tuna|shrimp|pork|steak|ham\b/i.test(sheet), 'a vegetarian sees no meat in Protein ideas');
ok(errs.length === 0, 'zero console errors: ' + errs.join('|'));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'persona2 OK'); process.exit(bad ? 1 : 0);
