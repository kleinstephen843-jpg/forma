// Plan step 3 (appearance), thirty-sixth pass (2026-12-23). Home, the green 4-week plan card on a day with no workout planned:
// "Start it today instead" takes two lines on a 320 px phone at large text. The little play picture then sits right before
// the first word, not alone at the left edge. On a planned day the button says "Start workout" and stays on one line.
// Pass 56 (2026-12-30): since the owner's bigger text (v418) these words no longer fit one line on the narrowest phones; they wrap in whole words, centered, which is fine.
import { chromium, serve, emptySeed, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { buildProgram } from '../js/programs.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5689, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const words = `(bt) => { const tops = new Set(); let l = 1e9, r = 0, fl = 1e9, ft = 1e9, fb = 0;
  const w = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 0) { tops.add(Math.round(q.top / 4)); l = Math.min(l, q.left); r = Math.max(r, q.right);
    if (q.top < ft - 4) { ft = q.top; fb = q.bottom; fl = q.left; } else if (Math.abs(q.top - ft) <= 4) fl = Math.min(fl, q.left); } }
  const br = bt.getBoundingClientRect(), sv = bt.querySelector('svg'), sr = sv && sv.getBoundingClientRect();
  return { t: bt.innerText.trim(), lines: tops.size, air: Math.round(Math.min(l - br.left, br.right - r)), w: Math.round(br.width), h: Math.round(br.height),
    icon: sr ? { gap: Math.round(fl - sr.right), inLine: sr.top >= ft - 6 && sr.bottom <= fb + 6, left: Math.round(sr.left - br.left) } : null }; }`;
const plan = emptySeed(NOW); plan.profile.createdAt = NOW.getTime(); plan.plan = { ...buildProgram(plan.profile), startedAt: NOW.getTime() - 1000 };
// The same person with a workout of her own planned for every day: the card then says "Start workout".
const r1 = richSeed(NOW).routines[0]; const busy = structuredClone(plan); busy.routines = [r1]; busy.schedule = { weekly: { 0: r1.id, 1: r1.id, 2: r1.id, 3: r1.id, 4: r1.id, 5: r1.id, 6: r1.id }, dates: {} };
async function phone(seed, width, zoom) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.zoom) + 'px'; }); }, { seed, zoom });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000); return p;
}
let wrapped = 0;
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  for (const [name, seed] of [['Start it today instead', plan], ['Start workout', busy]]) {
    const tag = `${width}px ${Math.round(zoom * 100)}%, "${name}"`;
    const p = await phone(seed, width, zoom); const bt = p.locator('.hero-card').first().locator('button.btn', { hasText: name });
    ok(await bt.count() === 1, `${tag}: the green card has the button`); if (await bt.count() !== 1) { await p.context().close(); continue; }
    await bt.scrollIntoViewIfNeeded(); const m = await bt.evaluate((el, w) => eval(w)(el), words); if (m.lines > 1) wrapped++;
    const say = `${m.lines} line(s), picture ${m.icon && m.icon.gap} px before the first word, ${m.w}x${m.h}, air ${m.air}`;
    ok(m.icon && m.icon.gap >= 2 && m.icon.gap <= 14, `${tag}: the picture sits right before the first word (${say})`);
    ok(m.icon && m.icon.inLine, `${tag}: the picture is level with the first line of words (${say})`);
    ok(m.h >= 48 && m.air >= 8 && m.icon && m.icon.left >= 8, `${tag}: 48 px tall or more, air at both sides (${say})`);
    ok(m.lines <= 2, `${tag}: two lines at most (${say})`); if ((zoom === 1 && width >= 375) || (name === 'Start workout' && !(width === 320 && zoom === 1.6))) ok(m.lines === 1, `${tag}: on one line (${say})`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: no sideways scroll`);
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/instead-${width}-${zoom}-${name.length}.png` });
    if (width === 320 && zoom === 1.6) { await bt.click(); await p.waitForTimeout(900);
      ok(await p.evaluate(() => !document.querySelector('.tabbar')?.offsetParent || /Warm/.test(document.body.innerText)), `${tag}: tapping it still starts the workout`); }
    await p.context().close();
  }
}
ok(wrapped >= 2, `"Start it today instead" takes two lines at some sizes, so the check means something (${wrapped})`);
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? `polishinstead: ${bad} FAILED` : 'polishinstead: all passed'); process.exit(bad ? 1 : 0);
