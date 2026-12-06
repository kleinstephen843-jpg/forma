// H1 part 1: Apple Health (read-only) inside the iPhone app. The plugin is a mock. Web and "switch off" show nothing.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
const PORT = 5481, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true; seed.settings.accountCardHidden = true; delete seed.settings.premium;
const day = (n) => { const d = new Date(); d.setHours(8, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
// mode: 'web' | 'off' (native, switch off) | 'on' | 'deny' | 'err'
async function phone(mode, { dark = false, scale = 1, units = null, connected = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  const sd = structuredClone(seed); if (units) sd.profile.units = units; if (connected) sd.health = { on: true, hidden: true };
  await ctx.addInitScript((o) => {
    if (o.mode !== 'off') localStorage.setItem('unfold:devHealth', '1');
    if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    window.__calls = [];
    if (o.mode !== 'web') window.Capacitor = { isNativePlatform: () => true, Plugins: { Health: {
      requestAuthorization: async (a) => { window.__calls.push(['auth', JSON.stringify(a)]); if (o.mode === 'deny') return { readAuthorized: [], readDenied: ['steps', 'calories', 'workouts'] }; if (o.mode === 'err') throw new Error('no'); return { readAuthorized: ['steps', 'calories', 'workouts'], readDenied: [] }; },
      queryAggregated: async (a) => { window.__calls.push(['agg', a.dataType]); return { samples: a.dataType === 'steps' ? o.steps : o.cal }; },
      queryWorkouts: async () => { window.__calls.push(['wk']); return { workouts: o.workouts }; },
    } } };
  }, { mode, seed: sd, steps: [{ startDate: day(0).toISOString(), value: 4812, unit: 'count' }, { startDate: day(1).toISOString(), value: 7000 }], cal: [{ startDate: day(0).toISOString(), value: 310.4 }],
    workouts: [{ workoutType: 'running', startDate: day(1).toISOString(), duration: 1920, totalDistance: 5000, totalEnergyBurned: 290 }, { workoutType: 'bogus', startDate: 'nope', duration: 100 }] });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  if (scale !== 1) await p.addInitScript((s) => { document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = s * 100 + '%'; }); }, scale);
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900);
  return { ctx, p };
}
const OUT = process.env.SHOTS || '';
const noSideways = async (p, m) => ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), m + ' no sideways scroll');

// 1. web and switch-off show nothing
for (const mode of ['web', 'off']) {
  const { ctx, p } = await phone(mode);
  ok(await p.locator('#health-card').count() === 0, mode + ': no card'); ok(await p.locator('#steps-today').count() === 0, mode + ': no steps');
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).health)) === undefined, mode + ': no health field saved');
  await p.click('.tabbar >> text=Profile'); await p.waitForTimeout(400);
  ok(await p.getByText('Apple Health').count() === 0, mode + ': no Profile row');
  await ctx.close();
}
// 2. native + on: card, connect, numbers
{
  const { ctx, p } = await phone('on');
  ok(await p.locator('#health-card').isVisible(), 'card shown once'); ok(await p.locator('#steps-today').count() === 0, 'no steps before connecting');
  if (OUT) await p.screenshot({ path: OUT + '/health-card.png' });
  const btn = p.locator('#health-card button', { hasText: 'Connect' }); const bb = await btn.boundingBox(); ok(bb && bb.height >= 48, 'Connect tap target >= 48px');
  await noSideways(p, 'card');
  const t0 = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('unfold:v1')).targets));
  await btn.click(); await p.waitForTimeout(900);
  ok(await p.locator('#health-card').count() === 0, 'card gone after connect');
  const calls = await p.evaluate(() => window.__calls); const auth = calls.find((c) => c[0] === 'auth');
  ok(auth && !/write":\["/.test(auth[1]) && /"write":\[\]/.test(auth[1]) && /steps/.test(auth[1]) && !/heart|sleep/i.test(auth[1]), 'asks read-only for steps, calories, workouts only');
  ok(await p.locator('#steps-today').isVisible(), 'steps shown'); ok((await p.locator('#steps-today').innerText()).includes('4,812 steps today'), '4,812 steps today');
  ok((await p.locator('#steps-today').innerText()).includes('Goal 5,000'), 'default goal 5,000');
  ok((await p.locator('#burned-today').innerText()).includes('310'), 'burned today 310');
  const h = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).health);
  ok(h.on && Object.keys(h.days).length === 2 && h.workouts.length === 1, 'daily totals and one clean workout kept (bad row dropped)');
  ok(h.workouts[0].kind === 'run' && h.workouts[0].minutes === 32 && h.workouts[0].meters === 5000 && h.workouts[0].kcal === 290, 'run fields');
  ok(Object.keys(h).every((k) => ['on', 'hidden', 'goal', 'days', 'workouts', 'at'].includes(k)), 'only totals and workouts stored');
  ok(Object.keys(h.days['' + Object.keys(h.days)[0]]).sort().join() === 'kcal,steps', 'a day holds only steps and calories');
  const t = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('unfold:v1')).targets)); ok(t === t0, 'calorie target unchanged by burned calories');
  if (OUT) await p.screenshot({ path: OUT + '/health-home.png' });
  await noSideways(p, 'home connected');
  // Profile: change goal, disconnect
  await p.click('.tabbar >> text=Profile'); await p.waitForTimeout(500);
  await p.getByText('Apple Health').first().click(); await p.waitForTimeout(400);
  if (OUT) await p.screenshot({ path: OUT + '/health-profile.png' });
  await p.selectOption('#step-goal', '8000'); await p.waitForTimeout(300);
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).health.goal)) === 8000, 'goal saved');
  const off = p.locator('#health-off'); const ob = await off.boundingBox(); ok(ob && ob.height >= 48, 'Disconnect tap target >= 48px');
  await off.click(); await p.waitForTimeout(400);
  const h2 = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).health); ok(!h2.on && !h2.days && !h2.workouts && h2.goal === 8000, 'disconnect forgets totals, keeps goal');
  await p.click('.tabbar >> text=Home'); await p.waitForTimeout(400);
  ok(await p.locator('#steps-today').count() === 0 && await p.locator('#health-card').count() === 0, 'after disconnect: nothing on Home, card does not nag');
  await ctx.close();
}
// 3. deny and "Not now"
{
  const { ctx, p } = await phone('deny');
  await p.locator('#health-card button', { hasText: 'Connect' }).click(); await p.waitForTimeout(700);
  ok(await p.locator('#health-card').count() === 0 && await p.locator('#steps-today').count() === 0, 'denied: card hides, no steps');
  ok(!(await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).health.on)), 'denied: not connected');
  await ctx.close();
  const e = await phone('on'); await e.p.locator('#health-card button', { hasText: 'Not now' }).click(); await e.p.waitForTimeout(400);
  ok(await e.p.locator('#health-card').count() === 0, 'Not now hides the card'); await e.p.reload(); await e.p.waitForTimeout(700); ok(await e.p.locator('#health-card').count() === 0, 'Not now stays hidden');
  await e.p.click('.tabbar >> text=Profile'); await e.p.waitForTimeout(400); ok(await e.p.getByText('Apple Health').count() >= 1, 'Profile still offers Apple Health');
  await e.ctx.close();
  const r = await phone('err'); await r.p.locator('#health-card button', { hasText: 'Connect' }).click(); await r.p.waitForTimeout(600);
  ok(await r.p.locator('#health-card').count() === 1, 'plugin error: card stays so she can try again'); await r.ctx.close();
}
// 3a. connected but no steps yet today: a calm line, not "0 steps today"
{
  const { ctx, p } = await phone('on', { connected: true }); await p.evaluate(async () => { const { store } = await import('/js/store.js'); store.update((s) => { s.health.days = {}; }); }); await p.waitForTimeout(500);
  const t = await p.locator('#steps-today').innerText(); ok(/Your steps will show here/.test(t) && !/^0 steps/.test(t), 'no steps yet: calm line: ' + t.replace(/\n/g, ' ')); await ctx.close();
}
// 3b. Progress: steps for 7 days and the average; web shows none
{
  const { ctx, p } = await phone('on', { connected: true }); await p.waitForTimeout(600);
  await p.click('.tabbar >> text=Progress'); await p.waitForTimeout(600);
  const t = await p.locator('#steps-week').count(); ok(t === 1, 'Progress has the Steps section');
  const card = p.locator('#steps-week + .card'); const txt = await card.innerText();
  ok(/5,906 a day/.test(txt), 'average of 4,812 and 7,000 = 5,906: ' + txt.replace(/\n/g, ' ').slice(0, 60));
  await card.scrollIntoViewIfNeeded(); if (OUT) await p.screenshot({ path: OUT + '/health-progress.png' });
  ok(await p.getByText('A 5,000-step day').count() >= 1, 'step badges listed when connected');
  await noSideways(p, 'progress');
  await ctx.close();
  const w = await phone('web'); await w.p.click('.tabbar >> text=Progress'); await w.p.waitForTimeout(500);
  ok(await w.p.locator('#steps-week').count() === 0 && await w.p.getByText('A 5,000-step day').count() === 0, 'web: no Steps section, no step badges'); await w.ctx.close();
}
// 4. looks: dark and 160% text, already connected
for (const [dark, scale] of [[true, 1], [false, 1.6]]) {
  const { ctx, p } = await phone('on', { dark, scale, connected: true }); await p.waitForTimeout(500);
  ok(await p.locator('#steps-today').isVisible(), `connected on load (${dark ? 'dark' : 'light'} ${scale})`);
  await noSideways(p, `${dark ? 'dark' : 'light'} ${scale}`);
  if (OUT) await p.screenshot({ path: OUT + `/health-${dark ? 'dark' : 'x' + scale}.png` });
  await ctx.close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'health: all ok'); process.exit(bad ? 1 : 0);
