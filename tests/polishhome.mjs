// Plan step 3 (appearance), twelfth pass (2026-12-15).
// (1) Home: the green card at the top (4-week plan workout, Welcome back) keeps the usual 12 px gap to the card under it.
// 2026-12-30: an (empty unless Prep) day type line now sits between the two, so the gap is measured to the nutrition card itself.
// (2) A button whose words wrap onto two or three lines keeps a little room above and below them.
import { chromium, serve, openApp, emptySeed, richSeed, NOW } from './lib/seed.mjs';
import { buildProgram } from '../js/programs.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5665; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const plan = emptySeed(NOW); plan.profile.createdAt = NOW.getTime(); plan.plan = { ...buildProgram(plan.profile), startedAt: NOW.getTime() - 1000 };
const cases = [['4-week plan', plan, NOW, /Week 1/], ['Welcome back', richSeed(NOW), new Date(2026, 11, 13, 10), /Welcome back!/]];
for (const [name, seed, now, title] of cases) for (const [width, zoom] of [[320, 1], [320, 1.6], [390, 1], [430, 1.6]]) {
  const tag = `${name}, ${width}px ${Math.round(zoom * 100)}%`;
  const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1, now });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.waitForTimeout(300);
  const g = await p.evaluate(() => { const h = document.querySelector('.hero-card'); const n = h && document.querySelector('#home-nutrition'); if (!n) return null; const a = h.getBoundingClientRect(), c = n.getBoundingClientRect();
    return { t: h.querySelector('h2').textContent, next: n.id, gap: Math.round(c.top - a.bottom), in: a.left >= 0 && a.right <= innerWidth }; });
  ok(g && title.test(g.t) && g.in, `${tag}: the green card is on Home (${g && g.t})`);
  ok(g && g.next === 'home-nutrition' && g.gap >= 12 && g.gap <= 16, `${tag}: 12 px between the green card and Today's nutrition (${g && g.gap})`);
  const btns = await p.evaluate(() => [...document.querySelectorAll('.screen .btn')].map((el) => { const bb = el.getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(el); const q = [...r.getClientRects()].filter((x) => x.width > 1 && x.height < bb.height + 40);
    if (!q.length || !bb.width) return null; const tops = new Set(q.map((x) => Math.round(x.top / 6)));
    return { t: el.textContent.trim().slice(0, 30), h: Math.round(bb.height), lines: tops.size, top: Math.round(Math.min(...q.map((x) => x.top)) - bb.top), bottom: Math.round(bb.bottom - Math.max(...q.map((x) => x.bottom))) }; }).filter(Boolean));
  ok(btns.length >= 4, `${tag}: Home has its buttons (${btns.length})`);
  for (const x of btns) ok(x.h >= 48 && x.top >= 3 && x.bottom >= 3, `${tag}: "${x.t}" is 48 px or taller with room above and below its words (${x.h} tall, ${x.top} and ${x.bottom} px)`);
  if (zoom !== 1 && width === 320) ok(btns.some((x) => x.h > 60), `${tag}: at least one button wraps here, so the check means something`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/home-${name.replace(/\W/g, '')}-${width}-${zoom}.png`, fullPage: true });
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishhome OK'); process.exit(bad ? 1 : 0);
