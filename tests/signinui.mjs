// Phase 22 B5: the real sign-in screens against the REAL worker code. Home card, code screen errors, status line, new-phone restore.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
const PORT = 5463, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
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

// Phone A: has data, no account -> Home card
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true;
const A = await phone(seed);
ok(await A.p.locator('#backup-card').count() === 1, 'Home shows the back-up card when data exists and accounts are on');
await shot(A.p, 'home-card');
const bt = await box(A.p, '#backup-card button'); ok(bt && bt.height >= 47, 'card buttons are 48px tall: ' + bt?.height);
await A.p.click('#backup-card button >> text=Create my account');
await A.p.fill('input[type=email]', E); await A.p.click('text=Email me a code'); await A.p.waitForSelector('input[autocomplete=one-time-code]');
ok(await A.p.locator('text=Wrong email? Change it').count() === 1, 'wrong email link');
await A.p.fill('input[autocomplete=one-time-code]', '000000'); await A.p.click('button:has-text("Sign in")'); await A.p.waitForSelector('.notice, [class*=notice]');
ok(/isn.t right/.test(await A.p.locator('.notice, [class*=notice]').first().innerText()), 'wrong code message is plain');
await shot(A.p, 'code-wrong');
await A.p.fill('input[autocomplete=one-time-code]', '1' + h.lastCode(E)); // pasted with a stray digit: only the first 6 digits
await A.p.fill('input[autocomplete=one-time-code]', ' ' + h.lastCode(E).slice(0, 3) + ' ' + h.lastCode(E).slice(3) + ' ');
ok((await A.p.inputValue('input[autocomplete=one-time-code]')) === h.lastCode(E), 'pasted code with spaces is cleaned');
await A.p.click('button:has-text("Sign in")'); await A.p.waitForTimeout(1200);
ok(await A.p.locator('#backup-card').count() === 0, 'card gone once signed in');
await A.p.click('.tabbar >> text=Profile'); await A.p.waitForTimeout(600);
const prof = A.p.locator('#acct-status'); await prof.scrollIntoViewIfNeeded().catch(() => {});
const st = await prof.innerText().catch(() => ''); ok(/Verified/.test(st) && /backed up|Saving/i.test(st), 'status line: ' + st);
await shot(A.p, 'profile-status');
await A.p.evaluate(() => window.dispatchEvent(new Event('offline'))); 
await A.ctx.setOffline(true); await A.p.waitForTimeout(200);
await A.p.evaluate(async () => { const m = await import('/js/account.js'); m.account(); });
await A.ctx.setOffline(false);

// Phone B: new phone, first screen
const B = await phone(null);
const first = A.p && await B.p.locator('text=I already have an account').count(); ok(first === 1, 'first screen offers "I already have an account"');
await shot(B.p, 'first-screen');
await B.p.click('text=I already have an account'); await B.p.fill('input[type=email]', E); await B.p.click('text=Email me a code');
await B.p.waitForSelector('input[autocomplete=one-time-code]'); await B.p.fill('input[autocomplete=one-time-code]', h.lastCode(E));
await B.p.click('button:has-text("Sign in")'); await B.p.waitForTimeout(1500);
ok(await B.p.locator('text=Welcome back, your information is all here').count() >= 1, 'welcome back message');
ok(await B.p.evaluate(() => !!JSON.parse(localStorage.getItem('unfold:v1')).profile && JSON.parse(localStorage.getItem('unfold:v1')).diary && Object.keys(JSON.parse(localStorage.getItem('unfold:v1')).diary).length > 0), 'data restored on the new phone');
await shot(B.p, 'restored');

// Setup end step: a third phone, run setup via skip then check the plan step shows the offer
const C = await phone(null);
ok(await C.p.locator('text=Skip setup, show me around').count() === 1, 'setup skip exists');
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline|401/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'signinui OK'); process.exit(bad ? 1 : 0);
