// Lane A fix 2026-12-23 (QA row from Lane B): Premium card buttons stay on one line or stack. (copied setup from adaptui)
// members get a small weekly adjustment with a reason and Undo; free users and busy workouts get nothing.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
const PORT = 5694, ORIGIN = `http://127.0.0.1:${PORT}`;
const WED = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
async function phone(seed, { dark = false, scale = 0, width = 390 } = {}) {
  const ctx = await b.newContext({ viewport: { width, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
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


const lines = (p, sel) => p.locator(sel).evaluate((bt) => { const tops = new Set(); const w = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const r = document.createRange(); r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 0) tops.add(Math.round(q.top / 4)); } return tops.size; });
for (const [width, scale] of [[320, 1], [320, 1.3], [360, 1.3], [430, 1.6]]) {
  const M = await phone(member, { width, scale }); const p = M.p; await p.locator('#adapt-ok').scrollIntoViewIfNeeded();
  ok(await lines(p, '#adapt-ok') === 1, `${width}px ${scale}: "Sounds good" on one line`);
  ok(await lines(p, '#adapt-undo') === 1, `${width}px ${scale}: Undo on one line`);
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), `${width}px ${scale}: no sideways scroll`);
  await M.ctx.close();
}
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
