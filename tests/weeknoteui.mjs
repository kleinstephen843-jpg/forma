// Phase 24 W5: "Your week, in words" on the Monday recap. Members only; the free recap is untouched; the tweak is applied only from the app's own list.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
const PORT = 5474, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const MON = new Date(2026, 11, 7, 10);   // Monday 7 Dec 2026
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
async function phone(seed, { dark = false, scale = 1, mock = 'ok' } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.clock.setFixedTime(MON);
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (o.seed && !sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    if (o.scale) document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.scale) + 'px'; });
    window.__calls = 0;
    if (o.mock === 'ok') window.__formaWeekMock = async (week, tweaks) => { window.__calls++; window.__sent = { week, tweaks };
      return { note: 'You moved on a few days last week and that is lovely. This week, try a short walk after dinner. Want me to give you a calmer day?', tweak: tweaks[0] ? tweaks[0].id : '' }; };
    if (o.mock === 'fail') window.__formaWeekMock = async () => { window.__calls++; throw new Error('boom'); }; }, { api: API, seed, scale: scale !== 1 ? scale : 0, mock });
  await ctx.route(API + '/**', async (route) => { const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify({ active: true, status: 'active' }) }); });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/boom/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1200); return { ctx, p };
}
const shot = (p, n) => OUT && p.screenshot({ path: `${OUT}/${n}.png` });
const base = richSeed(MON); base.settings.onboarded = true; base.settings.sundayPlanDismissed = '2026-12-06'; base.settings.planCardHidden = true;
base.history = base.history.map((h, i) => (i < 3 ? { ...h, date: ['2026-12-01', '2026-12-03', '2026-12-05'][i] } : h));
const member = structuredClone(base); member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };

const F = await phone(base); ok(/Last week, nicely done/.test(await F.p.locator('body').innerText()), 'free recap shows');
ok(await F.p.locator('#week-note').count() === 0 && await F.p.evaluate(() => window.__calls) === 0, 'free user: no week note and no server call');
await F.ctx.close();

const M = await phone(member); const p = M.p;
ok(await p.locator('#week-note').count() === 1, 'member sees the week note');
const txt = await p.locator('#week-note').innerText(); ok(/Your week, in words/.test(txt) && /short walk/.test(txt), 'note text shown');
const sent = await p.evaluate(() => window.__sent);
ok(sent.week.weekStart === '2026-11-30' && sent.week.workouts >= 1 && !('diary' in sent.week) && !JSON.stringify(sent).includes('Oatmeal'), 'only counts are sent, no food or notes: ' + JSON.stringify(sent.week).slice(0, 160));
ok(sent.tweaks.length >= 1 && sent.tweaks.every((t) => /^(rest|routine):/.test(t.id)) && sent.tweaks.some((t) => /^rest:2026-12-08$/.test(t.id)), 'tweaks come from her own free days: ' + JSON.stringify(sent.tweaks));
ok((await p.locator('#week-do').boundingBox()).height >= 48, 'one-tap button is big'); ok(/Make Tuesday a rest day\?/.test(await p.locator('#week-note').innerText()), 'says exactly what it will do');
ok(await p.evaluate(() => window.__calls) === 1, 'asked the server once');
await shot(p, 'week-note');
await p.locator('#week-do').click(); await p.waitForTimeout(300);
const sch = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).schedule.dates);
ok(sch['2026-12-08'] === 'rest', 'the tweak was applied to her plan: ' + JSON.stringify(sch)); ok(await p.locator('#week-do').count() === 0, 'button is gone after accepting');
await p.reload(); await p.waitForTimeout(1200); ok(await p.locator('#week-note').count() === 1 && await p.evaluate(() => window.__calls) === 0, 'after a reload the saved note shows with no new server call');
await M.ctx.close();

// she planned that day herself in the meantime: leave it alone
const L = await phone(member); await L.p.evaluate(() => { const s = JSON.parse(localStorage.getItem('unfold:v1')); s.schedule.dates['2026-12-08'] = 'r1'; localStorage.setItem('unfold:v1', JSON.stringify(s)); });
await L.p.reload(); await L.p.waitForTimeout(1200);
if (await L.p.locator('#week-do').count()) { await L.p.locator('#week-do').click(); await L.p.waitForTimeout(300); }
ok(await L.p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).schedule.dates['2026-12-08']) === 'r1', 'a day she planned herself is never overwritten'); await L.ctx.close();

// server problem: the free recap stays exactly as it is, no error shown
const X = await phone(member, { mock: 'fail' });
ok(/Last week, nicely done/.test(await X.p.locator('body').innerText()) && await X.p.locator('#week-note').count() === 0 && !/error|wrong/i.test(await X.p.locator('.card.tint').first().innerText()), 'a failing server leaves the normal recap, no error');
await X.ctx.close();
// old worker (404 from the route): same quiet behaviour
const O = await phone(member, { mock: '' }); ok(await O.p.locator('#week-note').count() === 0 && /Last week, nicely done/.test(await O.p.locator('body').innerText()), 'old worker: normal recap only'); await O.ctx.close();

for (const [dark, scale] of [[true, 1], [false, 1.6]]) {
  const Z = await phone(member, { dark, scale }); ok(await Z.p.locator('#week-note').count() === 1, `note shows (dark=${dark} scale=${scale})`);
  ok(await Z.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `no sideways scroll (dark=${dark} scale=${scale})`);
  await Z.p.locator('#week-note').scrollIntoViewIfNeeded(); await shot(Z.p, `week-${dark ? 'dark' : 'big'}`); await Z.ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'weeknoteui ok'); process.exit(bad ? 1 : 0);
