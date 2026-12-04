// B9: code health. (1) Old/damaged data: every field has the right kind of value, and updates never throw.
// (2) Every sheet closes with the X, the backdrop and the phone's back swipe, and leaves no stray history step.
import { chromium, serve, openApp, richSeed, data } from './lib/seed.mjs';
import { SHEETS } from './lib/sheets.mjs';
const PORT = 5483; const server = await serve(PORT); let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
try {
  const b = await chromium.launch();
  // 1. wrong kinds of values everywhere
  const errs = [];
  const seed = { version: 1, profile: { name: 'Old', age: 60 }, diary: 'x', water: [], history: 5, weights: {}, activities: null, measurements: 'a', routines: 3, savedMeals: {}, recentFoods: 'z', myFoods: null, photos: 7, schedule: 3, targets: 'q', settings: { onboarded: true, firstMealHintHidden: true } };
  let p = await openApp(b, PORT, seed, { errs });
  const r = await p.evaluate(async () => {
    const { store } = await import('/js/store.js');
    const s = store.get(); const out = {};
    out.kinds = ['diary', 'water', 'history', 'weights', 'activities', 'measurements', 'routines', 'savedMeals', 'recentFoods', 'myFoods', 'photos'].map((k) => k + ':' + (Array.isArray(s[k]) ? 'a' : typeof s[k]));
    out.sched = !!s.schedule.weekly && !!s.schedule.dates;
    store.update((d) => { d.history.push({ id: 'h' }); d.weights.push({ date: '2026-12-03', kg: 70 }); d.recentFoods.unshift({ name: 'x' }); d.activities.push({ id: 'a' }); d.measurements.push({ id: 'm' }); d.routines.push({ id: 'r' }); d.savedMeals.push({ id: 's' }); d.myFoods.push({ name: 'y' }); d.photos.push({ id: 'p' }); d.schedule.weekly[1] = 'r'; d.diary['2026-12-03'] = { breakfast: [] }; d.water['2026-12-03'] = 2; });
    out.after = { h: store.get().history.length, w: store.get().weights.length, sw: store.get().schedule.weekly[1] };
    store.update(() => { throw new Error('boom'); }); // must not break the app or the data
    out.stillThere = store.get().history.length;
    return out;
  });
  if (r.kinds.some((k) => /:(string|number|object)$/.test(k) && !/diary|water|schedule/.test(k))) fail('field kinds ' + r.kinds);
  if (!r.sched || r.after.h !== 1 || r.after.w !== 1 || r.after.sw !== 'r' || r.stillThere !== 1) fail('updates on old data ' + JSON.stringify(r));
  const boomOnly = errs.filter((e) => !/Update failed|boom/.test(e));
  if (boomOnly.length) fail('console errors on old data: ' + boomOnly.slice(0, 2));
  await p.context().close();
  // 2. sheets
  for (const [name, open] of SHEETS.slice(0, 4)) {
    for (const how of ['X', 'backdrop', 'back']) {
      const e2 = [];
      p = await openApp(b, PORT, richSeed(), { errs: e2 });
      const len0 = await p.evaluate(() => history.length);
      await open(p);
      if (!(await p.locator('.overlay').count())) { fail(`${name}: no sheet opened`); await p.context().close(); continue; }
      const n0 = await p.locator('.overlay').count();
      if (how === 'X') await p.locator('.overlay .sheet button[aria-label="Close"]').last().click();
      else if (how === 'backdrop') await p.locator('.overlay').last().click({ position: { x: 5, y: 5 } });
      else await p.goBack();
      await p.waitForTimeout(700);
      const left = await p.locator('.overlay').count();
      const url = p.url();
      const len1 = await p.evaluate(() => history.length);
      if (left !== n0 - 1) fail(`${name}: still open after ${how}`);
      if (!url.startsWith('http://127.0.0.1')) fail(`${name}: ${how} left the app`);
      if (e2.length) fail(`${name}/${how}: console ${e2[0]}`);
      if (how !== 'back' && n0 === 1) { await p.goBack().catch(() => {}); await p.waitForTimeout(400); if (p.url().startsWith('http://127.0.0.1')) fail(`${name}/${how}: left a stray history step`); }
      await p.context().close();
    }
  }
  await b.close();
} finally { server.kill(); }
console.log(bad ? 'FAILED' : 'b9 ok'); process.exit(bad ? 1 : 0);
