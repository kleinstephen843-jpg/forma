// P3: the owner's private stats page (stats.html). A fake worker answers /stats.
import { chromium, serve } from './lib/seed.mjs';
const PORT = 5483, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const mo = new Date().toISOString().slice(0, 7), today = new Date().toISOString().slice(0, 10);
const DATA = { days: {}, trialCodes: { LAUNCH: { [today]: { trials: 6, paid: 2 } }, ANNA: { [today]: { trials: 4, paid: 1 } } },
  trialMonths: { LAUNCH: { [mo]: { trials: 6, paid: 2 }, '2026-11': { trials: 3, paid: 1 } }, ANNA: { [mo]: { trials: 4, paid: 1 } } } };
const seen = [];
async function page(mode, { w = 390, dark = false, scale = 1 } = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 }, colorScheme: dark ? 'dark' : 'light', acceptDownloads: true, serviceWorkers: 'block' });
  await ctx.addInitScript((api) => { localStorage.setItem('unfold:devApi', api); }, API);
  await ctx.route(API + '/**', (route) => {
    const req = route.request(); const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const body = JSON.parse(req.postData() || '{}'); seen.push({ url: req.url(), body });
    if (body.token !== 'right-password-123') return route.fulfill({ status: 403, headers: cors, body: '{"error":"forbidden"}' });
    route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(mode === 'empty' ? { days: {}, trialCodes: {}, trialMonths: {} } : mode === 'old' ? { days: {}, trialCodes: DATA.trialCodes } : DATA) });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/403/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  if (scale !== 1) await p.addInitScript((s) => { document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = s * 100 + '%'; }); }, scale);
  await p.goto(ORIGIN + '/stats.html'); return { ctx, p };
}
const login = async (p, pw) => { await p.fill('#pw', pw); await p.click('#go'); await p.waitForTimeout(500); };
const OUT = process.env.SHOTS || '';
ok((await (await fetch(ORIGIN + '/stats.html')).text()).includes('name="robots" content="noindex'), 'noindex');
{ // wrong password
  const { ctx, p } = await page('full');
  await login(p, 'nope'); ok(await p.locator('#msg').isVisible() && /not right/.test(await p.locator('#msg').innerText()), 'wrong password message');
  ok(await p.locator('#out').isHidden(), 'nothing shown'); ok((await p.locator('#pw').inputValue()) === '', 'password box cleared');
  ok(!p.url().includes('nope') && !p.url().includes('?'), 'password never in the address');
  await ctx.close();
}
{ // right password: several codes, totals, months, payout, csv
  const { ctx, p } = await page('full');
  await login(p, 'right-password-123');
  ok(!p.url().includes('right-password'), 'password not in the address');
  ok(JSON.stringify(seen.at(-1).body.codesOnly) === 'true' && seen.at(-1).url.endsWith('/stats'), 'asks the stats route only');
  const c = await p.locator('#codes').innerText();
  ok(/LAUNCH\s+6\s+2\s+33%/.test(c) && /ANNA\s+4\s+1\s+25%/.test(c) && /All codes\s+10\s+3\s+30%/.test(c), 'per-code and total numbers: ' + c.replace(/\s+/g, ' '));
  ok((await p.locator('#months').innerText()).includes('2026-11'), 'a month list');
  ok((await p.locator('#days').innerText()).includes(today), 'a day list');
  await p.selectOption('#month', mo); await p.fill('#rate', '2.50'); await p.waitForTimeout(200);
  const o = await p.locator('#owed').innerText(); ok(/LAUNCH\s+2\s+\$5\.00/.test(o) && /ANNA\s+1\s+\$2\.50/.test(o) && /Total\s+3\s+\$7\.50/.test(o), 'payout sum $7.50: ' + o.replace(/\s+/g, ' '));
  await p.selectOption('#month', '2026-11'); ok(/\$2\.50/.test(await p.locator('#owed').innerText()), 'other month: LAUNCH 1 paid = $2.50');
  await p.selectOption('#month', mo);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#csv')]);
  const fs = await import('node:fs'); const csv = fs.readFileSync(await dl.path(), 'utf8');
  ok(dl.suggestedFilename() === `forma-influencers-${mo}.csv`, 'csv file name');
  const lines = csv.trim().split(/\r?\n/);
  ok(lines[0] === 'month,code,trials_started,members_who_paid,percent_paid,dollars_per_paying_member,amount_owed', 'csv header');
  ok(lines.includes(`${mo},LAUNCH,6,2,33%,2.50,5.00`) && lines.includes(`${mo},ANNA,4,1,25%,2.50,2.50`) && lines.at(-1) === 'TOTAL,,,3,,2.50,7.50', 'csv rows and total: ' + lines.join(' | '));
  ok(!/@|email|token|password/i.test(csv), 'csv holds no personal data');
  const bx = await p.locator('#go').boundingBox(); ok(bx === null || bx.height >= 48, 'tap targets');
  if (OUT) await p.screenshot({ path: OUT + '/stats-390.png', fullPage: true });
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), '390 no sideways page scroll');
  ok(await p.evaluate(() => [...document.querySelectorAll('.card')].every((c) => c.scrollWidth <= c.clientWidth + 1)), '390 no table is cut off inside its card');
  // stays open in this tab on reload, is locked by the button, and nothing is kept after the tab closes
  await p.reload(); await p.waitForTimeout(600); ok(await p.locator('#out').isVisible(), 'kept for this tab on reload');
  ok((await p.evaluate(() => localStorage.getItem('forma:stats-pw'))) === null, 'not in permanent storage');
  await p.click('#out-btn'); ok(await p.locator('#login').isVisible() && await p.locator('#out').isHidden(), 'lock button');
  await p.reload(); await p.waitForTimeout(400); ok(await p.locator('#login').isVisible(), 'locked stays locked');
  await ctx.close();
}
{ // no codes yet
  const { ctx, p } = await page('empty'); await login(p, 'right-password-123');
  ok(/No trial codes have been used yet/.test(await p.locator('#codes').innerText()), 'no codes message');
  ok(/No paying members/.test(await p.locator('#owed').innerText()), 'payout says nothing to pay');
  await ctx.close();
}
{ // older worker without month totals: months are added up from the days
  const { ctx, p } = await page('old'); await login(p, 'right-password-123');
  await p.selectOption('#month', mo); await p.fill('#rate', '1'); await p.waitForTimeout(200);
  ok(/Total\s+3\s+\$3\.00/.test(await p.locator('#owed').innerText()), 'old worker: month built from days');
  await ctx.close();
}
for (const [w, dark, scale, name] of [[1100, false, 1, 'desktop'], [390, true, 1, 'dark'], [390, false, 1.6, 'x160']]) {
  const { ctx, p } = await page('full', { w, dark, scale }); await login(p, 'right-password-123');
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), name + ' no sideways page scroll');
  if (name !== 'x160') ok(await p.evaluate(() => [...document.querySelectorAll('.card')].every((c) => c.scrollWidth <= c.clientWidth + 1)), name + ' no table cut off');
  if (OUT) await p.screenshot({ path: OUT + '/stats-' + name + '.png' });
  await ctx.close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'statspage: all ok'); process.exit(bad ? 1 : 0);
