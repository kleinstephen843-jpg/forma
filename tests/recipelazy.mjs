// Phase 23 R12: the long recipe text loads on demand (playwright). The food diary opens without it; opening Meal ideas fetches it;
// a recipe opened from the diary fetches it by itself; a failed fetch shows a plain message with "Try again" and then works.
import { chromium, serve, openApp, emptySeed, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5493; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const LONG = /\/js\/data\/recipes(-deep|-more|-med|-week|-pan)?\.js/;
try {
  // 1. The diary and the Meal ideas list do not need the long text; opening Meal ideas fetches it in the background.
  for (const mode of [{ dark: false }, { dark: true }]) {
    const p = await openApp(b, PORT, emptySeed(), { errs, ...mode }); const seen = [];
    p.on('request', (r) => { if (LONG.test(r.url())) seen.push(r.url()); });
    await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(2500);
    ok(seen.length === 0, 'the food diary opens without the long recipe text: ' + seen.join(' '));
    await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(900);
    ok(seen.length === 6, 'opening Meal ideas fetches the six recipe files, got ' + seen.length);
    const btn = p.getByRole('button', { name: /^How to make / }).first();
    ok(/How to make it · \d+ min/.test(await btn.innerText()), 'the card still shows the time: ' + (await btn.innerText()));
    await btn.tap(); await p.waitForTimeout(500);
    ok(await p.locator('#recipe-view').count() === 1 && await p.locator('#cook-start').count() === 1, 'the recipe opens');
    ok((await p.locator('.sheet').innerText()).includes('Step by step'), 'the steps are shown');
    await p.context().close();
  }
  // 2. The fetch fails (no signal, nothing stored yet): a plain message, then "Try again" works. No stored data is touched.
  {
    const seed = emptySeed(); const today = ds(0);
    seed.diary = { [today]: { breakfast: [{ id: 'x1', name: 'Egg, scrambled with butter', serving: '2 eggs', qty: 1.5, calories: 200, protein: 13, carbs: 2, fat: 15, source: 'meal-idea', ideaId: 'b2' }], lunch: [], dinner: [], snacks: [] } };
    const mine = []; const p = await openApp(b, PORT, seed, { errs: mine }); let block = true; let tried = 0;
    await p.context().route(LONG, (r) => { if (block) { tried++; return r.abort(); } return r.continue(); });
    await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(700);
    const how = p.getByRole('button', { name: /How to make/ }).first();
    ok(await how.count() === 1, 'a diary meal that came from a meal idea offers "How to make it"');
    await how.tap(); await p.waitForTimeout(700);
    ok(tried > 0 && await p.locator('#recipe-load-err').count() === 1, 'a failed fetch shows a plain message');
    const again = p.getByRole('button', { name: 'Try again' });
    const box = await again.boundingBox(); ok(box && box.height >= 48, 'Try again is at least 48 px tall');
    block = false; await again.tap(); await p.waitForTimeout(900);
    ok(await p.locator('#recipe-view').count() === 1 && await p.locator('#recipe-load-err').count() === 0, 'Try again loads the recipe');
    const after = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
    ok(after.diary[today].breakfast.length === 1 && after.diary[today].breakfast[0].ideaId === 'b2', 'the diary is untouched');
    for (const e of mine) if (!/Failed to load resource|ERR_FAILED|dynamically imported module|Failed to fetch/i.test(e)) errs.push(e);
    await p.context().close();
  }
  ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
} finally { await b.close(); srv.kill(); }
console.log(bad ? `${bad} FAILED` : 'recipelazy: all passed'); process.exit(bad ? 1 : 0);
