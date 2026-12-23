// Plan step 3 (appearance), thirty-fifth pass (2026-12-23). Workouts, Plan tab: the "Start <workout name>" button under today.
// A workout can have a long name (her own, or a program's), so the button often takes two to four lines.
// The little play picture then sits right before the first word, not far away at the left edge.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5688, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const words = `(bt) => { const tops = new Set(); let l = 1e9, r = 0, fl = 1e9, ft = 1e9, fb = 0;
  const w = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 0) { tops.add(Math.round(q.top / 4)); l = Math.min(l, q.left); r = Math.max(r, q.right);
    if (q.top < ft - 4) { ft = q.top; fb = q.bottom; fl = q.left; } else if (Math.abs(q.top - ft) <= 4) fl = Math.min(fl, q.left); } }
  const br = bt.getBoundingClientRect(), sv = bt.querySelector('svg'), sr = sv && sv.getBoundingClientRect();
  return { t: bt.innerText.trim(), lines: tops.size, air: Math.round(Math.min(l - br.left, br.right - r)), w: Math.round(br.width), h: Math.round(br.height),
    icon: sr ? { gap: Math.round(fl - sr.right), inLine: sr.top >= ft - 6 && sr.bottom <= fb + 6, left: Math.round(sr.left - br.left) } : null }; }`;
async function phone(seed, width, zoom) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.zoom) + 'px'; }); }, { seed, zoom });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000); return p;
}
const LONG = 'Gentle full body strength and balance';
// A workout is planned for every day, so today always offers "Start ...".
const mk = (name) => { const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.routines[0].name = name;
  s.schedule.weekly = { 0: 'r1', 1: 'r1', 2: 'r1', 3: 'r1', 4: 'r1', 5: 'r1', 6: 'r1' }; return s; };
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  for (const name of [LONG, 'Easy strength']) {
    const tag = `${width}px ${Math.round(zoom * 100)}%, "${name}"`;
    const p = await phone(mk(name), width, zoom); await p.click('.tabbar >> text=Workouts'); await p.waitForTimeout(400);
    await p.locator('.seg button', { hasText: 'Plan' }).click(); await p.waitForTimeout(500);
    const bt = p.locator('button.btn', { hasText: 'Start ' + name }); ok(await bt.count() === 1, `${tag}: the Plan tab offers "Start ${name}" (${await bt.count()})`);
    if (await bt.count() !== 1) { await p.context().close(); continue; }
    await bt.scrollIntoViewIfNeeded(); const m = await bt.evaluate((el, w) => eval(w)(el), words);
    const say = `${m.lines} line(s), picture ${m.icon && m.icon.gap} px before the first word, ${m.w}x${m.h}, air ${m.air}`;
    ok(m.icon && m.icon.gap >= 2 && m.icon.gap <= 14, `${tag}: the picture sits right before the first word (${say})`);
    ok(m.icon && m.icon.inLine, `${tag}: the picture is level with the first line of words (${say})`);
    ok(m.h >= 48 && m.air >= 8 && m.icon && m.icon.left >= 8, `${tag}: 48 px tall or more, air at both sides (${say})`);
    if (name !== LONG && zoom === 1) ok(m.lines === 1, `${tag}: a short name is on one line (${say})`);
    if (name === LONG) ok(m.lines >= 2, `${tag}: the long name takes more than one line here, so the check means something (${say})`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: no sideways scroll`);
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/start-${width}-${zoom}-${name.length}.png` });
    if (width === 320 && zoom === 1.6) { await bt.click(); await p.waitForTimeout(900);
      ok(await p.evaluate((n) => document.body.innerText.includes('Warm') || document.body.innerText.includes(n) && !document.querySelector('.tabbar')?.offsetParent, name), `${tag}: tapping it still starts the workout`); }
    await p.context().close();
  }
}
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? `polishstart: ${bad} FAILED` : 'polishstart: all passed'); process.exit(bad ? 1 : 0);
