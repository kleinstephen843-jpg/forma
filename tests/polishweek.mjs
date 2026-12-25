// Plan step 3 (appearance), fortieth pass (2026-12-25). Home: "4-week" stays in one piece. The card title "Get your 4-week plan"
// broke as "Get your 4-" / "week plan" on a 320 px phone at 160% text; the button "Make my next 4-week plan" (shown after a plan is
// finished) and the title "You finished your 4-week plan!" above it broke the same way. The words stay the same; only where the line may break changes.
import { chromium, serve, richSeed, IOS_UA, NOW, ds } from './lib/seed.mjs';
import { buildProgram } from '../js/programs.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5693, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const fresh = richSeed(NOW); fresh.settings.badgesSeen = ['x'];
const done = richSeed(NOW); done.settings.badgesSeen = ['x'];
done.plan = buildProgram({ experience: 'beginner', equipment: ['none'], trouble: [], focus: 'stronger', minutes: 20, workoutDays: [1, 3, 5] });
const start = NOW.getTime() - 29 * 86400000; done.plan.startedAt = start;
done.history = done.plan.weeks.flatMap((w) => w.workouts).map((wk, i) => ({ id: 'p' + i, routineId: 'x', name: wk.name, date: ds(28 - (i * 2)), startedAt: start + i * 86400000 * 2 + 1000, endedAt: start + i * 86400000 * 2 + 1500000, durationSec: 1500, totalSets: 6, volume: 30, planIdx: i, exercises: [] }));
// Lines of an element's own letters (text nodes only), and the lines the piece "4-week" sits on.
const lay = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const tops = []; let all = '';
  for (let n = w.nextNode(); n; n = w.nextNode()) for (let i = 0; i < n.data.length; i++) { all += n.data[i]; if (!/\S/.test(n.data[i])) { tops.push(null); continue; } const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects()[0]; tops.push(q ? Math.round(q.top / 4) : null); }
  const at = all.indexOf('4-week'); const piece = at < 0 ? [] : tops.slice(at, at + 6).filter((t) => t !== null); const br = el.getBoundingClientRect();
  return { txt: all.replace(/\s+/g, ' ').trim(), lines: new Set(tops.filter((t) => t !== null)).size, pieceLines: new Set(piece).size, found: at >= 0, left: br.left, right: br.right, h: br.height }; };
let titleWrapped = 0, btnWrapped = 0;
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.45], [320, 1.6], [360, 1.6], [375, 1], [375, 1.6], [390, 1.3], [390, 1.6], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const open = async (seed) => { const ctx = await b.newContext({ viewport: { width, height: 900 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
    await ctx.clock.setFixedTime(NOW);
    await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
      document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.zoom) + 'px'; }); }, { seed, zoom });
    const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000); return [ctx, p]; };
  // (1) The card "Get your 4-week plan"
  { const [ctx, p] = await open(fresh); const h = p.locator('h3', { hasText: 'Get your' }); ok(await h.count() === 1, `${tag}: the plan card is on Home`);
    if (await h.count()) { const t = await h.evaluate(lay); if (t.lines > 1) titleWrapped++;
      ok(t.txt === 'Get your 4-week plan', `${tag}: the title reads "Get your 4-week plan" (${JSON.stringify(t.txt)})`);
      ok(t.found && t.pieceLines === 1, `${tag}: "4-week" in the title sits on one line (${t.pieceLines})`);
      ok(t.left >= 0 && t.right <= width + 1, `${tag}: the title is inside the screen`);
      if (process.env.SHOTS) await h.locator('xpath=ancestor::div[contains(@class,"card")][1]').screenshot({ path: `${process.env.SHOTS}/week-card-${tag.replace(/\W+/g, '-')}.png` }); }
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: Home has no sideways scroll`);
    await ctx.close(); }
  // (2) The button "Make my next 4-week plan"
  { const [ctx, p] = await open(done); const btn = p.locator('#next-plan'); ok(await btn.count() === 1, `${tag}: the finished-plan card is on Home`);
    if (await btn.count()) { const t = await btn.evaluate(lay); if (t.lines > 1) btnWrapped++;
      ok(t.txt === 'Make my next 4-week plan', `${tag}: the button reads "Make my next 4-week plan" (${JSON.stringify(t.txt)})`);
      ok(t.found && t.pieceLines === 1, `${tag}: "4-week" on the button sits on one line (${t.pieceLines})`);
      ok(t.h >= 48 && t.left >= 0 && t.right <= width + 1, `${tag}: the button is 48 px tall or more and inside the screen`);
      if (process.env.SHOTS) await btn.locator('xpath=ancestor::div[contains(@class,"card")][1]').screenshot({ path: `${process.env.SHOTS}/week-btn-${tag.replace(/\W+/g, '-')}.png` });
      const kids = await btn.evaluate((e) => [getComputedStyle(e).display, getComputedStyle(e).textAlign].join(' ')); ok(kids === 'block center', `${tag}: the button's words flow as one centered sentence, not in separate pieces (${kids})`);
      const h3 = p.locator('h3', { hasText: 'You finished' }); const f3 = await h3.evaluate(lay);
      ok(f3.txt === 'You finished your 4-week plan!' && f3.found && f3.pieceLines === 1, `${tag}: "You finished your 4-week plan!" keeps "4-week" on one line (${JSON.stringify(f3.txt)}, ${f3.pieceLines})`);
      await btn.tap(); await p.waitForTimeout(600); const h2 = p.locator('.sheet-head h2').last();
      ok(await h2.count() === 1 && (await h2.evaluate(lay)).pieceLines === 1, `${tag}: the sheet it opens keeps "4-week" on one line in its title`); }
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: Home (finished plan) has no sideways scroll`);
    await ctx.close(); }
}
ok(titleWrapped >= 1, `the title takes two lines at some size, so the check means something (${titleWrapped})`);
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? `polishweek: ${bad} FAILED` : `polishweek: all passed (title on two lines at ${titleWrapped} sizes, button at ${btnWrapped})`); process.exit(bad ? 1 : 0);
