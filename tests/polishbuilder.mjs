// Plan step 3 (appearance), twenty-fifth pass (2026-12-20). Building a workout: the dark "New workout" bar over the body map and the big "ADD TO WORKOUT" button.
// (1) The bar never splits a word ("worko / ut", "exercise / s"); when its words and Review do not fit side by side, Review goes under them, at the right.
// (2) When "ADD TO WORKOUT" (or "Added — add again?") takes two lines, its plus (or tick) stays right before the first word instead of at the far left.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5678; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.15], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const s = richSeed(NOW); s.settings.badgesSeen = ['x'];
  const p = await openApp(b, PORT, s, { errs, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: 'Workouts' }).first().click(); await p.waitForTimeout(400);
  await p.locator('button', { hasText: 'New workout' }).first().click(); await p.waitForTimeout(500);
  const bar = () => p.evaluate(() => { const W = document.documentElement.clientWidth, el = document.querySelector('.workout-bar'), box = el.getBoundingClientRect(), words = [];
    const tw = document.createTreeWalker(el.querySelector('.grow'), NodeFilter.SHOW_TEXT);
    for (let tn; (tn = tw.nextNode());) for (const m of tn.textContent.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(tn, m.index); r.setEnd(tn, m.index + m[0].length); const q = [...r.getClientRects()];
      words.push({ w: m[0], lines: new Set(q.map((x) => Math.round(x.top))).size, in: q.every((x) => x.left >= box.left && x.right <= box.right + 0.5) }); }
    const c = el.querySelector('.count').getBoundingClientRect(), g = el.querySelector('.grow').getBoundingClientRect(), r = el.querySelector('.btn').getBoundingClientRect();
    return { words, cw: c.width, ch: c.height, beside: r.top < g.bottom && r.bottom > g.top && r.left >= g.right - 0.5, under: r.top >= g.bottom - 0.5, rin: r.left >= box.left && r.right <= box.right && r.bottom <= box.bottom, rh: r.height, rright: box.right - r.right, gap: r.left - g.right,
      in: box.left >= 0 && box.right <= W, side: document.documentElement.scrollWidth > W + 1, text: el.querySelector('.grow').textContent }; });
  const check = async (what, n) => { const x = await bar();
    ok(x.text.includes('New workout') && x.words.length >= 6, `${tag}: the bar ${what} shows its words (${x.text})`);
    for (const w of x.words) ok(w.lines === 1 && w.in, `${tag}: in the bar ${what} the word "${w.w}" is in one piece, inside the bar`);
    ok(Math.abs(x.cw - 30) < 0.6 && Math.abs(x.ch - 30) < 0.6, `${tag}: the bar's count square keeps its shape ${what} (${x.cw} x ${x.ch})`);
    ok(x.rin && x.rh >= 48 && x.in && (x.beside || x.under), `${tag}: Review is inside the bar, 48 px tall or more, beside the words or under them ${what}`);
    if (x.beside) ok(x.gap >= 11, `${tag}: Review beside the words keeps its gap ${what} (${x.gap})`);
    if (x.under) ok(x.rright <= 11, `${tag}: Review under the words sits at the right ${what} (${x.rright})`);
    if (zoom === 1) ok(x.beside, `${tag}: at normal text Review stays beside the words ${what}`);
    ok(!x.side, `${tag}: no sideways scroll with the bar ${what}`);
    ok((await p.locator('.workout-bar .count').textContent()) === String(n), `${tag}: the bar counts ${n} ${what}`); };
  await check('at the start', 0);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/bar-${width}-${zoom}.png` });
  await p.locator('.muscle-pills button').filter({ hasText: 'Arms' }).first().click(); await p.waitForTimeout(500);
  await p.locator('.sheet input[type=checkbox]').first().uncheck(); await p.waitForTimeout(300);
  await p.locator('.ex-card').filter({ hasText: 'Concentration' }).first().click(); await p.waitForTimeout(500);
  const add = () => p.evaluate(() => { const el = document.querySelector('.sheet .btn.tc'); if (!el) return null; el.scrollIntoView({ block: 'end' });
    const box = el.getBoundingClientRect(), ic = el.querySelector('svg').getBoundingClientRect(), tn = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).pop();
    const m = tn.textContent.match(/\S+/), r = document.createRange(); r.setStart(tn, m.index); r.setEnd(tn, m.index + m[0].length); const f = r.getBoundingClientRect();
    r.selectNodeContents(tn); const q = [...r.getClientRects()].filter((x) => x.width > 1), lines = new Set(q.map((x) => Math.round(x.top))).size;
    const l = Math.min(ic.left, ...q.map((x) => x.left)), rr = Math.max(...q.map((x) => x.right)), t = Math.min(...q.map((x) => x.top)), bt = Math.max(...q.map((x) => x.bottom));
    return { text: el.textContent.trim(), lines, gap: f.left - ic.right, mid: Math.abs((ic.top + ic.bottom) / 2 - (f.top + f.bottom) / 2), in: l >= box.left + 8 && rr <= box.right - 8,
      cx: Math.abs((l + rr) / 2 - (box.left + box.right) / 2), cy: Math.abs((t + bt) / 2 - (box.top + box.bottom) / 2), h: box.height, w: box.width, sw: el.closest('.sheet').clientWidth }; });
  for (const want of ['ADD TO WORKOUT', 'Added — add again?']) { const x = await add();
    ok(x && x.text === want, `${tag}: the big button says "${want}"`); if (!x) continue;
    ok(x.gap >= 3 && x.gap <= 14 && x.mid <= 4, `${tag}: "${want}": the little sign sits right before the first word, level with it (gap ${x.gap.toFixed(1)}, ${x.mid.toFixed(1)} off)`);
    ok(x.in && x.cx <= 3 && x.cy <= 3, `${tag}: "${want}": sign and words are centered in the button, with air at the sides (${x.cx.toFixed(1)}, ${x.cy.toFixed(1)})`);
    ok(x.h >= 52 && x.w >= x.sw - 60 && x.lines <= 2, `${tag}: "${want}": the button is full width, 52 px tall or more, two lines at most (${x.lines})`);
    if (zoom === 1 && width >= 375) ok(x.lines === 1 && x.gap >= 7 && x.gap <= 10, `${tag}: "${want}": one line at normal text, with the usual gap (${x.gap.toFixed(1)})`);
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/add-${width}-${zoom}-${want.length}.png` });
    if (want[1] === 'D') { await p.locator('.sheet .btn.tc').click(); await p.waitForTimeout(400); } }
  for (let i = 0; i < 3; i++) { const x = p.locator('.sheet-head button').last(); if (await x.count()) { await x.click(); await p.waitForTimeout(350); } }
  await check('after adding a move', 1);
  await p.locator('.workout-bar .btn').click(); await p.waitForTimeout(500);
  ok(await p.locator('.sheet .b-row').count() === 1 && await p.locator('.sheet .b-row b').first().textContent() === 'Concentration Curls', `${tag}: Review opens the new workout with the move in it`);
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)), `${tag}: the new workout sheet has no sideways scroll`);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishbuilder OK'); process.exit(bad ? 1 : 0);
