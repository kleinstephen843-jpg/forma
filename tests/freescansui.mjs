// Y1 (app): "Try 3 scans free" appears only when the worker says so; 3 scans work, the 4th shows the paywall; off / old worker = today.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
const PORT = 5471, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const real = globalThis.fetch; let aiCalls = 0;
globalThis.fetch = async (u, o = {}) => { if (String(u).includes('api.anthropic.com')) { aiCalls++; return new Response(JSON.stringify({ stop_reason: 'end_turn', model: 'm', content: [{ type: 'text', text: JSON.stringify({ is_food: true, meal_title: 'Toast', items: [{ name: 'Toast', portion: '1 slice', grams: 30, calories: 80, protein_g: 3, carbs_g: 15, fat_g: 1, confidence: 'medium' }], notes: '' }) }] }), { status: 200 }); } return real(u, o); };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJUJEUgg==', 'base64');
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true; delete seed.settings.premium;
async function phone(h, { old = false, dark = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); } }, { api: API, seed });
  await ctx.route(API + '/**', async (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (old && path === '/free-scans') return route.fulfill({ status: 404, headers: cors, body: '{"error":"not_found"}' });   // an old worker
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/status of (402|404|429)/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900);
  await p.click('.tabbar >> text=Nutrition').catch(() => {}); await p.waitForTimeout(400);
  return { ctx, p };
}
const openScan = async (p) => { await p.click('[aria-label="Scan a meal photo"]'); await p.waitForTimeout(900); };
const OUT = process.env.SHOTS || '';
for (const mode of ['off', 'old']) {   // switch off, and an old worker: exactly today's paywall, no free-scan words
  const h = makeWorker({ APP_URL: ORIGIN + '/', ANTHROPIC_API_KEY: 'k' });
  const { ctx, p } = await phone(h, { old: mode === 'old' }); await openScan(p);
  const t = await p.locator('.sheet, [role=dialog]').last().innerText();
  ok(/Scan meals with AI/.test(t), mode + ': paywall shown'); ok(!/free scan|scans free/i.test(t), mode + ': no free-scan words');
  ok(await p.locator('input[type=file]').count() >= 0 && await p.locator('button:has-text("Camera")').count() === 0, mode + ': no camera for a non-member');
  await ctx.close();
}
{ // ON
  const h = makeWorker({ APP_URL: ORIGIN + '/', ANTHROPIC_API_KEY: 'k', FREE_SCANS_ENABLED: 'true' });
  const { ctx, p } = await phone(h); await openScan(p);
  let t = await p.locator('.sheet, [role=dialog]').last().innerText();
  ok(/3 free scans left/.test(t) && /No card needed/.test(t), 'notice says 3 free scans left: ' + t.slice(0, 120));
  ok(await p.locator('button:has-text("Camera")').count() === 1, 'camera is offered');
  if (OUT) await p.screenshot({ path: OUT + '/free-scans-3.png' });
  for (let i = 0; i < 3; i++) {
    if (i) await openScan(p);
    await p.locator('input[type=file]').last().setInputFiles({ name: 'meal.png', mimeType: 'image/png', buffer: PNG }); await p.waitForTimeout(700);
    await p.click('button:has-text("Analyze with AI")'); await p.waitForSelector('text=Toast', { timeout: 15000 }); await p.waitForTimeout(300);
    ok(true, 'scan ' + (i + 1));
    await p.click('button:has-text("Add"), button:has-text("Save")').catch(() => {}); await p.waitForTimeout(700);
    if (await p.locator('[aria-label="Close"]').count()) await p.click('[aria-label="Close"]').catch(() => {});
    await p.waitForTimeout(300);
  }
  ok(aiCalls === 3, 'the AI was called 3 times: ' + aiCalls);
  const dev = await p.evaluate(() => JSON.parse(localStorage.getItem('forma:freescans')).id); ok(/^[a-f0-9]{32}$/.test(dev), 'a random device id was made');
  ok(await p.evaluate(() => !JSON.parse(localStorage.getItem('unfold:v1')).settings.premium?.token), 'no Premium token was created');
  await openScan(p);
  t = await p.locator('.sheet, [role=dialog]').last().innerText();
  ok(/used your 3 free scans/.test(t) && /Scan meals with AI/.test(t), 'the 4th time: friendly note and the paywall: ' + t.slice(0, 160));
  ok(await p.locator('button:has-text("Camera")').count() === 0, 'no camera after 3');
  ok(await p.locator('button:has-text("Search or type food instead")').count() >= 1, 'search stays free');
  if (OUT) await p.screenshot({ path: OUT + '/free-scans-used.png' });
  // reinstall-style reuse: same IP + new device id still counts toward the IP limit only; a cleared id gets 3 more until the IP cap
  await ctx.close();
}
console.log(errs.length ? 'console errors: ' + errs.slice(0, 3).join(' | ') : '');
ok(errs.length === 0, 'zero console errors');
await b.close(); srv.close?.();
console.log(bad ? bad + ' FAILED' : 'freescansui ok'); process.exit(bad ? 1 : 0);
