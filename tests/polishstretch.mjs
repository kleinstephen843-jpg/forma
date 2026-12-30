// Plan step 3 (appearance), thirty-seventh pass (2026-12-24). Home on a rest day: "Try a 5-minute stretch" takes two lines on a
// narrow phone at large text. The little play picture then sits right before the first word, not far off at the left or between
// the lines. And on the green 4-week plan card the workout's letter ("Full Body A") never sits alone on a line of its own.
// Pass 56 (2026-12-30): since the owner's bigger text (v418) these words no longer fit one line on the narrowest phones; they wrap in whole words, centered, which is fine.
import { chromium, serve, emptySeed, IOS_UA, NOW } from './lib/seed.mjs';
import { buildProgram } from '../js/programs.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5690, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const words = `(bt) => { const tops = new Set(); let l = 1e9, r = 0, fl = 1e9, ft = 1e9, fb = 0;
  const w = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 0) { tops.add(Math.round(q.top / 4)); l = Math.min(l, q.left); r = Math.max(r, q.right);
    if (q.top < ft - 4) { ft = q.top; fb = q.bottom; fl = q.left; } else if (Math.abs(q.top - ft) <= 4) fl = Math.min(fl, q.left); } }
  const br = bt.getBoundingClientRect(), sv = bt.querySelector('svg'), sr = sv && sv.getBoundingClientRect();
  return { t: bt.innerText.trim(), lines: tops.size, air: Math.round(Math.min(l - br.left, br.right - r)), w: Math.round(br.width), h: Math.round(br.height),
    icon: sr ? { gap: Math.round(fl - sr.right), inLine: sr.top >= ft - 6 && sr.bottom <= fb + 6, left: Math.round(sr.left - br.left) } : null }; }`;
const rest = emptySeed(NOW);
const plan = emptySeed(NOW); plan.profile.createdAt = NOW.getTime(); plan.plan = { ...buildProgram(plan.profile), startedAt: NOW.getTime() - 1000 };
async function phone(seed, width, zoom) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.zoom) + 'px'; }); }, { seed, zoom });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000); return p;
}
let wrapped = 0, titleWrapped = 0;
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  let p = await phone(rest, width, zoom); const bt = p.locator('#rest-stretch');
  ok(await bt.count() === 1, `${tag}: the rest day card has the stretch button`);
  if (await bt.count() === 1) {
    await bt.scrollIntoViewIfNeeded(); const m = await bt.evaluate((el, w) => eval(w)(el), words); if (m.lines > 1) wrapped++;
    const say = `${m.lines} line(s), picture ${m.icon && m.icon.gap} px before the first word, ${m.w}x${m.h}, air ${m.air}`;
    ok(m.icon && m.icon.gap >= 2 && m.icon.gap <= 14, `${tag}: the picture sits right before the first word (${say})`);
    ok(m.icon && m.icon.inLine, `${tag}: the picture is level with the first line of words (${say})`);
    ok(m.h >= 48 && m.air >= 8 && m.icon && m.icon.left >= 8, `${tag}: 48 px tall or more, air at both sides (${say})`);
    ok(m.lines <= (width === 320 && zoom === 1.6 ? 3 : 2), `${tag}: two lines at most, three on the smallest phone at the largest text (${say})`); if (zoom === 1 && width >= 375) ok(m.lines === 1, `${tag}: on one line at normal text (${say})`);
    ok(await bt.evaluate((el) => { const s = el.querySelector('span span'); const r = document.createRange(); r.selectNodeContents(s); return r.getClientRects().length === 1; }), `${tag}: "5-minute" stays whole`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: no sideways scroll`);
    if (process.env.SHOTS) await bt.screenshot({ path: `${process.env.SHOTS}/stretch-${width}-${zoom}.png` });
    if (width === 320 && zoom === 1.6) { await bt.click(); await p.waitForTimeout(900);
      ok(await p.evaluate(() => !document.querySelector('.tabbar')?.offsetParent && /stretch/i.test(document.body.innerText)), `${tag}: tapping it still starts the stretch`); }
  }
  await p.context().close();
  // The green plan card: the last letter of "Week 1 · Full Body A" keeps the word before it on its line.
  p = await phone(plan, width, zoom); const h = p.locator('.hero-card').first().locator('h2');
  ok(await h.count() === 1, `${tag}: the green card has its title`);
  if (await h.count() === 1) {
    const t = await h.evaluate((el) => { const txt = el.textContent; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const spots = []; let lines = new Set();
      for (let n = w.nextNode(); n; n = w.nextNode()) for (let i = 0; i < n.data.length; i++) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects()[0]; spots.push({ c: n.data[i], top: q ? Math.round(q.top) : null }); if (q && /\S/.test(n.data[i])) lines.add(Math.round(q.top / 4)); }
      const solid = spots.filter((x) => /\S/.test(x.c) && x.top != null); const last = solid[solid.length - 1]; const onLast = solid.filter((x) => Math.abs(x.top - last.top) <= 4).length;
      return { txt, lines: lines.size, onLast, fits: el.scrollWidth <= el.clientWidth + 1 }; });
    if (t.lines > 1) titleWrapped++;
    ok(/^Week 1 · Full Body.A$/.test(t.txt), `${tag}: the title reads "Week 1 · Full Body A" (${JSON.stringify(t.txt)})`);
    ok(t.onLast >= 2, `${tag}: no single letter alone on the title's last line (${t.lines} lines, ${t.onLast} letters on the last)`);
    ok(t.fits && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: the title fits, no sideways scroll`);
    if (process.env.SHOTS) await p.locator('.hero-card').first().screenshot({ path: `${process.env.SHOTS}/title-${width}-${zoom}.png` });
  }
  await p.context().close();
}
ok(wrapped >= 2, `"Try a 5-minute stretch" takes two lines at some sizes, so the check means something (${wrapped})`);
ok(titleWrapped >= 2, `the green card's title wraps at some sizes, so the check means something (${titleWrapped})`);
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? `polishstretch: ${bad} FAILED` : 'polishstretch: all passed'); process.exit(bad ? 1 : 0);
