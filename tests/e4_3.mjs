import { chromium, serve, openApp, emptySeed, NOW, ds, data } from './lib/seed.mjs';
import { parseProduct } from '../js/barcode.js';
import { cleanFood } from '../js/myfoods.js';
// E4.3: exact logging for Prep: grams by default, a Weighed tick, whole-day copy, barcode foods kept with the label's exact numbers.
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
// label values win over per-100 g scaling
const prod = { product_name: 'Bar', brands: 'Acme', serving_size: '45 g', serving_quantity: 45, nutriments: { 'energy-kcal_100g': 400, proteins_100g: 20, carbohydrates_100g: 40, fat_100g: 10, 'energy-kcal_serving': 213, proteins_serving: 12.4, carbohydrates_serving: 17.3, fat_serving: 9.6 } };
const f = parseProduct(prod);
ok(f.calories === 213 && f.protein === 12.4 && f.carbs === 17.3 && f.fat === 9.6 && f.exact === true && f.serving === '45 g', 'label per-serving numbers kept exactly');
const g = parseProduct({ ...prod, nutriments: { 'energy-kcal_100g': 400, proteins_100g: 20, carbohydrates_100g: 40, fat_100g: 10 } });
ok(g.calories === 180 && !g.exact, 'no label serving values: scaled from 100 g, not marked exact');
const cf = cleanFood({ ...f, barcode: '0123456789012' });
ok(cf.calories === 213 && cf.protein === 12.4 && cf.carbs === 17.3 && cf.fat === 9.6 && cf.exact === true && cf.barcode, 'My foods keeps the exact numbers and flag');
const srv = await serve(5503); const b = await chromium.launch(); const errs = [];
const mk = (track) => { const s = emptySeed(); s.profile.track = track; s.profile.age = 35; s.myFoods = [{ id: 'm1', name: 'Rice cooked', serving: '100 g', calories: 130, protein: 2.7, carbs: 28, fat: 0.3, createdAt: 1 }];
  s.diary = {}; s.diary[ds(1)] = { breakfast: [{ id: 'y1', name: 'Egg whites', serving: '100 g', qty: 1.5, grams: 150, weighed: true, base: { calories: 52, protein: 11, carbs: 0.7, fat: 0.2 }, calories: 78, protein: 16.5, carbs: 1, fat: 0.3 }], lunch: [], dinner: [], snacks: [] }; return s; };
const nav = async (p, t) => { await p.locator('nav.tabbar').getByText(t).first().click(); await p.waitForTimeout(400); };
for (const track of ['prep', 'gentle']) {
  const p = await openApp(b, 5503, mk(track), { errs }); await nav(p, 'Nutrition');
  const copy = await p.locator('#copy-whole-day').count();
  ok(copy === (track === 'prep' ? 1 : 0), track + ': whole-day copy button with one item yesterday: ' + copy);
  await p.getByRole('button', { name: /Add food to Breakfast/ }).first().click(); await p.waitForTimeout(300);
  await p.getByPlaceholder(/search|type/i).first().fill('rice cooked').catch(() => {}); await p.waitForTimeout(500);
  await p.getByText('Rice cooked').first().click(); await p.waitForTimeout(400);
  const grams = await p.locator('input[aria-label="Grams eaten"]').count(), tick = await p.locator('#weighed-tick').count();
  ok(grams === (track === 'prep' ? 1 : 0) && tick === (track === 'prep' ? 1 : 0), track + ': grams field + Weighed tick only on Prep (' + grams + '/' + tick + ')');
  if (track === 'prep') {
    ok(await p.locator('input[aria-label="Grams eaten"]').inputValue() === '100', 'grams default to the serving (100)');
    await p.locator('input[aria-label="Grams eaten"]').fill('180'); await p.locator('#weighed-tick').check(); await p.getByRole('button', { name: 'Add to diary' }).click(); await p.waitForTimeout(500);
    const it = (await data(p)).diary[ds(0)].breakfast.at(-1);
    ok(it.grams === 180 && it.weighed === true && it.qty === 1.8 && it.calories === 234, 'saved grams 180, weighed, 234 kcal: ' + JSON.stringify([it.grams, it.weighed, it.qty, it.calories]));
    ok(await p.locator('[data-weighed]').count() === 1 && (await p.locator('body').innerText()).includes('180 g'), 'diary shows 180 g and Weighed');
    await p.getByText('Rice cooked').first().click(); await p.waitForTimeout(300);
    ok(await p.locator('#weighed-tick').isChecked(), 'edit sheet shows the tick'); await p.locator('#weighed-tick').uncheck(); await p.getByRole('button', { name: 'Save', exact: true }).click(); await p.waitForTimeout(300);
    ok(!(await data(p)).diary[ds(0)].breakfast.at(-1).weighed, 'untick saved');
  } else await p.getByRole('button', { name: 'Back' }).click().catch(() => {});
  await p.context().close();
}
// whole-day copy on an empty day
const p = await openApp(b, 5503, mk('prep'), { errs }); await nav(p, 'Nutrition');
await p.locator('#copy-whole-day').click(); await p.waitForTimeout(500);
const d = await data(p), it = d.diary[ds(0)].breakfast[0];
ok(it && it.name === 'Egg whites' && it.grams === 150 && it.calories === 78 && !it.weighed && it.id !== 'y1', 'copied whole day: same numbers and grams, new id, Weighed not carried');
ok(d.diary[ds(1)].breakfast[0].weighed === true, "yesterday's entry untouched");
await p.context().close();
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
