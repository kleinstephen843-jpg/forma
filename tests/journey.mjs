// Phase 22 D1: the whole journey, with the REAL worker as the server and a fake clock on both the phone and the server.
// set up (a finished profile) -> account -> meal + workout + walk -> streak day 1 -> "delete the app" (all site storage gone)
// -> sign in with a code -> everything is back, streak intact, Premium (free code) still active -> next day 2 -> skip a day -> 1, best 2.
import { chromium, serve, emptySeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
const PORT = 5473, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const FREE = 'MOM-7K2Q-PLUM';
const h = makeWorker({ APP_URL: ORIGIN + '/', FREE_CODES: FREE });
const E = 'mom@example.com';
const D1 = '2026-12-03', D2 = '2026-12-04', D4 = '2026-12-06';
const at = (d) => new Date(d + 'T10:00:00');   // phone local time 10:00
async function phone(seed, day) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block' });
  await ctx.clock.setFixedTime(at(day));
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (o.seed && !sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); } }, { api: API, seed });
  await ctx.route(API + '/**', async (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(800);
  return { ctx, p };
}
const stored = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
const signInOn = async (p) => {
  await p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
  return p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); return await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
};
const sync = (p) => p.evaluate(async () => { const m = await import('/js/account.js'); await m.syncNow({ quiet: false }); });
const reopen = async (ph, day) => { await ph.ctx.clock.setFixedTime(at(day)); await ph.p.reload(); await ph.p.waitForTimeout(900); };

// ---- Day 1 (Thu 3 Dec): new user, account, three things logged
h.setDay(D1);
let A = await phone(emptySeed(NOW), D1);
ok((await stored(A.p)).streak?.current === 1, 'day 1: the streak shows 1');
const out1 = await signInOn(A.p); ok(out1.choice === false, 'account created');
await A.p.evaluate(async (code) => {
  const { store } = await import('/js/store.js'); const { redeemCode } = await import('/js/premium.js');
  store.update((s) => {
    s.diary['2026-12-03'] = { breakfast: [{ id: 'j-meal', name: 'Journey oatmeal', serving: '1 cup', qty: 1, calories: 160, protein: 6, carbs: 28, fat: 3 }], lunch: [], dinner: [], snacks: [] };
    s.history = [...(s.history || []), { id: 'j-workout', date: '2026-12-03', name: 'Journey workout', minutes: 25, sets: [] }];
    s.activities = [...(s.activities || []), { id: 'j-walk', date: '2026-12-03', type: 'walk', minutes: 30, startedAt: 1 }];
  });
  await redeemCode(code);
}, FREE);
let acctState;
for (let i = 0; i < 4; i++) { await sync(A.p); acctState = await A.p.evaluate(async () => (await import('/js/account.js')).account()); if (acctState && !acctState.dirty) break; await A.p.waitForTimeout(500); }   // a background sync can be mid-flight in a slower browser: ask again
ok(acctState && !acctState.dirty, 'everything is backed up before the app is deleted');
const rec1 = JSON.parse(await h.kv.get(h.kv.keys().find((k) => k.startsWith('acct:'))));
ok(rec1.premium && rec1.streak?.current === 1, 'the account holds Premium and the streak');

// ---- "Delete the app": every bit of site storage is gone (a brand-new browser context)
await A.ctx.close();
const B = await phone(null, D1);
const before = await stored(B.p); ok(!before || !before.profile, 'the new phone starts empty');
const out2 = await signInOn(B.p); ok(out2.restored === true, 'signing in restores: ' + JSON.stringify(out2));
await B.p.waitForTimeout(600);
const back = await stored(B.p);
ok(back.diary['2026-12-03']?.breakfast?.[0]?.id === 'j-meal', 'the meal is back');
ok(back.history.some((w) => w.id === 'j-workout'), 'the workout is back');
ok(back.activities.some((a) => a.id === 'j-walk'), 'the walk is back');
ok(back.streak?.current === 1 && back.streak.lastDay === D1, 'the streak is intact: ' + JSON.stringify(back.streak));
const prem = await B.p.evaluate(async () => { const m = await import('/js/premium.js'); return m.premium(); });
ok(prem?.active === true, 'Premium (free code) is still active: ' + JSON.stringify(prem));

// ---- Day 2: opens again, the streak is 2
h.setDay(D2); await reopen(B, D2); await sync(B.p);
let s = (await stored(B.p)).streak; ok(s.current === 2 && s.best === 2 && s.lastDay === D2, 'day 2: streak 2 ' + JSON.stringify(s));
ok((await B.p.locator('body').innerText()).includes('2'), 'Home shows the 2');
// ---- Skip a day (Sat 5 Dec), come back Sun 6 Dec: restarts at 1, best stays 2
h.setDay(D4); await reopen(B, D4); await sync(B.p);
s = (await stored(B.p)).streak; ok(s.current === 1 && s.best === 2 && s.lastDay === D4, 'skipped a day: restarts at 1, best 2 ' + JSON.stringify(s));
const rec2 = JSON.parse(await h.kv.get(h.kv.keys().find((k) => k.startsWith('acct:'))));
ok(rec2.streak.current === 1 && rec2.streak.best === 2, 'the account agrees: ' + JSON.stringify(rec2.streak));
// and a third fresh phone sees the same
const C = await phone(null, D4); await signInOn(C.p); await C.p.waitForTimeout(600);
s = (await stored(C.p)).streak; ok(s.current === 1 && s.best === 2, 'a third phone agrees ' + JSON.stringify(s));
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3).join('|'));
await b.close(); srv.kill(); h.setDay(null); console.log(bad ? bad + ' FAILED' : 'journey OK'); process.exit(bad ? 1 : 0);
