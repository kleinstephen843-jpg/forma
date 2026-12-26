// Plan step 3 (appearance), thirty-eighth pass (2026-12-24). A workout called "Full Body A" (the name every plan and every
// "Suggest one" workout gets) never leaves its last letter alone on a line: Home's "Scheduled for today" card, the Plan tab's
// Start button and the small name at the top of the workout player. The words themselves stay the same.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5691, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.badgesSeen = ['x']; seed.routines[0].name = 'Full Body A';
seed.schedule.weekly = { 0: 'r1', 1: 'r1', 2: 'r1', 3: 'r1', 4: 'r1', 5: 'r1', 6: 'r1' };
// Where each letter sits: how many lines, and how many letters share the last line.
const lay = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const tops = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) for (let i = 0; i < n.data.length; i++) { if (!/\S/.test(n.data[i])) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects()[0]; if (q) tops.push(Math.round(q.top)); }
  const last = tops[tops.length - 1]; const br = el.getBoundingClientRect();
  return { txt: el.textContent.replace(/\s+/g, ' ').trim(), lines: new Set(tops.map((t) => Math.round(t / 4))).size, onLast: tops.filter((t) => Math.abs(t - last) <= 4).length, fits: el.scrollWidth <= el.clientWidth + 1 && br.left >= 0 && br.right <= innerWidth + 1 }; };
const wrapped = { home: 0, plan: 0, player: 0 };
async function check(p, tag, key, loc, want) {
  ok(await loc.count() >= 1, `${tag} ${key}: the name is on the screen`); if (!(await loc.count())) return;
  const t = await loc.first().evaluate(lay); if (t.lines > 1) wrapped[key]++;
  ok(t.txt === want, `${tag} ${key}: reads "${want}" (${JSON.stringify(t.txt)})`);
  ok(t.onLast >= 2, `${tag} ${key}: no single letter alone on the last line (${t.lines} lines, ${t.onLast} letters on the last)`);
  ok(t.fits && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag} ${key}: fits, no sideways scroll`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/lone-${key}-${tag.replace(/\W+/g, '-')}.png` });
}
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [360, 1.6], [375, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const ctx = await b.newContext({ viewport: { width, height: 900 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.zoom) + 'px'; }); }, { seed, zoom });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000);
  await check(p, tag, 'home', p.locator('.hero-card h2'), 'Full Body A');
  await p.locator('.tabbar button', { hasText: 'Workouts' }).click(); await p.waitForTimeout(400);
  await p.locator('.seg button', { hasText: 'Plan' }).click(); await p.waitForTimeout(500);
  await check(p, tag, 'plan', p.locator('button.btn', { hasText: 'Start Full' }), 'Start Full Body A');
  await p.locator('button.btn', { hasText: 'Start Full' }).first().click(); await p.waitForTimeout(900);
  const skip = p.locator('button', { hasText: /Skip/ }).first(); if (await skip.count()) { await skip.click(); await p.waitForTimeout(700); }
  await check(p, tag, 'player', p.locator('.center > .tiny').first(), 'Full Body A');
  ok(await p.locator('button', { hasText: 'Finish' }).count() >= 1, `${tag}: the player is open with its Finish button`);
  await ctx.close();
}
// Since 2026-12-26 the player's small name shrinks on narrow phones, so "Full Body A" fits one line there; a wrapped player name is checked in tests/polishbar.mjs.
for (const k of ['home', 'plan']) ok(wrapped[k] >= 1, `${k}: the name takes two lines at some size, so the check means something (${wrapped[k]})`);
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? `polishlone: ${bad} FAILED` : 'polishlone: all passed'); process.exit(bad ? 1 : 0);
