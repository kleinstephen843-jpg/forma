// Phase 22 C3: the streak follows the account across phones, the app stores round-trips through sign-in on a second "phone", using the REAL worker code as the server.
import { chromium, serve, richSeed, IOS_UA, NOW, ds } from './lib/seed.mjs';
import { makeWorker, APP } from './lib/worker-harness.mjs';
const PORT = 5471, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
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
const T = await (async () => { const p = await b.newPage(); const d = await p.evaluate(() => { const n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); }); await p.close(); return d; })();
const day = (n) => { const [y, m, d] = T.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const A = await phone({ ...seed, streak: { current: 6, best: 9, lastDay: day(-1), startedOn: day(-6) } });
const sa = await A.p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).streak);
ok(sa.current === 7 && sa.lastDay === T, 'phone A opened today: 6 -> 7 ' + JSON.stringify(sa));
await A.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
await A.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
// "delete the app": a brand-new phone signs in and the streak is intact (and counts today once)
const B = await phone(null);
await B.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
const outB = await B.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); return await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
ok(outB.restored, 'phone B restored');
await B.p.waitForTimeout(500);
const sb = await B.p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).streak);
ok(sb && sb.current === 7 && sb.best === 9 && sb.lastDay === T, 'the streak came back with the account, counted once: ' + JSON.stringify(sb));
// the server's own record agrees
const acctKey = h.kv.keys().find((k) => k.startsWith('acct:')); const rec = JSON.parse(await h.kv.get(acctKey));
ok(rec.streak && rec.streak.current === 7 && rec.streak.best === 9, 'the server kept its own record: ' + JSON.stringify(rec.streak));
// yesterday's phone: a phone that last opened yesterday and syncs today is joined with the account's newer run
const C = await phone({ ...seed, streak: { current: 2, best: 2, lastDay: day(-1), startedOn: day(-2) } });
await C.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
await C.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
await C.p.waitForTimeout(400);
const sc = await C.p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).streak);
ok(sc.current >= 7 && sc.best === 9 && sc.lastDay === T, 'a second phone joins the account\'s streak, never lowers it: ' + JSON.stringify(sc));
// the badge / chip on Home still shows the number
await B.p.goto(ORIGIN + '/#/home'); await B.p.waitForTimeout(600);
ok(/7/.test(await B.p.locator('body').innerText()), 'Home shows the 7');
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'streaksyncui OK'); process.exit(bad ? 1 : 0);
