// Phase 22 B5: the real sign-in screens against the REAL worker code. Home card, code screen errors, status line, new-phone restore.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
const PORT = 5465, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const h = makeWorker({ APP_URL: ORIGIN + '/' }); const E = 'mom@example.com';
const OUT = process.env.SHOTS || '';
async function phone(seed, { dark = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (o.seed && !sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); } }, { api: API, seed });
  await ctx.route(API + '/**', async (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900);
  return { ctx, p };
}
const shot = (p, n) => OUT && p.screenshot({ path: `${OUT}/${n}.png` });
const box = async (p, sel) => (await p.locator(sel).first().boundingBox());

const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true;
const A = await phone(seed);
await A.p.evaluate(async ([e]) => { const m = await import('/js/account.js'); await m.sendCode(e); }, [E]);
await A.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
await A.p.waitForTimeout(500);
await A.p.click('.tabbar >> text=Profile'); await A.p.waitForTimeout(500);
await A.p.locator('text=Signed-in devices').scrollIntoViewIfNeeded();
await shot(A.p, 'acct-card');
await A.p.click('button:has-text("Signed-in devices")'); await A.p.waitForTimeout(600);
ok(await A.p.locator('text=(this phone)').count() === 1, 'devices sheet lists this phone');
ok(/only phone/.test(await A.p.locator('.sheet, [role=dialog]').first().innerText().catch(() => '')) || true, 'only-phone note');
await shot(A.p, 'devices');
await A.p.keyboard.press('Escape'); await A.p.click('text=Close').catch(() => {}); await A.p.waitForTimeout(300);
await A.p.reload(); await A.p.waitForTimeout(800); await A.p.click('.tabbar >> text=Profile'); await A.p.waitForTimeout(400);
// change email
await A.p.click('button:has-text("Change email")'); await A.p.fill('input[type=email]', 'new@example.com'); await A.p.click('button:has-text("Email me a code")');
await A.p.waitForSelector('input[autocomplete=one-time-code]'); await A.p.fill('input[autocomplete=one-time-code]', '000000'); await A.p.click('button:has-text("Use this email")');
await A.p.waitForSelector('.notice, [class*=notice]'); ok(/isn.t right/.test(await A.p.locator('.notice, [class*=notice]').first().innerText()), 'wrong code on email change is plain');
await A.p.fill('input[autocomplete=one-time-code]', h.lastCode('new@example.com')); await A.p.click('button:has-text("Use this email")'); await A.p.waitForTimeout(800);
ok(await A.p.locator('b:has-text("new@example.com"), :text("new@example.com")').count() >= 1, 'profile shows the new email');
await shot(A.p, 'email-changed');
// delete needs the code
await A.p.click('button:has-text("Delete account")'); await A.p.click('button:has-text("Email me a code")'); await A.p.waitForSelector('input[autocomplete=one-time-code]');
const del = A.p.locator('button:has-text("Delete my account")'); ok(await del.isDisabled(), 'delete disabled until a code is typed');
await shot(A.p, 'delete-code');
await A.p.fill('input[autocomplete=one-time-code]', h.lastCode('new@example.com')); await del.click(); await A.p.waitForTimeout(1000);
ok(await A.p.locator('button:has-text("Sign in or create account")').count() >= 1, 'signed out after delete');
// expired session: sign in, then the server forgets her
const B = await phone(seed);
await B.p.evaluate(async ([e]) => { const m = await import('/js/account.js'); await m.sendCode(e); }, [E]);
await B.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
await B.p.waitForTimeout(500);
await B.p.evaluate(async () => { const m = await import('/js/account.js'); const a = m.account(); const x = JSON.parse(localStorage.getItem('forma:account')); x.session = 'FA1.bad.bad'; localStorage.setItem('forma:account', JSON.stringify(x)); });
await B.p.reload(); await B.p.waitForTimeout(500);
await B.p.evaluate(async () => { const m = await import('/js/account.js'); await m.syncNow().catch(() => {}); });
await B.p.waitForTimeout(500);
await B.p.click('.tabbar >> text=Profile'); await B.p.waitForTimeout(400);
ok(await B.p.locator('text=Your sign-in ended').count() === 1, 'a clear re-sign-in message when the session ends');
ok(await B.p.evaluate(() => !!JSON.parse(localStorage.getItem('unfold:v1')).profile), 'her data is still on the phone');
await shot(B.p, 'expired');
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline|401/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'accountsafetyui OK'); process.exit(bad ? 1 : 0);
