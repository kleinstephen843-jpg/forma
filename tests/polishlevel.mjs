// Plan step 3 (appearance), pass 52 (2026-12-29). Levels and points (E2.4) and the weekly challenge (E2.5), on small phones and at large text.
// (1) Home chip: "155 pts" stays in one piece. (2) "95 points to Locked In.": the two words of a level name stay together (chip note and Progress card).
// (3) Progress, "Weekly challenge": the heading is never split inside a word ("Weekl/y challen/ge" at 320 px with large text); the week's goal drops under it.
// Pass 56 (2026-12-30): the test person is on Lock In (Lift got its own level names in E7.3); the card headings may take two whole-word lines at 320 px with the largest text.
// (4) Level up: the longest level name ("Unstoppable") is on one line, inside the screen. (5) Profile: the "Show levels and points" tick box is 22 px, like the others.
import { chromium, serve, openApp, richSeed, data, NOW, ds } from './lib/seed.mjs';
import { weekStartOf } from '../js/challenge.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5702; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const TEXT = `(el) => { const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const tops = new Set(); let whole = true; const W = document.documentElement.clientWidth; let inside = true;
  for (let n = tw.nextNode(); n; n = tw.nextNode()) for (const m of n.textContent.matchAll(/\\S+/g)) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const mine = new Set();
    for (const q of r.getClientRects()) if (q.width > 0.5) { const k = Math.round(q.top / 4); mine.add(k); tops.add(k); if (q.left < -0.5 || q.right > W + 0.5) inside = false; } if (mine.size > 1) whole = false; }
  return { lines: tops.size, whole, inside }; }`;
const zoomTo = (p, z) => (z === 1 ? null : p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, z));
const ws = weekStartOf(NOW);
for (const [width, zoom, dark] of [[320, 1], [320, 1.3], [320, 1.6], [320, 1.6, true], [375, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%${dark ? ' dark' : ''}`;
  const mk = (extra = 0) => { const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.profile.track = 'lockin'; s.settings.levelSeen = 5; s.settings.challenge = { week: ws, id: 'beatlift', target: 1 };
    for (let i = 0; i < extra; i++) s.history.unshift({ id: 'X' + i, name: 'Walk', date: ds(40 + i), startedAt: NOW.getTime() - (40 + i) * 864e5, endedAt: NOW.getTime() - (40 + i) * 864e5 + 6e5, durationSec: 600, totalSets: 0, volume: 0, prs: [], exercises: [] }); return s; };
  // (1) (2) Home
  let p = await openApp(b, PORT, mk(), { errs, width, scale: 1, dark: !!dark }); await zoomTo(p, zoom); await p.locator('#level-chip').click(); await p.locator('#level-more').waitFor(); await p.waitForTimeout(300);
  const h = await p.evaluate((TEXT) => { const text = eval(TEXT), chip = document.querySelector('#level-chip'), more = document.querySelector('#level-more'), cr = chip.getBoundingClientRect(); const W = document.documentElement.clientWidth;
    return { chip: chip.textContent, c: text(chip), in: cr.left >= 0 && cr.right <= W + 0.5, h: cr.height, more: more.textContent, m: text(more), side: document.documentElement.scrollWidth <= W + 1 }; }, TEXT);
  ok(/\d\u00a0pts$/.test(h.chip) && h.c.whole && h.c.inside && h.in && h.h >= 48, `${tag}: the level chip keeps "N pts" together, inside the screen, 48 px tall (${JSON.stringify(h.chip)}, ${h.h})`);
  ok(/points to Locked\u00a0In\./.test(h.more) && h.m.whole && h.m.inside, `${tag}: the note under the chip keeps "Locked In" together (${JSON.stringify(h.more)})`);
  ok(h.side, `${tag}: Home has no sideways scroll`);
  if (process.env.SHOTS) { await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: `${process.env.SHOTS}/home-${width}-${zoom}${dark ? 'd' : ''}.png` }); }
  await p.context().close();
  // (2) (3) Progress
  p = await openApp(b, PORT, mk(), { errs, width, scale: 1, dark: !!dark, path: '/#progress' }); await zoomTo(p, zoom); await p.locator('#challenge-progress').waitFor(); await p.waitForTimeout(300);
  const g = await p.evaluate((TEXT) => { const text = eval(TEXT), card = document.querySelector('#challenge-progress'), c = card.getBoundingClientRect(), hd = card.querySelector('b'), goal = hd.nextElementSibling, hr = hd.getBoundingClientRect(), gr = goal.getBoundingClientRect();
    return { hd: text(hd), goal: text(goal), gt: goal.textContent, pad: hr.right <= c.right - 12, in: hr.left >= c.left && hr.right <= c.right && gr.left >= c.left && gr.right <= c.right, over: hr.right > gr.left + 0.5 && hr.bottom > gr.top + 0.5 && gr.bottom > hr.top + 0.5,
      lvl: document.querySelector('#level-card').textContent, rec: (() => { const t = document.querySelector('#recovery-trend b'); if (!t) return null; const q = t.getBoundingClientRect(), cc = t.closest('.card').getBoundingClientRect(); return { ...text(t), pad: q.right <= cc.right - 12 }; })(), lv: text(document.querySelector('#level-card')), side: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1 }; }, TEXT);
  ok(g.hd.lines <= (width === 320 && zoom > 1.3 ? 2 : 1) && g.hd.whole && g.hd.inside && g.pad, `${tag}: "Weekly challenge" on Progress has whole words inside the card's padding, one line unless the phone is small and the text largest (${g.hd.lines})`);
  ok(g.gt === 'Beat one lift from last week' && g.goal.whole && g.in && !g.over, `${tag}: the week's goal has whole words, inside the card, not over the heading`);
  ok(/points to Locked\u00a0In\./.test(g.lvl) && g.lv.whole && g.lv.inside, `${tag}: the level card keeps "Locked In" together and every word whole`);
  ok(g.side, `${tag}: Progress has no sideways scroll`);
  ok(/Levels: Starter, Regular, Committed, Locked\u00a0In, Unstoppable, Legend\./.test(g.lvl), `${tag}: the list of levels keeps "Locked In" together`);
  ok(g.rec && g.rec.whole && g.rec.inside && g.rec.pad, `${tag}: "Sleep and recovery" on Progress has whole words inside its card (${JSON.stringify(g.rec)})`);
  { const s2 = mk(); s2.profile.track = 'lift'; const q = await openApp(b, PORT, s2, { errs, width, scale: 1, dark: !!dark, path: '/#progress' }); await zoomTo(q, zoom); await q.locator('#level-card').waitFor(); await q.waitForTimeout(300);
    const l = await q.evaluate((TEXT) => { const c = document.querySelector('#level-card'); return { t: c.textContent, ...eval(TEXT)(c), side: document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1 }; }, TEXT);
    ok(/points to Heavy\./.test(l.t) && /Levels: Novice, Trained, Dedicated, Heavy, Elite, Legend\./.test(l.t) && !/Locked|Starter/.test(l.t) && l.whole && l.inside && l.side, `${tag}: on Lift the level card uses Lift's level names in its list too, every word whole (${JSON.stringify(l.t.slice(-70))})`);
    await q.context().close(); }
  if (process.env.SHOTS) { await p.evaluate(() => document.querySelector('#level-card').scrollIntoView()); await p.screenshot({ path: `${process.env.SHOTS}/prog-${width}-${zoom}${dark ? 'd' : ''}.png` }); }
  await p.context().close();
  // (4) level up, longest name
  { const s = mk(45); s.settings.levelSeen = 0; p = await openApp(b, PORT, s, { errs, width, scale: 1, dark: !!dark }); await zoomTo(p, zoom); await p.locator('#level-up').waitFor(); await p.waitForTimeout(400);
    const u = await p.evaluate((TEXT) => { const text = eval(TEXT), n = document.querySelector('#level-up-name'), bt = document.querySelector('#level-up-ok').getBoundingClientRect(); return { t: n.textContent, ...text(n), all: text(document.querySelector('#level-up')), bh: bt.height }; }, TEXT);
    ok(u.t === 'Unstoppable', `${tag}: the seed reaches the longest level name (${u.t})`);
    ok(u.lines === 1 && u.whole && u.inside && u.all.whole && u.all.inside, `${tag}: "Unstoppable" is on one line, inside the screen (${u.lines} lines)`);
    ok(u.bh >= 48, `${tag}: "Keep going" is 48 px tall (${u.bh})`);
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/up-${width}-${zoom}${dark ? 'd' : ''}.png` });
    await p.locator('#level-up-ok').click(); await p.waitForTimeout(300); ok(await p.locator('#level-up').count() === 0 && (await data(p)).settings.levelSeen === 4, `${tag}: "Keep going" still closes the moment`);
    await p.context().close(); }
  // (5) Profile tick box
  p = await openApp(b, PORT, mk(), { errs, width, scale: 1, dark: !!dark, path: '/#profile' }); await zoomTo(p, zoom); await p.locator('#points-row').waitFor(); await p.waitForTimeout(300);
  const r = await p.evaluate((TEXT) => { const text = eval(TEXT), row = document.querySelector('#points-row'), box = row.querySelector('input').getBoundingClientRect(), rr = row.getBoundingClientRect(), sp = row.querySelector('span'); return { bw: box.width, bh: box.height, rh: rr.height, in: box.right <= rr.right + 0.5, ...text(sp) }; }, TEXT);
  ok(r.bw >= 22 && r.bh >= 22 && r.rh >= 48 && r.in && r.whole, `${tag}: the "Show levels and points" tick box is 22 px in a 48 px row (${r.bw}x${r.bh}, row ${r.rh})`);
  if (process.env.SHOTS) { await p.evaluate(() => document.querySelector('#points-row').scrollIntoView({ block: 'center' })); await p.screenshot({ path: `${process.env.SHOTS}/prof-${width}-${zoom}${dark ? 'd' : ''}.png` }); }
  await p.locator('#points-row input').click(); await p.waitForTimeout(200); ok((await data(p)).settings.hidePoints === true, `${tag}: the tick box still switches points off`);
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? `FAILED (${bad})` : 'polishlevel ok'); process.exit(bad ? 1 : 0);
