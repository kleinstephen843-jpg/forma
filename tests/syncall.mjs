// Phase 22 B2: everything the app stores round-trips through sign-in on a second "phone", using the REAL worker code as the server.
import { chromium, serve, richSeed, IOS_UA, NOW, ds } from './lib/seed.mjs';
import { makeWorker, APP } from './lib/worker-harness.mjs';
const PORT = 5461, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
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
const full = richSeed(NOW);
Object.assign(full, {
  targets: { auto: false, calories: 1800, protein: 120, carbs: 180, fat: 60 },
  recentFoods: [{ name: 'Banana', serving: '1 medium', calories: 105, protein: 1, carbs: 27, fat: 0 }],
  myFoods: [{ name: 'Mom bar', serving: '1 bar', calories: 190, protein: 12, carbs: 20, fat: 6, barcode: '0123456789012' }],
  savedMeals: [{ id: 'sm1', name: 'Usual breakfast', items: [{ name: 'Oatmeal', serving: '1 cup', qty: 1, base: { calories: 160, protein: 6, carbs: 28, fat: 3 } }] }],
  measurements: [{ id: 'm1', date: ds(3), waist: 80, hips: 98, chest: 90, arm: 28, thigh: 55 }],
  photos: [{ id: 'ph1', date: ds(5), note: 'week 1' }],
  plan: { id: 'plan1', start: ds(6), weeks: 4, name: 'Gentle start', done: { [ds(2)]: true } },
  programs: { active: { id: 'p1', startedOn: ds(10), week: 2 } },
  goalWeight: { kg: 65, by: ds(-60) },
  workoutNotes: { 'glute-bridge': 'Feels easy now' },
  streak: { current: 4, best: 9, lastDay: ds(0), startedOn: ds(3) },
  futureField: { keep: ['me', 1, true] },
});
Object.assign(full.settings, { gentle: true, noWarmup: true, noSounds: true, reminderHour: 18, badgesSeen: ['first-log', 'week-1'], source: 'friend', recapSeen: ds(7), sundayPlanDismissed: ds(1),
  premium: { token: 'UF1.device.only', active: true }, pendingClaim: { session: 'cs_test' } });
const A = await phone(full);
const r = await A.p.evaluate(async (e) => {
  const m = await import('/js/account.js'); await m.sendCode(e); return true;
}, E);
ok(r && h.sent.length === 1, 'code emailed to phone A');
const outA = await A.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); const v = await m.verifyCode(e, c); await new Promise((r) => setTimeout(r, 200)); return { v, signedIn: m.signedIn() }; }, [E, h.lastCode(E)]);
ok(outA.signedIn && outA.v.choice === false, 'phone A signed in and backed up (no choice sheet)');
const A_data = await A.p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
ok(h.kv.keys().length > 0, 'something is stored on the server');

// Phone B: brand new, signs in, gets everything
const B = await phone(null);
await B.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
const outB = await B.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); return await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
ok(outB.restored === true, 'phone B restored from the account: ' + JSON.stringify(outB));
await B.p.waitForTimeout(300);
const B_data = await B.p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
const strip = (d) => { const c = JSON.parse(JSON.stringify(d)); delete c.settings.premium; delete c.settings.pendingClaim; return c; };
const a = strip(A_data), bb = strip(B_data);
for (const k of new Set([...Object.keys(a), ...Object.keys(bb)])) ok(JSON.stringify(a[k]) === JSON.stringify(bb[k]), `field "${k}" is identical on phone B`);
ok(!B_data.settings.premium && !B_data.settings.pendingClaim, 'device-only bits (this phone\'s Premium copy, pending checkout) are NOT copied');
ok(!JSON.stringify(h.kv._m.values ? [...h.kv._m.values()] : '').includes('device.only'), 'server never stored the device-only Premium token inside the synced data');
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'syncall OK'); process.exit(bad ? 1 : 0);
