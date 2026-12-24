// Plan step 3 (appearance), thirty-ninth pass (2026-12-24). (1) Progress: the words under the three numbers at the top ("Workouts",
// "Weeks in a row", "Personal bests") never break inside a word; when three tiles do not fit, they go two and one, each row filled.
// (2) Finish screen: "You finished Full Body A" never leaves the last letter alone on a line. The words themselves stay the same.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5692, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.badgesSeen = ['x']; seed.routines[0].name = 'Full Body A';
seed.schedule.weekly = { 0: 'r1', 1: 'r1', 2: 'r1', 3: 'r1', 4: 'r1', 5: 'r1', 6: 'r1' };
// Every letter's line (text nodes only): which words are split over two lines, how many lines, how many letters on the last.
const lay = (el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const tops = []; const split = []; let word = '', wt = null, broke = false;
  const end = () => { if (word && broke) split.push(word); word = ''; wt = null; broke = false; };
  for (let n = w.nextNode(); n; n = w.nextNode()) for (let i = 0; i < n.data.length; i++) { if (!/\S/.test(n.data[i])) { end(); continue; } const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const q = r.getClientRects()[0]; if (!q) continue; const t = Math.round(q.top); tops.push(t); word += n.data[i]; if (wt !== null && Math.abs(t - wt) > 4) broke = true; wt = t; }
  end(); const last = tops[tops.length - 1]; const br = el.getBoundingClientRect();
  return { txt: el.textContent.replace(/\s+/g, ' ').trim(), split, lines: new Set(tops.map((t) => Math.round(t / 4))).size, onLast: tops.filter((t) => Math.abs(t - last) <= 4).length, left: br.left, right: br.right, top: Math.round(br.top) }; };
let twoRows = 0, oneRow = 0, nameWrapped = 0;
for (const [width, zoom] of [[320, 1], [320, 1.15], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [375, 1.3], [390, 1.3], [390, 1.6], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const ctx = await b.newContext({ viewport: { width, height: 900 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.zoom) + 'px'; }); }, { seed, zoom });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000);
  // (1) Progress tiles
  await p.locator('.tabbar button', { hasText: 'Progress' }).click(); await p.waitForTimeout(700);
  const row = p.locator('.grid3.f3').first();
  const labels = await row.locator('.l').evaluateAll((els, f) => els.map(new Function('return ' + f)()), lay.toString());
  ok(labels.map((l) => l.txt).join('|') === 'Workouts|Weeks in a row|Personal bests', `${tag}: the three tiles read the same (${labels.map((l) => l.txt).join('|')})`);
  for (const l of labels) ok(l.split.length === 0, `${tag}: "${l.txt}" has no word broken over two lines (${l.split.join(', ')})`);
  const tiles = await row.locator(':scope > *').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: Math.round(r.top) }; }));
  const box = await row.evaluate((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right }; });
  const rows = [...new Set(tiles.map((t) => t.t))]; if (rows.length === 1) oneRow++; else twoRows++;
  for (const t of rows) { const r = tiles.filter((x) => x.t === t); ok(Math.abs(Math.min(...r.map((x) => x.l)) - box.l) <= 1 && Math.abs(Math.max(...r.map((x) => x.r)) - box.r) <= 1, `${tag}: each row of tiles is filled edge to edge`); }
  ok(rows.length <= 2, `${tag}: the tiles take at most two rows (${rows.length})`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: Progress has no sideways scroll`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/tiles-${tag.replace(/\W+/g, '-')}.png` });
  // (2) Finish screen
  await p.locator('.tabbar button', { hasText: 'Workouts' }).click(); await p.waitForTimeout(400);
  await p.locator('.seg button', { hasText: 'Plan' }).click(); await p.waitForTimeout(500);
  await p.locator('button.btn', { hasText: 'Start Full' }).first().click(); await p.waitForTimeout(900);
  const skip = p.locator('button', { hasText: /Skip/ }).first(); if (await skip.count()) { await skip.click(); await p.waitForTimeout(700); }
  await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(300);
  { const k = p.getByRole('button', { name: 'Skip rest' }); if (await k.count()) await k.click(); await p.waitForTimeout(300); }
  await p.getByRole('button', { name: 'Finish' }).click(); await p.waitForTimeout(400); await p.getByRole('button', { name: 'Save & finish' }).click(); await p.waitForTimeout(900);
  const sub = p.locator('.player p.sub').first(); ok(await sub.count() === 1, `${tag}: the finish screen is open`);
  if (await sub.count()) { const t = await sub.evaluate(lay); const n = await sub.locator('b').evaluate(lay); if (n.lines > 1 || t.lines > 1) nameWrapped++;
    ok(t.txt === 'You finished Full Body A', `${tag}: reads "You finished Full Body A" (${JSON.stringify(t.txt)})`);
    ok(t.onLast >= 2, `${tag}: no single letter alone on the last line of "You finished ..." (${t.lines} lines, ${t.onLast} on the last)`);
    ok(t.left >= 0 && t.right <= width + 1 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: the finish line fits, no sideways scroll`);
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).active?.name === 'Full Body A'), `${tag}: the stored workout keeps its plain name`);
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/finish-${tag.replace(/\W+/g, '-')}.png` }); }
  await ctx.close();
}
ok(twoRows >= 1 && oneRow >= 1, `the tiles sit in one row at some sizes and two at others, so the check means something (${oneRow} / ${twoRows})`);
ok(nameWrapped >= 1, `the finish line takes two lines at some size (${nameWrapped})`);
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? `polishtiles: ${bad} FAILED` : 'polishtiles: all passed'); process.exit(bad ? 1 : 0);
