// Phase 24 W8: "Your Premium" (usage, what is included), the two-screen tour after a NEW unlock, and the 3-day trial note.
// The free -> unlock step runs against the real worker code (free code); the Stripe trial is seeded because Stripe cannot run here.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
import { readFileSync } from 'node:fs';
const m = /PRICES = \{ month: ([\d.]+), year: ([\d.]+) \}/.exec(readFileSync(new URL('../js/config.js', import.meta.url), 'utf8')); const PRICES = { month: +m[1], year: +m[2] };   // read, never typed here
const PORT = 5480, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const h = makeWorker({ APP_URL: ORIGIN + '/', FREE_CODES: 'MOM-7K2Q-PLUM' });
const OUT = process.env.SHOTS || '';
async function phone(seed, { dark = false, scale = 0 } = {}) {
  const stay = seed.settings.premium && seed.settings.premium.status === 'trialing' ? seed.settings.premium : null;   // Stripe cannot run here: the server 'agrees' with the seeded trial
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    if (o.scale) document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.scale) + 'px'; }); }, { api: API, seed, scale });
  await ctx.route(API + '/**', async (route) => { const req = route.request(); const path = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (stay && path === '/status') return route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(stay) });
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) }); });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000); return { ctx, p };
}
const base = richSeed(NOW); base.settings.onboarded = true; base.settings.planCardHidden = true; base.settings.sundayPlanDismissed = '2026-12-06'; base.settings.recapSeen = '2026-11-30';
const flag = (p, k) => p.evaluate((k) => JSON.parse(localStorage.getItem('unfold:v1')).settings[k], k);
const toProfile = async (p) => { await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(500); };

// 1. free user unlocks with a code: the tour appears once
const A = await phone(base); let p = A.p;
ok(await p.locator('#premium-tour').count() === 0, 'free user: no tour');
await p.evaluate(async () => { const m = await import('/js/premium.js'); await m.redeemCode('MOM-7K2Q-PLUM'); }); await p.waitForTimeout(800);
ok(await p.locator('#premium-tour').count() === 1 && /Welcome to Premium/.test(await p.locator('body').innerText()), 'the tour opens after a new unlock');
ok((await p.locator('#tour-next').boundingBox()).height >= 48, 'big Next button'); if (OUT) await p.screenshot({ path: OUT + '/tour1.png' });
await p.locator('#tour-next').click(); await p.waitForTimeout(200); ok(/And every week/.test(await p.locator('body').innerText()) && /2 of 2/.test(await p.locator('#premium-tour').innerText()), 'screen 2 of 2');
if (OUT) await p.screenshot({ path: OUT + '/tour2.png' });
await p.locator('#tour-done').click(); await p.waitForTimeout(300); ok(await p.locator('#premium-tour').count() === 0 && await flag(p, 'premiumTourSeen') === true, 'Got it closes it for good');
await p.reload(); await p.waitForTimeout(1000); ok(await p.locator('#premium-tour').count() === 0, 'never again after a reload');
// 2. Your Premium page: nothing used, then real counts
await toProfile(p); let t = await p.locator('#premium-use').innerText(); ok(/Nothing yet this month/.test(t), 'empty month is kind: ' + t.replace(/\n/g, ' '));
ok(/Everything that was free stays free/.test(await p.locator('#premium-included').innerText()) && (await p.locator('#premium-included').innerText()).includes('What can I make?'), 'what is included is listed');
await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('unfold:v1')); s.settings.premiumUse = { month: '2026-12', counts: { scan: 4, ask: 2, label: 1, plan: 1 } }; localStorage.setItem('unfold:v1', JSON.stringify(s)); });
await p.reload(); await p.waitForTimeout(1000); await toProfile(p);
t = await p.locator('#premium-use').innerText(); ok(/meals scanned\s*4/.test(t) && /questions asked\s*2/.test(t) && /labels read\s*1/.test(t) && /plan adjustments\s*1/.test(t) && !/weekly notes/.test(t), 'this month counts: ' + t.replace(/\n/g, ' '));
await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('unfold:v1')); s.settings.premiumUse.month = '2026-11'; localStorage.setItem('unfold:v1', JSON.stringify(s)); });
await p.reload(); await p.waitForTimeout(1000); await toProfile(p); ok(/Nothing yet/.test(await p.locator('#premium-use').innerText()), 'last month is not shown this month');
if (OUT) { await p.locator('#premium-use').scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + '/yourpremium.png' }); }
await A.ctx.close();

// 3. someone who already had Premium never gets the tour
const had = structuredClone(base); had.settings.premium = { token: 'UF1.a.b', active: true, status: 'free', checkedAt: Date.now() };
const H = await phone(had); ok(await H.p.locator('#premium-tour').count() === 0, 'existing member: no tour'); await H.ctx.close();

// 4. trial note: only in the last 3 days, exact date and amount, can be dismissed
const mk = (daysLeft, extra = {}) => { const s = structuredClone(base); s.settings.premium = { token: 'UF1.a.b', active: true, status: 'trialing', plan: 'month', trialEnd: NOW.getTime() + daysLeft * 86400000, renews: null, cancelAtPeriodEnd: false, checkedAt: Date.now(), ...extra }; return s; };
const T0 = await phone(mk(6)); ok(await T0.p.locator('#trial-note').count() === 0, '6 days left: no note'); await T0.ctx.close();
const T = await phone(mk(2)); p = T.p; ok(await p.locator('#trial-note').count() === 1, '2 days left: note shows');
t = await p.locator('#trial-note').innerText(); ok(/ends on Fri, Dec 11/.test(t) && t.includes(`$${PRICES.month}/month`) && /Manage subscription/.test(t), 'exact date, amount and how to cancel: ' + t.replace(/\n/g, ' '));
if (OUT) await p.screenshot({ path: OUT + '/trialnote.png' });
await p.locator('#trial-ok').click(); await p.waitForTimeout(300); ok(await p.locator('#trial-note').count() === 0, 'Got it hides it'); await p.reload(); await p.waitForTimeout(1000); ok(await p.locator('#trial-note').count() === 0, 'stays hidden');
await T.ctx.close();
const TC = await phone(mk(2, { cancelAtPeriodEnd: true })); ok(await TC.p.locator('#trial-note').count() === 0, 'already canceled: no note'); await TC.ctx.close();
const TY = await phone(mk(1, { plan: 'year' })); ok((await TY.p.locator('#trial-note').innerText()).includes(`$${PRICES.year}/year`), 'yearly plan shows the yearly amount'); await TY.ctx.close();

// 5. 160% dark: nothing overflows
const D = await phone(mk(2), { dark: true, scale: 1.6 }); ok(await D.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll at 160%'); if (OUT) await D.p.screenshot({ path: OUT + '/trialnote-dark160.png' }); await D.ctx.close();

await b.close(); srv.kill();
ok(!errs.length, 'console errors: ' + errs.slice(0, 3).join(' | '));
console.log(bad ? bad + ' FAILED' : 'premiumhub ok'); process.exit(bad ? 1 : 0);
