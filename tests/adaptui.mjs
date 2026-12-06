// Phase 24 W6 in the app: members get a small weekly adjustment with a reason and Undo; free users and busy workouts get nothing.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
const PORT = 5476, ORIGIN = `http://127.0.0.1:${PORT}`;
const WED = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
async function phone(seed, { dark = false, scale = 0 } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.clock.setFixedTime(WED);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    if (o.scale) document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.scale) + 'px'; }); }, { seed, scale });
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":true,"status":"active"}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1200); return { ctx, p };
}
const day = (n) => { const d = new Date(WED.getTime() - n * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const base = richSeed(WED); base.settings.onboarded = true; base.settings.planCardHidden = true; base.settings.sundayPlanDismissed = '2026-12-06'; base.settings.recapSeen = '2026-11-30';
base.history = [2, 4, 6].map((n, i) => ({ id: 'e' + i, routineId: 'r1', name: 'Easy strength', date: day(n), startedAt: WED.getTime() - n * 86400000, effort: 'easy', exercises: [{ exId: 'glute-bridge', sets: [{ done: true }, { done: true }] }] }));
const member = structuredClone(base); member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };
const reload = async (p) => { await p.reload(); await p.waitForTimeout(1200); };
const routine = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).routines[0].exercises[0].sets);

const F = await phone(base); ok(await F.p.locator('#adapt-note').count() === 0 && await routine(F.p) === 2, 'free user: no card, plan untouched'); await F.ctx.close();

const M = await phone(member); const p = M.p;
ok(await p.locator('#adapt-note').count() === 1, 'member sees the card');
const t = await p.locator('#adapt-note').innerText(); ok(/felt easy three times/.test(t) && /Undo/.test(t), 'says what and why: ' + t.replace(/\n/g, ' '));
ok(await routine(p) === 3, 'a set was added (2 -> 3)');
ok((await p.locator('#adapt-ok').boundingBox()).height >= 48 && (await p.locator('#adapt-undo').boundingBox()).height >= 48, 'buttons are big');
if (OUT) await p.screenshot({ path: OUT + '/adapt.png' });
await reload(p); ok(await p.locator('#adapt-note').count() === 1 && await routine(p) === 3, 'reload keeps the card and does not add a second set');
await p.locator('#adapt-undo').click(); await p.waitForTimeout(300);
ok(await routine(p) === 2 && await p.locator('#adapt-note').count() === 0, 'Undo restores the plan and hides the card');
await reload(p); ok(await routine(p) === 2 && await p.locator('#adapt-note').count() === 0, 'not changed again the same week');
await M.ctx.close();

const K = await phone(member); await K.p.locator('#adapt-ok').click(); await K.p.waitForTimeout(300);
ok(await K.p.locator('#adapt-note').count() === 0 && await routine(K.p) === 3, '"Sounds good" hides the card and keeps the change'); await K.ctx.close();

const busy = structuredClone(member); busy.active = { id: 'x', routineId: 'r1', name: 'Easy strength', startedAt: WED.getTime(), exercises: [], idx: 0 };
const B = await phone(busy); ok(await routine(B.p) === 2, 'never changes the plan during a workout'); await B.ctx.close();

const D = await phone(member, { dark: true, scale: 1.6 }); ok(await D.p.locator('#adapt-note').count() === 1, 'shows at 160% text, dark');
ok(await D.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll at 160%'); if (OUT) await D.p.screenshot({ path: OUT + '/adapt-dark160.png' }); await D.ctx.close();

await b.close(); srv.kill();
ok(!errs.length, 'console errors: ' + errs.slice(0, 3).join(' | '));
console.log(bad ? bad + ' FAILED' : 'adaptui ok'); process.exit(bad ? 1 : 0);
