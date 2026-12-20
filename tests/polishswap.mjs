// Plan step 3 (appearance), twenty-sixth pass (2026-12-20). The body map's top row and the "Swap this move" sheet.
// (1) Body map: "Front view" and "Show back" each stay on one line; when both do not fit side by side the button goes under the tag, at the right.
// (2) Swap sheet (player): the "Just today / Always" note has air above it, "go-easy" stays in one piece, and "Just today" and "Always" share a row or stack, each on one line.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5679; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => z === 1 ? null : p.evaluate((x) => { document.documentElement.style.fontSize = (17 * x) + 'px'; }, z);
const side = (p) => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.profile.equipment = ['dumbbells'];
  // (1) body map
  const p = await openApp(b, PORT, s, { errs, width, scale: 1 }); await zoomTo(p, zoom);
  await p.getByRole('button', { name: 'Workouts' }).first().click(); await p.waitForTimeout(400);
  await p.locator('.seg button', { hasText: 'Body map' }).click(); await p.waitForTimeout(500);
  const top = () => p.evaluate(() => { const lines = (el) => { const tops = new Set(), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let tn; (tn = tw.nextNode());) { const r = document.createRange(); r.selectNodeContents(tn); for (const x of r.getClientRects()) if (x.width > 1) tops.add(Math.round(x.top / 6)); } return tops.size; };
    const row = document.querySelector('.muscle-pills + .card > .row'), card = row.parentElement.getBoundingClientRect(), t = row.querySelector('.tag'), bt = row.querySelector('.btn');
    const a = t.getBoundingClientRect(), c = bt.getBoundingClientRect();
    return { tag: t.textContent.trim(), btn: bt.textContent.trim(), tl: lines(t), bl: lines(bt), in: a.left >= card.left && c.right <= card.right && a.right <= card.right && c.left >= card.left,
      beside: c.top < a.bottom && c.bottom > a.top, gap: c.left - a.right, under: c.top >= a.bottom, right: card.right - c.right, left: a.left - card.left, h: c.height }; });
  for (const [t1, b1] of [['Front view', 'Show back'], ['Back view', 'Show front']]) { const x = await top();
    ok(x.tag === t1 && x.btn === b1, `${tag}: the body map says "${t1}" and "${b1}" (${x.tag}, ${x.btn})`);
    ok(x.tl === 1 && x.bl === 1, `${tag}: "${t1}" and "${b1}" are each on one line (${x.tl}, ${x.bl})`);
    ok(x.in && x.h >= 48 && x.left <= 13 && x.right <= 13, `${tag}: "${t1}" sits at the left of the card and "${b1}" at the right, 48 px tall or more (${x.left}, ${x.right})`);
    ok((x.beside && x.gap >= 8) || x.under, `${tag}: "${b1}" is beside "${t1}" with a gap, or under it`);
    if (zoom === 1) ok(x.beside, `${tag}: at normal text "${b1}" stays beside "${t1}"`);
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/map-${width}-${zoom}-${t1[0]}.png` });
    if (t1[0] === 'F') { await p.locator('.muscle-pills + .card > .row .btn').click(); await p.waitForTimeout(600); } }
  ok(!(await side(p)), `${tag}: the body map has no sideways scroll`);
  await p.context().close();
  // (2) swap sheet in the player
  const q = await openApp(b, PORT, s, { errs, width, scale: 1, height: 1500 }); await zoomTo(q, zoom);
  await q.getByRole('button', { name: 'Workouts' }).first().click(); await q.waitForTimeout(400);
  await q.locator('button', { hasText: 'Start' }).first().click(); await q.waitForTimeout(800);
  for (let i = 0; i < 3; i++) { const sk = q.locator('button', { hasText: /Skip warm-up/ }); if (await sk.count()) { await sk.first().click(); await q.waitForTimeout(500); } }
  const before = await q.locator('h1').first().textContent();
  await q.locator('button', { hasText: 'Swap this move' }).first().click(); await q.waitForTimeout(600);
  const x = await q.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const lines = (el) => { const tops = new Set(), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let tn; (tn = tw.nextNode());) { const r = document.createRange(); r.selectNodeContents(tn); for (const x of r.getClientRects()) if (x.width > 1) tops.add(Math.round(x.top / 6)); } return tops.size; };
    const gear = [...sh.querySelectorAll('button')].find((v) => /no equipment/.test(v.textContent)), note = sh.querySelector('p.tiny'), ge = sh.querySelector('p.sub .u-nw');
    const pairs = [...sh.querySelectorAll('.card .grid2')].map((g) => { const [a, c] = [...g.querySelectorAll('button')], ra = a.getBoundingClientRect(), rc = c.getBoundingClientRect(), rg = g.getBoundingClientRect();
      return { t: a.textContent.trim() + '/' + c.textContent.trim(), l: Math.max(lines(a), lines(c)), row: Math.abs(ra.top - rc.top) < 1 && rc.left >= ra.right + 8, stack: rc.top >= ra.bottom + 8 && Math.abs(ra.width - rg.width) < 1 && Math.abs(rc.width - rg.width) < 1, h: Math.min(ra.height, rc.height), even: Math.abs(ra.width - rc.width) < 1 }; });
    return { gap: gear && note ? note.getBoundingClientRect().top - gear.getBoundingClientRect().bottom : -1, ge: ge ? ge.textContent : '', gl: ge ? lines(ge) : 0, pairs, name: sh.querySelector('.card b').textContent }; });
  ok(x.pairs.length >= 2, `${tag}: the swap sheet offers other moves (${x.pairs.length})`);
  ok(x.gap >= 8, `${tag}: the "Just today / Always" note has air under the equipment button (${x.gap})`);
  ok(x.ge === 'go-easy' && x.gl === 1, `${tag}: "go-easy" is in one piece`);
  for (const [i, v] of x.pairs.entries()) { ok(v.t === 'Just today/Always' && v.l === 1 && v.h >= 48 && v.even, `${tag}: move ${i + 1}: "Just today" and "Always" are each on one line, 48 px tall or more, the same width (${v.l} lines)`);
    ok(v.row || v.stack, `${tag}: move ${i + 1}: the two buttons share a row or stack full width`);
    if (zoom === 1) ok(v.row, `${tag}: move ${i + 1}: at normal text the two buttons share a row`); }
  if (process.env.SHOTS) await q.screenshot({ path: `${process.env.SHOTS}/swap-${width}-${zoom}.png` });
  ok(!(await side(q)), `${tag}: the swap sheet has no sideways scroll`);
  await q.locator('.sheet .card .grid2 button', { hasText: 'Always' }).first().click(); await q.waitForTimeout(600);
  const after = await q.locator('h1').first().textContent();
  ok(after === x.name && after !== before, `${tag}: "Always" swaps the move (${before} -> ${after})`);
  await q.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishswap OK'); process.exit(bad ? 1 : 0);
