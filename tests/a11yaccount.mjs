// QA A6 (Lane A), CC2: screen-reader sweep of the account sheets with accounts switched on (real worker code, fake network):
// "Sign in or create account", "Check your email", and "Delete account". Names, headings, focus in and back out.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
import { audit, makeReport } from './lib/a11yaudit.mjs';
const PORT = 5197, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const report = makeReport(ok); const h = makeWorker({ APP_URL: ORIGIN + '/' }); const E = 'mom@example.com';
async function phone(seed) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, hasTouch: true, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); } }, { api: API, seed });
  await ctx.route(API + '/**', async (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); return p;
}
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true;
const toProfile = async (p) => { await p.getByRole('button', { name: /^Profile/ }).last().tap(); await p.waitForTimeout(500); };
const closes = async (p, name, r) => {
  ok(r.focusIn, `${name}: the focus moves into the sheet`);
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  ok(await p.locator('.sheet').count() === 0, `${name}: Escape closes it`);
  ok(await p.evaluate(() => { const a = document.activeElement; return !!a && a !== document.body && document.contains(a); }), `${name}: the focus goes back to a real place`);
};
try {
  // Signed out: the two sign-in steps.
  const p = await phone(seed); await toProfile(p);
  await p.getByRole('button', { name: /Sign in or create/ }).first().tap(); await p.waitForTimeout(500);
  let r = await audit(p); report('Sign in sheet', r);
  await p.locator('input[type=email]').fill(E); await p.getByRole('button', { name: 'Email me a code' }).tap();
  await p.waitForSelector('input[autocomplete=one-time-code]'); await p.waitForTimeout(300);
  r = await audit(p); report('Check your email', r); await closes(p, 'Check your email', r);
  // Signed in: Delete account.
  await p.evaluate(async ([e]) => { const m = await import('/js/account.js'); await m.sendCode(e); }, [E]);
  await p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
  await p.reload(); await p.waitForTimeout(900); await toProfile(p);
  await p.getByRole('button', { name: 'Delete account' }).scrollIntoViewIfNeeded(); await p.getByRole('button', { name: 'Delete account' }).tap(); await p.waitForTimeout(500);
  r = await audit(p); report('Delete account', r); await closes(p, 'Delete account', r);
  await toProfile(p); report('Profile, signed in', await audit(p));
} catch (e) { ok(false, 'could not walk the account sheets: ' + String(e.message).split('\n')[0]); }
ok(!errs.length, 'no console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'a11yaccount FAILED' : 'a11yaccount ok'); process.exit(bad ? 1 : 0);
