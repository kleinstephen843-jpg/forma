// Y3 (app): anonymous step counts go out only when the server says yes, once per step, with nothing but the step name. Friend code row is hidden until purchases open.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
const PORT = 5472, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const seed = richSeed(NOW); seed.plan = { startedAt: Date.now() }; seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true; delete seed.settings.premium;
async function phone(h, { old = false, state = seed, ctx0 } = {}) {
  const ctx = ctx0 || await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block' });
  const bodies = [];
  if (!ctx0) {
    await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (o.seed && !localStorage.getItem('unfold:v1')) localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); }, { api: API, seed: state });
    await ctx.route(API + '/**', async (route) => {
      const req = route.request(); const path = new URL(req.url()).pathname;
      const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
      if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      if (path === '/event') bodies.push({ raw: req.postData(), headers: req.headers() });
      if (old && path === '/event') return route.fulfill({ status: 404, headers: cors, body: '{"error":"not_found"}' });
      const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
      route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
    });
  }
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/status of (402|404|429)/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(4500);
  return { ctx, p, bodies };
}
const day = () => new Date().toISOString().slice(0, 10);
const count = (h, step) => Number(h.env.FORMA_KV._m.get(`ev:${day()}:${step}`)?.v || 0);
{ // ON: the steps she has reached are counted once
  const h = makeWorker({ APP_URL: ORIGIN + '/', EVENTS_ENABLED: 'true', STATS_TOKEN: 'x'.repeat(20) });
  const { ctx, p, bodies } = await phone(h);
  for (const s of ['quiz_start', 'quiz_done', 'plan_seen', 'first_workout']) ok(count(h, s) === 1, s + ' counted once: ' + count(h, s));
  ok(count(h, 'trial_start') === 0 && count(h, 'paywall_seen') === 0, 'steps she has not reached are not counted');
  ok(bodies.every((x) => /^\{"step":"[a-z0-9_]+"\}$/.test(x.raw)), 'the body is only {"step":...}: ' + bodies[0]?.raw);
  ok(bodies.every((x) => !x.headers.cookie && !x.headers.authorization), 'no cookie, no token');
  await p.reload(); await p.waitForTimeout(4000);
  ok(count(h, 'quiz_start') === 1 && count(h, 'plan_seen') === 1, 'a second visit does not count again');
  await p.click('.tabbar >> text=Nutrition').catch(() => {}); await p.waitForTimeout(400);
  await p.click('[aria-label="Scan a meal photo"]'); await p.waitForTimeout(2500);
  ok(count(h, 'paywall_seen') === 1, 'seeing the paywall is counted');
  const st = await h.call('/stats', { token: 'x'.repeat(20), days: 1 }, { origin: ORIGIN }); ok(st.status === 200 && st.body.days[day()].plan_seen === 1, 'the owner can read the counts: ' + JSON.stringify(st));
  await ctx.close();
}
{ // OFF (default): one polite try, then silence
  const h = makeWorker({ APP_URL: ORIGIN + '/' });
  const { ctx, p, bodies } = await phone(h);
  ok(h.env.FORMA_KV.keys().filter((k) => k.startsWith('ev:')).length === 0, 'nothing stored when the switch is off');
  ok(bodies.length === 1, 'only one request was made, then silence: ' + bodies.length);
  await ctx.close();
}
{ // OLD server (404): silent, no errors
  const h = makeWorker({ APP_URL: ORIGIN + '/', EVENTS_ENABLED: 'true' });
  const { ctx, bodies } = await phone(h, { old: true });
  ok(bodies.length === 1, 'old server: one try only: ' + bodies.length);
  await ctx.close();
}
{ // a brand-new phone with no profile only reaches quiz_start
  const h = makeWorker({ APP_URL: ORIGIN + '/', EVENTS_ENABLED: 'true' });
  const { ctx } = await phone(h, { state: null });
  ok(count(h, 'quiz_start') === 1 && count(h, 'quiz_done') === 0 && count(h, 'plan_seen') === 0, 'new phone: only quiz_start');
  await ctx.close();
}
{ // friend code row: hidden today (purchases are paused); the row works when opened
  const h = makeWorker({ APP_URL: ORIGIN + '/', FREE_CODES: 'MOM-7K2Q-PLUM' });
  const s2 = structuredClone(seed); s2.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', plan: 'month', renews: Date.now() + 86400000 * 20, checkedAt: Date.now() };
  const { ctx, p } = await phone(h, { state: s2 });
  await p.click('.tabbar >> text=Profile').catch(() => {}); await p.waitForTimeout(800);
  ok(await p.locator('#friend-code').count() === 0, 'friend code is hidden while purchases are paused');
  const r = await p.evaluate(async () => {
    const lib = await import('/js/lib.js'); const ui = await import('/js/screens/premiumui.js'); const d = document.createElement('div'); document.body.appendChild(d);
    lib.render(lib.html`<${ui.FriendCode} open=${true} />`, d); await new Promise((r) => setTimeout(r, 200));
    return { has: !!d.querySelector('#friend-code'), btn: d.querySelector('button')?.getBoundingClientRect().height };
  });
  ok(r.has && r.btn >= 48, 'row shows with a big button when open: ' + JSON.stringify(r));
  await ctx.close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.close?.();
console.log(bad ? bad + ' FAILED' : 'eventsapp ok'); process.exit(bad ? 1 : 0);
