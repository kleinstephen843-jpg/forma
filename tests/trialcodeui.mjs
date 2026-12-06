// Y5b (app): the trial code on the paywall. Real worker, Stripe faked, purchases switched on by rewriting config.js in the test.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
const PORT = 5481, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
const posts = [];
const real = globalThis.fetch;
globalThis.fetch = async (u, o = {}) => { u = String(u); const J = (x) => new Response(JSON.stringify(x), { status: 200 });
  if (u.includes('api.stripe.com') && u.includes('/checkout/sessions') && o.method === 'POST') { posts.push(Object.fromEntries(new URLSearchParams(String(o.body)))); return J({ id: 'cs_1', url: ORIGIN + '/?premium=success#profile' }); }
  if (u.includes('api.stripe.com') && u.includes('/checkout/sessions/')) return J({ status: 'open' });
  return real(u, o); };
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true; delete seed.settings.premium;
// mode: 'new' (worker with TRIAL_CODES) | 'old' (worker without /trial/check) | 'ios' (native with the code sheet)
async function phone(mode, { dark = false, big = false, url = '/', offer = true } = {}) {
  const h = makeWorker({ APP_URL: ORIGIN + '/', STRIPE_SECRET_KEY: 'sk_test_x', PURCHASES_ENABLED: 'true', FREE_CODES: 'MOM-7K2Q-PLUM', TRIAL_CODES: 'LAUNCH,anna' });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript((o) => {
    localStorage.setItem('unfold:devApi', o.api); if (o.mode === 'ios') localStorage.setItem('unfold:devIap', '1');
    if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    window.__calls = [];
    if (o.mode === 'ios') window.Capacitor = { isNativePlatform: () => true, Plugins: { NativePurchases: {
      purchaseProduct: async () => { window.__calls.push('buy'); throw Object.assign(new Error('User cancelled'), { code: 'USER_CANCELLED' }); },
      restorePurchases: async () => {}, getPurchases: async () => ({ purchases: [] }),
      ...(o.offer ? { presentCodeRedemptionSheet: async () => { window.__calls.push('sheet'); } } : {}),
    } } };
  }, { api: API, seed, mode, offer });
  await ctx.route('**/js/config.js', async (route) => { const r = await route.fetch(); route.fulfill({ response: r, body: (await r.text()).replace('PURCHASES_OPEN = false', 'PURCHASES_OPEN = true') }); });
  await ctx.route(API + '/**', async (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (mode === 'old' && path === '/trial/check') return route.fulfill({ status: 404, headers: { ...cors, 'Content-Type': 'application/json' }, body: '{"error":"not_found"}' });
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/status of (402|404|429|400)/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + url); await p.waitForTimeout(900);
  if (big) await p.evaluate(() => { document.documentElement.style.fontSize = '160%'; });
  await p.click('.tabbar >> text=Nutrition').catch(() => {}); await p.waitForTimeout(400);
  await p.click('[aria-label="Scan a meal photo"]').catch(() => {}); await p.waitForTimeout(900);
  return { ctx, p, h };
}
const text = (p) => p.locator('body').innerText();
const shot = (p, n) => OUT && p.screenshot({ path: `${OUT}/${n}.png` });
const enter = async (p, c) => { if (!(await p.locator('#code-input').count())) await p.click('text=Have a code?'); await p.fill('#code-input', c); await p.click('#code-go'); await p.waitForTimeout(700); };

{ // no code: no trial wording at all, "Subscribe", the charge is today
  const { p, ctx } = await phone('new'); const t = await text(p);
  ok(/Subscribe/.test(t) && !/days free|free month|first month/i.test(t.replace(/Trial code, free code or access key/, '')), 'no code: button Subscribe, no free wording');
  ok(/You are charged \$64\.99\/year today/.test(await p.locator('#paywall-terms').innerText()), 'no code: says the charge is today');
  ok(!/free month|first month|30/i.test(await p.locator('.card').first().innerText().catch(() => '')), 'no old free-month wording');
  // a wrong code
  await enter(p, 'NOPE'); ok(/isn.t valid/.test(await text(p)), 'a wrong code says so'); ok(!/Start my 8 days free/.test(await text(p)), 'a wrong code gives no trial');
  // a good trial code
  await enter(p, 'launch'); await p.waitForTimeout(300);
  ok(/Trial code accepted: 8 days free/.test(await text(p)), 'trial code accepted, says which kind it was');
  ok(await p.locator('button:has-text("Start my 8 days free")').count() === 1, 'button now says Start my 8 days free');
  const terms = await p.locator('#paywall-terms').innerText();
  ok(/8 days free, then \$64\.99\/year\. We remind you before you are charged\. Cancel in two taps/.test(terms), 'trial terms in plain words: ' + terms);
  await p.click('.option:has-text("Flexible")'); ok(/8 days free, then \$8(\.00)?\/month/.test(await p.locator('#paywall-terms').innerText()), 'monthly plan wording');
  await shot(p, 'trial-on'); 
  // tapping the button sends the code to checkout
  await p.click('button:has-text("Start my 8 days free")'); await p.waitForTimeout(900);
  ok(posts.at(-1)?.['subscription_data[trial_period_days]'] === '8' && posts.at(-1)['subscription_data[metadata][trialcode]'] === 'LAUNCH', 'checkout asked Stripe for 8 days with the code');
  await ctx.close();
}
{ // Remove the code -> back to Subscribe; remembered across reload
  const { p, ctx } = await phone('new'); await enter(p, 'ANNA');
  await p.reload(); await p.waitForTimeout(900); await p.click('.tabbar >> text=Nutrition').catch(() => {}); await p.waitForTimeout(300); await p.click('[aria-label="Scan a meal photo"]').catch(() => {}); await p.waitForTimeout(700);
  ok(/Trial code\s+ANNA\s+is on/.test(await text(p)), 'a good code is remembered');
  await p.click('#trial-code-on button'); await p.waitForTimeout(300);
  ok(await p.locator('button:has-text("Subscribe")').count() === 1 && !(await p.locator('#trial-code-on').count()), 'Remove it goes back to no trial');
  await ctx.close();
}
{ // free code still unlocks Premium through the same box
  const { p, ctx } = await phone('new'); await enter(p, 'MOM-7K2Q-PLUM'); await p.waitForTimeout(500);
  ok(/Free access|Premium unlocked/i.test(await text(p)) || !(await p.locator('#code-input').count()), 'the same box still takes a free code');
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).settings.premium?.status); ok(st === 'free', 'free code unlocked Premium');
  await ctx.close();
}
{ // link ?code=LAUNCH fills the box, never applies it, and leaves the address clean
  const { p, ctx } = await phone('new', { url: '/?code=launch' });
  ok(!/code=/.test(p.url()), 'the code is removed from the address bar');
  ok((await p.inputValue('#code-input')) === 'LAUNCH', 'the link filled the code box');
  ok(await p.locator('button:has-text("Start my 8 days free")').count() === 0, 'the link alone does not apply it');
  await p.click('#code-go'); await p.waitForTimeout(600); ok(await p.locator('button:has-text("Start my 8 days free")').count() === 1, 'one tap applies it');
  await ctx.close();
}
{ // old worker: no trial box effect, paywall works, free codes still work
  const { p, ctx } = await phone('old'); await enter(p, 'LAUNCH');
  ok(/isn.t valid/.test(await text(p)) && await p.locator('button:has-text("Subscribe")').count() === 1, 'old worker: trial code is just "not valid", paywall still works');
  await enter(p, 'MOM-7K2Q-PLUM'); ok((await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).settings.premium?.status)) === 'free', 'old worker: free code still works');
  await ctx.close();
}
{ // iPhone app: Apple takes the charge; the offer-code button opens Apple's sheet
  const { p, ctx } = await phone('ios');
  const t = await text(p);
  ok(/Subscribe/.test(t) && /through your Apple account today/.test(t), 'iPhone: Subscribe, Apple charge stated');
  ok(await p.locator('#offer-code').count() === 1, 'iPhone: offer code button shown when the plugin can open the sheet');
  await p.click('#offer-code'); await p.waitForTimeout(500); ok((await p.evaluate(() => window.__calls)).includes('sheet'), 'it opened Apple’s sheet');
  await ctx.close();
  const n = await phone('ios', { offer: false });
  ok(await n.p.locator('#offer-code').count() === 0, 'iPhone: no offer button if the plugin cannot do it');
  await n.ctx.close();
}
for (const [name, o] of [['dark', { dark: true }], ['big', { big: true }]]) {
  const { p, ctx } = await phone('new', o); await enter(p, 'LAUNCH');
  const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 391, name + ': no sideways scroll');
  const small = await p.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 47 && x.getBoundingClientRect().height > 0 && /Remove it|Use this code|Subscribe|Start my|Have a code/.test(x.innerText)).map((x) => x.innerText));
  ok(!small.length, name + ': tap targets 48px: ' + small.join('|'));
  await shot(p, 'trial-' + name); await ctx.close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.();
console.log(bad ? bad + ' FAILED' : 'trialcodeui ok'); process.exit(bad ? 1 : 0);
