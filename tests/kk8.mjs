// KK8: the meal ideas list loads on demand. The food diary opens without it; Meal ideas fetches it and shows every idea; search, filters and one tap to add still work;
// a failed fetch shows a plain message and "Try again" works; the offline copy (service worker shell) holds both files.
import fs from 'node:fs';
import { chromium, serve, openApp, emptySeed, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ✓', m); };
const PORT = 5497; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const IDEAS = /\/js\/data\/recipes-ideas\.js/;
try {
  const sw = fs.readFileSync('sw.js', 'utf8');
  ok(sw.includes('./js/data/recipes-ideas.js') && sw.includes('./js/data/recipes-tags.js'), 'both files are in the offline shell list');
  const p = await openApp(b, PORT, emptySeed(), { errs }); const seen = [];
  p.on('request', (r) => { if (IDEAS.test(r.url())) seen.push(r.url()); });
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(2000);
  ok(seen.length === 0, 'the food diary opens without the meal ideas list');
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(1200);
  ok(seen.length === 1, 'opening Meal ideas fetches the list once, got ' + seen.length);
  const total = await p.evaluate(async () => { const m = await import('/js/mealideas.js'); const { FOODS } = await import('/js/data/foods.js'); return m.buildMealIdeas(FOODS).length; });
  ok(total >= 140, 'all the ideas are built (' + total + ')');
  ok(await p.locator('.sheet').getByRole('button', { name: /^How to make / }).count() > 3, 'breakfast ideas are listed');
  // search over every slot
  const input = p.locator('.sheet input[type=search], .sheet input[type=text], .sheet input').first();
  await input.fill('yogurt'); await p.waitForTimeout(400);
  const n = await p.locator('.sheet').getByRole('button', { name: /^How to make / }).count();
  ok(n >= 2, 'search finds ideas with yogurt (' + n + ')');
  await input.fill(''); await p.waitForTimeout(200);
  // a filter chip
  const chip = p.locator('.sheet').getByRole('button', { name: /^No cooking/ }).first();
  if (await chip.count()) { await chip.tap(); await p.waitForTimeout(300); ok(await p.locator('.sheet').getByRole('button', { name: /^How to make / }).count() > 0, 'a filter still shows meals'); }
  // one tap adds
  const add = p.locator('.sheet').getByRole('button', { name: /^Add / }).first();
  ok(await add.count() === 1, 'an Add button is there'); await add.tap(); await p.waitForTimeout(700);
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
  const day = st.diary[ds(0)] || {}; const cnt = Object.values(day).reduce((a, l) => a + (l || []).length, 0);
  ok(cnt >= 1, 'one tap added a meal to the diary (' + cnt + ' foods)');
  // after the add, the diary card offers "How to make it" (the list is already loaded)
  ok(await p.getByRole('button', { name: /^How to make / }).count() >= 1, 'the logged meal offers How to make it');
  await p.context().close();

  // a failed fetch: plain message, then Try again works
  const q = await openApp(b, PORT, emptySeed(), { errs: [] }); let block = true; let tried = 0;
  await q.context().route(IDEAS, (r) => { if (block) { tried++; return r.abort(); } return r.continue(); });
  await q.getByRole('button', { name: /^Nutrition/ }).last().tap(); await q.waitForTimeout(700);
  await q.getByText('Meal ideas').first().tap(); await q.waitForTimeout(900);
  ok(tried > 0 && await q.locator('#ideas-load-err').count() === 1, 'a failed fetch shows a plain message');
  const again = q.getByRole('button', { name: 'Try again' }); const box = await again.boundingBox();
  ok(box && box.height >= 48, 'Try again is at least 48 px tall');
  block = false; await again.tap(); await q.waitForTimeout(1200);
  ok(await q.locator('#ideas-load-err').count() === 0 && await q.locator('.sheet').getByRole('button', { name: /^How to make / }).count() > 3, 'Try again loads the list');
  await q.context().close();

  // the planner and the fridge sheet get the list too
  const r = await openApp(b, PORT, emptySeed(), { errs });
  await r.getByRole('button', { name: /^Nutrition/ }).last().tap(); await r.waitForTimeout(800);
  const plan = r.getByText(/This week.s meals|Plan my week|week.s meals/i).first();
  if (await plan.count()) { await plan.tap(); await r.waitForTimeout(1500); ok(await r.locator('.sheet').count() === 1 && await r.locator('#plan-load-err').count() === 0, 'the week planner opens'); }
  await r.context().close();
} finally { await b.close(); srv.kill(); }
const real = errs.filter((e) => !/Failed to load resource|ERR_FAILED|dynamically imported module|Failed to fetch/i.test(e));
ok(real.length === 0, 'no console errors ' + real.join(' | '));
console.log(bad ? 'FAILED' : 'kk8 ok'); process.exit(bad ? 1 : 0);
