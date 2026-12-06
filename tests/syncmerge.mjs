// Phase 22 B3: merge, the app stores round-trips through sign-in on a second "phone", using the REAL worker code as the server.
import { chromium, serve, richSeed, IOS_UA, NOW, ds } from './lib/seed.mjs';
import { makeWorker, APP } from './lib/worker-harness.mjs';
const PORT = 5463, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const h = makeWorker({ APP_URL: ORIGIN + '/' });
const E = 'mom@example.com';
async function phone(seed) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (o.seed && !sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); } }, { api: API, seed });
  await ctx.route(API + '/**', async (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(700);
  return { ctx, p };
}
const seed = richSeed(NOW);
const A = await phone(seed);
await A.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
await A.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
const B = await phone(null);
await B.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
const outB = await B.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); return await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
ok(outB.restored, 'phone B restored');
const add = (p, kind) => p.evaluate(async (k) => {
  const { store } = await import('/js/store.js');
  store.update((s) => {
    const d = Object.keys(s.diary).sort().pop();
    s.diary[d].snacks.push({ id: 'snack-' + k, name: 'Snack ' + k, serving: '1', qty: 1, calories: 100, protein: 1, carbs: 10, fat: 1 });
    s.weights.push({ date: '2026-12-0' + (k === 'A' ? 4 : 5), kg: 60 + (k === 'A' ? 1 : 2) });
    if (k === 'A') s.history = s.history.slice(1);     // A deletes the oldest workout
  });
}, kind);
// Both phones change things before either syncs
await add(A.p, 'A'); await add(B.p, 'B');
const syncB = await B.p.evaluate(async () => { const m = await import('/js/account.js'); await m.syncNow({ quiet: false }); return m.account(); });
ok(!syncB.dirty, 'phone B saved to the account');
const syncA = await A.p.evaluate(async () => { const m = await import('/js/account.js'); await m.syncNow({ quiet: false }); return m.account(); });
ok(!syncA.dirty && !syncA.conflict, 'phone A merged without asking: ' + JSON.stringify({ d: syncA.dirty, c: syncA.conflict }));
const dataA = await A.p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
const lastDay = (d) => { const k = Object.keys(d.diary).sort().pop(); return d.diary[k].snacks.map((x) => x.id); };
ok(lastDay(dataA).includes('snack-A') && lastDay(dataA).includes('snack-B'), 'A has both snacks: ' + lastDay(dataA));
ok(dataA.weights.some((w) => w.date === '2026-12-04') && dataA.weights.some((w) => w.date === '2026-12-05'), 'A has both weigh-ins');
ok(dataA.history.length === seed.history.length - 1, 'the workout A deleted stays deleted');
// B pulls and gets the same
await B.p.evaluate(async () => { const m = await import('/js/account.js'); await m.syncNow({ quiet: false }); });
const dataB = await B.p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
ok(JSON.stringify(dataA.diary) === JSON.stringify(dataB.diary) && JSON.stringify(dataA.weights) === JSON.stringify(dataB.weights) && dataA.history.length === dataB.history.length, 'both phones end identical');
// Safety copy exists
ok(await A.p.evaluate(() => !!localStorage.getItem('forma:backup-before-sync')), 'a safety copy was kept before merging');
// First sign-in on a phone with the same profile and different logs: merged, no question
const C = await phone({ ...seed, diary: { '2026-11-01': { breakfast: [{ id: 'c1', name: 'Old toast', serving: '1', qty: 1, calories: 90, protein: 3, carbs: 15, fat: 1 }], lunch: [], dinner: [], snacks: [] } } });
await C.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
const outC = await C.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); return await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
ok(outC.choice === false && outC.merged === true, 'same person, different logs: combined without a question: ' + JSON.stringify(outC));
const dataC = await C.p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
ok(dataC.diary['2026-11-01']?.breakfast?.[0]?.id === 'c1' && lastDay(dataC).includes('snack-B'), 'C has its own old entry and the account\'s');
// Different people: still asks
const D = await phone({ ...seed, profile: { ...seed.profile, name: 'Someone Else', weightKg: 99 } });
await D.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
const outD = await D.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); return await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
ok(outD.choice === true, 'two different profiles on first sign-in: the sheet appears');
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'syncmerge OK'); process.exit(bad ? 1 : 0);
