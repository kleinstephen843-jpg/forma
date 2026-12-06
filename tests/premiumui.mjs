// Phase 22 B7 (app): "Restore my Premium" signs in and brings Premium back; deleting with a live subscription warns first. Real worker, Stripe faked.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
const PORT = 5466, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const h = makeWorker({ APP_URL: ORIGIN + '/', FREE_CODES: 'MOM-7K2Q-PLUM', STRIPE_SECRET_KEY: 'sk_test_x', PURCHASES_ENABLED: 'true' }); const E = 'mom@example.com';
const real = globalThis.fetch;
globalThis.fetch = async (u, o = {}) => { u = String(u); const J = (x) => new Response(JSON.stringify(x), { status: 200 });
  if (u.includes('api.stripe.com') && u.includes('/subscriptions')) return J({ data: [{ status: 'active', current_period_end: 1900000000, items: { data: [{ price: { recurring: { interval: 'month' } } }] } }] });
  return real(u, o); };
const OUT = process.env.SHOTS || '';
async function phone(seed, { dark = false, scale } = {}) {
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
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true;
const signInJs = async (p, email) => {
  await p.evaluate(async ([e]) => { const m = await import('/js/account.js'); await m.sendCode(e); }, [email]);
  await p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); await m.verifyCode(e, c); }, [email, h.lastCode(email)]);
  await p.waitForTimeout(500);
};
// Phone A: signs in and enters the free code, so Premium is tied to the account
const A = await phone(seed); await signInJs(A.p, E);
await A.p.evaluate(async () => { const m = await import('/js/premium.js'); await m.redeemCode('MOM-7K2Q-PLUM'); });
await A.p.waitForTimeout(900);
// Phone B: brand new (the app was deleted); Premium paywall offers "Restore my Premium"
const B = await phone(seed);
await B.p.click('.tabbar >> text=Nutrition').catch(() => {}); await B.p.waitForTimeout(400);
await B.p.click('[aria-label="Scan a meal photo"]'); await B.p.waitForTimeout(700);
const restore = B.p.locator('button:has-text("Restore my Premium")');
ok(await restore.count() === 1, 'paywall shows Restore my Premium when signed out');
ok((await restore.boundingBox()).height >= 48, 'restore button is a big tap target');
await shot(B.p, 'paywall-restore');
await restore.click(); await B.p.waitForTimeout(500);
await B.p.fill('input[type=email]', E); await B.p.click('button:has-text("Email me a code")');
await B.p.waitForSelector('input[autocomplete=one-time-code]'); await B.p.fill('input[autocomplete=one-time-code]', h.lastCode(E));
await B.p.click('button:has-text("Sign in"), button:has-text("Continue"), button:has-text("Use this code")').catch(() => {}); await B.p.waitForTimeout(1500);
ok(await B.p.evaluate(() => !!JSON.parse(localStorage.getItem('unfold:v1')).settings.premium?.active), 'signing in brought Premium back on the new phone');
await shot(B.p, 'restored');
// Delete with a live paid subscription: warned, must acknowledge
const C = await phone(seed); await signInJs(C.p, 'paid@example.com');
const s = (await C.p.evaluate(() => JSON.parse(localStorage.getItem('forma:account')).session));
// attach a real-looking Stripe token through the claim route
globalThis.fetch = async (u, o = {}) => { u = String(u); const J = (x) => new Response(JSON.stringify(x), { status: 200 });
  if (u.includes('/checkout/sessions/')) return J({ status: 'complete', customer: 'cus_9' });
  if (u.includes('/checkout/sessions')) return J({ id: 'cs_9', url: 'https://stripe.test/x' });
  if (u.includes('/coupons')) return J({ id: 'c' });
  if (u.includes('api.stripe.com') && u.includes('/subscriptions')) return J({ data: [{ status: 'active', current_period_end: 1900000000, items: { data: [{ price: { recurring: { interval: 'month' } } }] } }] });
  return real(u, o); };
await h.call('/checkout', { plan: 'month', claimId: 'e'.repeat(20), session: s }, { origin: ORIGIN }); await h.call('/claim', { claimId: 'e'.repeat(20) }, { origin: ORIGIN });
await C.p.waitForTimeout(1200);   // the welcome tour can take a moment on a busy machine
if (await C.p.locator('#premium-tour').count()) { await C.p.click('#tour-next'); await C.p.click('#tour-done'); await C.p.waitForTimeout(300); }   // a new unlock shows the welcome tour once
await C.p.click('.tabbar >> text=Profile'); await C.p.waitForTimeout(500);
await C.p.click('button:has-text("Delete account")'); await C.p.click('button:has-text("Email me a code")');
await C.p.waitForSelector('input[autocomplete=one-time-code]');
ok(await C.p.locator('text=does not cancel it').count() === 1, 'delete sheet warns the subscription keeps billing');
ok(await C.p.locator('button:has-text("Manage subscription")').count() >= 1, 'delete sheet offers Manage subscription');
const del = C.p.locator('button:has-text("Delete my account")');
await C.p.fill('input[autocomplete=one-time-code]', h.lastCode('paid@example.com'));
ok(await del.isDisabled(), 'delete stays off until she says she understands');
await shot(C.p, 'delete-sub-warning');
await C.p.locator('input[type=checkbox]').check(); await del.click(); await C.p.waitForTimeout(1000);
ok(await C.p.locator('button:has-text("Sign in or create account")').count() >= 1, 'account deleted after she acknowledged');
globalThis.fetch = real;
const bad2 = errs.filter((e) => !/Failed to load resource|net::ERR|offline|401|409/i.test(e)); ok(bad2.length === 0, 'console errors: ' + bad2.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'premiumui OK'); process.exit(bad ? 1 : 0);
