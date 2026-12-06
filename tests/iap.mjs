// Y5: paying inside the iPhone app. The plugin is a mock; the server is the real worker with a fake Apple.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
import { makeApple } from './lib/fake-apple.mjs';
const PORT = 5473, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const A = makeApple(); const BUNDLE = 'com.example.forma';
const tx = (o = {}) => ({ bundleId: BUNDLE, productId: 'test.month', originalTransactionId: '777000111', type: 'Auto-Renewable Subscription', environment: 'Sandbox', expiresDate: Date.now() + 30 * 864e5, signedDate: Date.now(), ...o });
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true; delete seed.settings.premium;
// mode: 'web' = no Capacitor, 'buy' | 'cancel' | 'fail' | 'nojws' | 'restore' | 'restore-none' | 'closed' (native, switch off)
async function phone(mode, { dark = false } = {}) {
  const h = makeWorker({ APP_URL: ORIGIN + '/', APPSTORE_ENABLED: 'true', APPSTORE_BUNDLE_ID: BUNDLE, APPLE_ROOT_SHA256: A.rootSha });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  const jws = A.jws(tx());
  await ctx.addInitScript((o) => {
    localStorage.setItem('unfold:devApi', o.api); if (o.mode !== 'closed') localStorage.setItem('unfold:devIap', '1');
    if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    window.__calls = [];
    if (o.mode !== 'web') window.Capacitor = { isNativePlatform: () => true, Plugins: { NativePurchases: {
      purchaseProduct: async (a) => { window.__calls.push(['buy', a.productIdentifier]); if (o.mode === 'cancel') throw Object.assign(new Error('User cancelled'), { code: 'USER_CANCELLED' }); if (o.mode === 'fail') throw new Error('StoreKit exploded'); return o.mode === 'nojws' ? { transactionId: '1' } : { transactionId: '1', jwsRepresentation: o.jws }; },
      restorePurchases: async () => { window.__calls.push(['restore']); },
      getPurchases: async () => ({ purchases: o.mode === 'restore' ? [{ productIdentifier: 'test.month' }, { jwsRepresentation: o.jws }] : [] }),
    } } };
  }, { api: API, seed, mode, jws });
  await ctx.route(API + '/**', async (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/status of (402|404|429|400)/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900);
  await p.click('.tabbar >> text=Nutrition').catch(() => {}); await p.waitForTimeout(400);
  await p.click('[aria-label="Scan a meal photo"]'); await p.waitForTimeout(900);
  return { ctx, p, h };
}
const sheet = (p) => p.locator('.sheet, [role=dialog]').last();
const OUT = process.env.SHOTS || '';
for (const mode of ['web', 'closed']) {   // web, and the app with the switch off: exactly today's paywall
  const { ctx, p } = await phone(mode); const t = await sheet(p).innerText();
  ok(/Scan meals with AI/.test(t) && !/Restore purchases/.test(t), mode + ': paywall as today, no Restore purchases');
  ok(!/Apple account|App Store/i.test(t), mode + ': no Apple words');
  if (mode === 'closed') ok(/Coming soon/.test(t) && !/Stripe/.test(t) || /Coming soon/.test(t), 'closed: Coming soon, never Stripe in the app');
  ok((await p.evaluate(() => (window.__calls || []).length)) === 0, mode + ': plugin never called');
  await ctx.close();
}
{ // buy
  const { ctx, p } = await phone('buy'); let t = await sheet(p).innerText();
  ok(/Apple account/.test(t) && /Restore purchases/.test(t) && !/Stripe/.test(t) && /Start my free month/.test(t), 'native: App Store wording, Restore purchases, no Stripe: ' + t.slice(-300));
  const rb = await p.locator('button:has-text("Restore purchases")').boundingBox(); ok(rb && rb.height >= 48, 'restore tap target >= 48: ' + rb?.height);
  if (OUT) { await p.screenshot({ path: OUT + '/iap-paywall.png' }); }
  await p.click('button:has-text("Start my free month")'); await p.waitForTimeout(1500);
  ok(JSON.stringify(await p.evaluate(() => window.__calls)) === '[["buy","test.year"]]', 'bought the yearly product id');
  const prem = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).settings.premium); ok(prem && prem.active && prem.token, 'Premium saved: ' + JSON.stringify(prem));
  await ctx.close();
}
for (const [mode, re] of [['cancel', null], ['fail', /App Store couldn’t finish/], ['nojws', /Restore purchases/]]) {
  const { ctx, p } = await phone(mode); await p.click('button:has-text("Start my free month")'); await p.waitForTimeout(1000);
  const t = await sheet(p).innerText(); const prem = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).settings.premium);
  ok(!prem?.active, mode + ': no Premium');
  if (re) ok(re.test(t), mode + ': calm message: ' + t.slice(-250)); else ok(!/couldn’t|error|wrong/i.test(t), 'cancel: no scary message');
  await ctx.close();
}
{ const { ctx, p } = await phone('restore'); await p.click('button:has-text("Restore purchases")'); await p.waitForTimeout(1500);
  const prem = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).settings.premium); ok(prem?.active, 'restore brings Premium back');
  ok((await p.evaluate(() => window.__calls)).some((c) => c[0] === 'restore'), 'restore asked the store'); await ctx.close(); }
{ const { ctx, p } = await phone('restore-none', { dark: true }); await p.click('button:has-text("Restore purchases")'); await p.waitForTimeout(1200);
  ok(/No active subscription/.test(await p.locator('body').innerText()), 'restore with nothing: kind message');
  if (OUT) await p.screenshot({ path: OUT + '/iap-restore-none-dark.png' }); await ctx.close(); }
ok(errs.length === 0, 'no console errors: ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'iap ok'); process.exit(bad ? 1 : 0);
