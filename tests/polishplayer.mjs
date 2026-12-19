// Plan step 3 (appearance), twenty-third pass (2026-12-19). A weights workout with long names, on small phones and at large text.
// (1) Player: a long word in the move's name ("Concentration") is never split in the middle; the weight box shows its whole number ("12.5");
//     in the NEXT card the name and "3 × 10" never overlap.
// (2) Finish screen: "2 of 4 sets" stays inside the card, and the Time tile has air at both sides of its number, its label level with the others.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5676; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const s = richSeed(NOW); s.settings.badgesSeen = ['x'];
  s.routines = [{ id: 'r1', name: 'Arms and legs with dumbbells', exercises: [{ uid: 'u1', exId: 'concentration-curl', sets: 4, reps: 12, rest: 45 }, { uid: 'u2', exId: 'rdl', sets: 3, reps: 10, rest: 60 }, { uid: 'u3', exId: 'farmer-carry', sets: 2, reps: 30, rest: 30 }] }];
  s.history = s.history.slice(0, 3).map((h) => ({ ...h, exercises: [{ exId: 'concentration-curl', sets: [1, 2, 3, 4].map(() => ({ weight: 5.67, reps: 12, done: true })) }, { exId: 'rdl', sets: [1, 2, 3].map(() => ({ weight: 11.34, reps: 10, done: true })) }] }));
  const p = await openApp(b, PORT, s, { errs, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: 'Workouts' }).first().click(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: /^Start/ }).first().click(); await p.waitForTimeout(800);
  await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => /Skip warm-up/.test(x.textContent))?.click()); await p.waitForTimeout(700);
  await p.getByRole('button', { name: 'Complete set' }).first().waitFor();
  const pl = await p.evaluate(() => {
    const W = document.documentElement.clientWidth, h = document.querySelector('h1'), tn = h.firstChild, out = { words: [], boxes: [] };
    for (const m of h.textContent.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(tn, m.index); r.setEnd(tn, m.index + m[0].length);
      const q = [...r.getClientRects()]; out.words.push({ w: m[0], lines: new Set(q.map((x) => Math.round(x.top))).size, in: q.every((x) => x.left >= 0 && x.right <= W + 0.5) }); }
    out.titlePx = parseFloat(getComputedStyle(h).fontSize); out.root = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const cv = document.createElement('canvas').getContext('2d');
    for (const i of document.querySelectorAll('.set-row input')) { const cs = getComputedStyle(i); cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      out.boxes.push({ v: i.value, text: cv.measureText(i.value).width, room: i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), px: parseFloat(cs.fontSize), h: i.getBoundingClientRect().height }); }
    const nx = [...document.querySelectorAll('span.tiny')].find((x) => x.textContent === 'NEXT'); if (nx) { const card = nx.parentElement, c = card.getBoundingClientRect(), rr = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
      const [a, n, x] = [...card.children].map(rr); const hit = (u, v) => u.left < v.right - 0.5 && v.left < u.right - 0.5 && u.top < v.bottom - 0.5 && v.top < u.bottom - 0.5;
      out.next = { t: card.textContent, clear: !hit(a, n) && !hit(n, x) && !hit(a, x), in: [a, n, x].every((u) => u.left >= c.left + 1 && u.right <= c.right - 1) }; }
    out.side = document.documentElement.scrollWidth > W + 1; return out; });
  for (const w of pl.words) ok(w.lines === 1 && w.in, `${tag}: the word "${w.w}" in the move's name is in one piece, on the screen`);
  ok(pl.boxes.length === 8, `${tag}: four sets, each with a weight box and a reps box (${pl.boxes.length})`);
  for (const [i, x] of pl.boxes.entries()) ok(x.text <= x.room && x.h >= 44, `${tag}: box ${i + 1} shows the whole of "${x.v}" (needs ${Math.round(x.text)} px, has ${Math.round(x.room)})`);
  ok(pl.boxes[0] && pl.boxes[0].v === '12.5', `${tag}: last time's weight is filled in (${pl.boxes[0] && pl.boxes[0].v})`);
  ok(pl.next && /Romanian Deadlifts/.test(pl.next.t) && pl.next.clear && pl.next.in, `${tag}: in the NEXT card the name and "3 × 10" do not overlap and stay inside the card`);
  if (zoom === 1 && width >= 375) { ok(Math.abs(pl.titlePx - 1.75 * pl.root) < 0.1, `${tag}: the move's name keeps its usual size (${pl.titlePx})`); ok(pl.boxes[0].px === 17, `${tag}: the numbers in the boxes keep their usual size (${pl.boxes[0].px})`); }
  ok(pl.boxes[0].px >= 17, `${tag}: the numbers in the boxes are 17 px or larger (${pl.boxes[0].px})`);
  ok(!pl.side, `${tag}: the player has no sideways scroll`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/player-${width}-${zoom}.png`, fullPage: true });
  for (let i = 0; i < 2; i++) { await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(300); const k = p.getByRole('button', { name: 'Skip rest' }); if (await k.count()) await k.click(); await p.waitForTimeout(300); }
  await p.getByRole('button', { name: 'Finish' }).click(); await p.waitForTimeout(400); await p.getByRole('button', { name: 'Save & finish' }).click(); await p.waitForTimeout(900);
  ok(await p.getByText('Well done!').count(), `${tag}: the finish screen opens`);
  const f = await p.evaluate(() => { const rr = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); }; const W = document.documentElement.clientWidth;
    const rows = [...document.querySelectorAll('.card .row.between')].filter((x) => / of \d+ sets$/.test(x.textContent.trim())).map((row) => { const c = row.closest('.card').getBoundingClientRect(), [n, k] = [...row.children].map(rr);
      return { t: row.textContent.trim().replace(/\s+/g, ' '), in: k.right <= c.right - 8 && n.left >= c.left + 8, clear: n.right <= k.left - 4 || n.bottom <= k.top + 1, right: Math.round(k.right) }; });
    const tiles = [...document.querySelector('.f3').children].map((c) => { const cr = c.getBoundingClientRect(), n = rr(c.querySelector('.n')), l = rr(c.querySelector('.l')); return { t: c.textContent, air: Math.min(n.left - cr.left, cr.right - n.right), top: Math.round(cr.top), l: Math.round(l.top) }; });
    return { rows, tiles, side: document.documentElement.scrollWidth > W + 1 }; });
  ok(f.rows.length === 3, `${tag}: the finish screen lists the three moves (${f.rows.length})`);
  for (const r of f.rows) ok(r.in && r.clear, `${tag}: "${r.t}" is inside its card, the count clear of the name`);
  ok(new Set(f.rows.map((r) => r.right)).size === 1, `${tag}: the three counts line up at the right edge`);
  ok(f.tiles.length === 3 && /^<1 minTime/.test(f.tiles[0].t) && f.tiles[0].air >= 6, `${tag}: the Time tile has air at both sides of "<1 min" (${f.tiles[0] && Math.round(f.tiles[0].air)} px)`);
  for (const t of f.tiles.slice(1)) if (t.top === f.tiles[0].top) ok(Math.abs(t.l - f.tiles[0].l) <= 1, `${tag}: "Time" is level with the label of the tile beside it (${f.tiles[0].l} and ${t.l})`);
  ok(!f.side, `${tag}: the finish screen has no sideways scroll`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/finish-${width}-${zoom}.png`, fullPage: true });
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishplayer OK'); process.exit(bad ? 1 : 0);
