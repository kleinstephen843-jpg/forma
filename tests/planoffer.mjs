// P4: after "your plan" in sign-up, one calm Premium card, only when purchases are open. A fake worker answers the trial-code check.
import { chromium, serve, IOS_UA } from './lib/seed.mjs';
const PORT = 5484, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
async function toPlan({ open = false, url = '/', dark = false, scale = 1 } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript((api) => localStorage.setItem('unfold:devApi', api), API);
  if (open) await ctx.route('**/js/config.js', async (route) => { const r = await route.fetch(); route.fulfill({ response: r, body: (await r.text()).replace('PURCHASES_OPEN = false', 'PURCHASES_OPEN = true') }); });
  await ctx.route(API + '/**', (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname; const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const body = JSON.parse(req.postData() || '{}');
    if (path === '/trial/check') return route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(String(body.code).toUpperCase() === 'LAUNCH' ? { valid: true, code: 'LAUNCH', days: 8 } : { valid: false }) });
    route.fulfill({ status: 404, headers: { ...cors, 'Content-Type': 'application/json' }, body: '{"error":"not_found"}' });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/status of (402|404|429|400)|Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  if (scale !== 1) await p.addInitScript((s) => { document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = s * 100 + '%'; }); }, scale);
  p.setDefaultTimeout(8000);
  await p.goto(ORIGIN + url); await p.getByText(/check with your doctor/i).waitFor();
  const cont = () => p.getByRole('button', { name: /Continue/ }).click();
  await p.getByRole('button', { name: /Get started/ }).click(); await p.getByPlaceholder('Your first name').fill('Anna'); await cont();
  await p.getByLabel('Age').fill('55'); await cont(); await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('5'); await p.getByLabel('Weight').fill('150'); await cont(); await p.getByRole('button', { name: /Feel healthier/ }).first().click(); await cont();
  await p.getByText('What do you want most?').waitFor(); await p.getByRole('button', { name: /Joints and balance/ }).click(); await cont();
  await p.getByRole('button', { name: /Skip this one/ }).click(); await p.getByText('Anything we should go easy on?').waitFor(); await cont();
  await p.getByText('Your fitness experience').waitFor(); await p.getByRole('button', { name: /Skip this one/ }).click(); await p.getByRole('button', { name: /Skip this one/ }).click();
  for (let i = 0; i < 2; i++) await cont(); await cont();
  await p.getByText(/Your plan is ready/).waitFor(); await p.waitForTimeout(500);
  return { ctx, p };
}
const noSide = async (p, m) => ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), m + ' no sideways scroll');
{ // paused: exactly as today
  const { ctx, p } = await toPlan();
  ok(await p.locator('#plan-offer').count() === 0, 'purchases paused: no Premium card');
  ok(!/premium|subscribe|\$8/i.test(await p.locator('.screen').innerText()), 'paused: no Premium words in the plan screen');
  await p.getByRole('button', { name: /Start using Kindstart/ }).click(); await p.waitForSelector('nav.tabbar'); ok(true, 'paused: sign-up still finishes');
  await ctx.close();
}
{ // open, no code
  const { ctx, p } = await toPlan({ open: true });
  const card = p.locator('#plan-offer'); ok(await card.count() === 1, 'open: card shown');
  const t = await card.innerText();
  ok(/\$8\.28/.test(t) && /\$65\.98/.test(t), 'prices come from PRICES: ' + t.replace(/\n/g, ' ').slice(0, 160));
  ok(!/free trial|days free/i.test(t), 'no trial claim without a code');
  ok(await p.locator('#offer-free').isVisible() && await p.locator('#offer-premium').isVisible(), 'both buttons');
  const a = await p.locator('#offer-free').boundingBox(), c = await p.locator('#offer-premium').boundingBox();
  ok(a.height >= 48 && Math.abs(a.height - c.height) < 1 && Math.abs(a.width - c.width) < 1, 'Continue free is as big as the Premium button');
  ok(await card.locator('input:checked').count() === 0 && !/\d+:\d\d|hurry|only today|last chance/i.test(t), 'nothing pre-ticked or counted down');
  await noSide(p, 'open');
  if (OUT) { await card.scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + '/offer-open.png' }); }
  await p.locator('#offer-free').click(); await p.waitForSelector('nav.tabbar');
  ok(await p.evaluate(() => !!JSON.parse(localStorage.getItem('unfold:v1')).profile), 'Continue free finishes sign-up');
  ok(!(await p.evaluate(() => document.body.innerText)).match(/Premium, if you want/), 'no card after');
  await ctx.close();
}
{ // open, arrived with ?code=LAUNCH
  const { ctx, p } = await toPlan({ open: true, url: '/?code=launch' });
  ok(await p.locator('#code-input').inputValue() === 'LAUNCH', 'code box filled from the link');
  ok(!p.url().includes('code='), 'code removed from the address');
  await p.locator('#code-go').click(); await p.waitForTimeout(700);
  ok(/8 days free/.test(await p.locator('#plan-offer').innerText()), 'valid code: 8 days free line');
  if (OUT) { await p.locator('#plan-offer').scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + '/offer-code.png' }); }
  await p.locator('#offer-premium').click(); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(600);
  ok(await p.locator('#premium').count() === 1, 'See Premium lands in Profile, Premium section');
  await ctx.close();
}
for (const [dark, scale, n] of [[true, 1, 'dark'], [false, 1.6, 'x160']]) {
  const { ctx, p } = await toPlan({ open: true, dark, scale }); ok(await p.locator('#plan-offer').isVisible().catch(() => false) || await p.locator('#plan-offer').count() === 1, n + ' card present'); await noSide(p, n);
  if (OUT) { await p.locator('#plan-offer').scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + '/offer-' + n + '.png' }); }
  await ctx.close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'planoffer: all ok'); process.exit(bad ? 1 : 0);
