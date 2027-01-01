// Plan step 3 (appearance), twenty-seventh pass (2026-12-20). The Plan tab of Workouts and the Programs sheet.
// (1) The month over the calendar ("Dec 2026") stays on one line between its two arrows.
// (2) "Edit" beside "Weekly routine" is beside the heading, or under it at the right (not at the left).
// (3) Past workouts: a number and its "min" stay together ("25 min" is never split over two lines).
// (4) Programs sheet: "3 days a week" stays together, and no line starts with a dot.
// (5) Sixty-third pass (2027-01-01): "gardening..." on the Log a walk card stays whole.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5680; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => z === 1 ? null : p.evaluate((x) => { document.documentElement.style.fontSize = (17 * x) + 'px'; }, z);
const side = (p) => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
// how many of the matches of `re` inside `sel` are split over two lines; also how many matches there are
const split = (p, sel, re) => p.evaluate(([sel, src]) => { let n = 0, cut = 0; const samples = [];
  for (const el of document.querySelectorAll(sel)) { const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), at = []; let text = '';
    for (let tn; (tn = tw.nextNode());) for (let i = 0; i < tn.data.length; i++) { at.push([tn, i]); text += tn.data[i]; }
    const re = new RegExp(src, 'g'); for (let m; (m = re.exec(text));) { n++; const tops = new Set();
      for (let k = m.index; k < m.index + m[0].length; k++) { if (/\s/.test(text[k])) continue; const r = document.createRange(); r.setStart(at[k][0], at[k][1]); r.setEnd(at[k][0], at[k][1] + 1); const x = r.getBoundingClientRect(); if (x.width) tops.add(Math.round(x.top / 6)); }
      if (tops.size > 1) { cut++; samples.push(m[0]); } } }
  return { n, cut, samples: samples.slice(0, 3) }; }, [sel, re]);
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const s = richSeed(NOW); s.settings.badgesSeen = ['x'];
  const p = await openApp(b, PORT, s, { errs, width, scale: 1, height: 1500 }); await zoomTo(p, zoom);
  await p.getByRole('button', { name: 'Workouts' }).first().click(); await p.waitForTimeout(400);
  await p.locator('.seg button', { hasText: 'Plan' }).click(); await p.waitForTimeout(600);
  // (5) pass 63: on the "Log a walk or other activity" card, "gardening..." is never split over two lines (it was "gardening.." / ". it all" at 320 px with 160% text)
  { const g = await split(p, '#log-activity-plan', 'gardening\\.\\.\\.'); ok(g.n === 1 && g.cut === 0, `${tag}: "gardening..." on the Log a walk card is whole (${JSON.stringify(g)})`); }
  // (1) the month
  const m = await p.evaluate(() => { const prev = document.querySelector('[aria-label="Previous month"]'), h = prev.parentElement.querySelector('h3'), next = document.querySelector('[aria-label="Next month"]');
    const r = document.createRange(); r.selectNodeContents(h); const tops = new Set([...r.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top / 6)));
    const a = prev.getBoundingClientRect(), c = h.getBoundingClientRect(), d = next.getBoundingClientRect(), t = r.getBoundingClientRect();
    return { text: h.textContent, lines: tops.size, between: t.left >= a.right - 1 && t.right <= d.left + 1, level: Math.abs((a.top + a.bottom) / 2 - (c.top + c.bottom) / 2) < 3, w: Math.min(a.width, d.width), hh: Math.min(a.height, d.height) }; });
  ok(m.text === 'Dec 2026' && m.lines === 1, `${tag}: "Dec 2026" is on one line (${m.lines})`);
  ok(m.between && m.level, `${tag}: the month sits between the two arrows, level with them`);
  ok(m.w >= 44 && m.hh >= 44, `${tag}: the month arrows keep their size (${m.w} x ${m.hh})`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/plan-${width}-${zoom}.png`, fullPage: true });
  // (2) Edit beside Weekly routine
  const e = await p.evaluate(() => { const st = [...document.querySelectorAll('.section-title')].find((x) => /Weekly routine/.test(x.textContent)), h = st.querySelector('h2'), l = st.querySelector('.link');
    const a = h.getBoundingClientRect(), c = l.getBoundingClientRect(), r = st.getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(h); const t = rg.getBoundingClientRect();
    return { beside: c.top < a.bottom && c.bottom > a.top && c.left >= t.right + 8, under: c.top >= t.bottom - 1, right: r.right - c.right, h: c.height, w: c.width }; });
  ok(e.beside || e.under, `${tag}: "Edit" is beside "Weekly routine" with a gap, or under it`);
  ok(e.right >= -1 && e.right <= 2, `${tag}: "Edit" is at the right edge (${e.right})`);
  if (zoom === 1) ok(e.beside, `${tag}: at normal text "Edit" stays beside "Weekly routine"`);
  // (3) Past workouts
  const pm = await split(p, '.list-item .tiny', '\\d+\\smin');
  ok(pm.n >= 10, `${tag}: past workouts show their minutes (${pm.n})`);
  ok(pm.cut === 0, `${tag}: no "25 min" is split over two lines (${pm.cut}: ${pm.samples.join(', ')})`);
  const st = await p.evaluate(() => { let n = 0; for (const el of document.querySelectorAll('.list-item .tiny')) { const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let last = null;
      for (let tn; (tn = tw.nextNode());) for (let i = 0; i < tn.data.length; i++) { if (/\s/.test(tn.data[i])) continue; const r = document.createRange(); r.setStart(tn, i); r.setEnd(tn, i + 1); const x = r.getBoundingClientRect(); if (!x.width) continue;
        const top = Math.round(x.top / 6); if (last !== null && top !== last && tn.data[i] === '·') n++; last = top; } } return n; });
  ok(st === 0, `${tag}: no line in Past workouts starts with a dot (${st})`);
  ok(!(await side(p)), `${tag}: the Plan tab has no sideways scroll`);
  // (4) Programs sheet
  await p.locator('button.card', { hasText: 'Programs' }).click(); await p.waitForTimeout(600);
  const dw = await split(p, '.sheet button.card .small', '\\d+\\sdays\\sa\\sweek');
  ok(dw.n >= 10, `${tag}: every program says how many days a week (${dw.n})`);
  // at the very largest text on the smallest phone the four words are wider than the card: only then may they take two lines, broken between words
  const fits = await p.evaluate(() => [...document.querySelectorAll('.sheet button.card .small span')].every((x) => { const one = x.getClientRects().length && x.getBoundingClientRect().height < parseFloat(getComputedStyle(x).lineHeight) * 1.5;
    if (one) return true; const c = document.createElement('span'); c.style.cssText = 'position:absolute;white-space:nowrap;visibility:hidden;font:inherit'; c.textContent = x.textContent; x.parentElement.appendChild(c); const w = c.getBoundingClientRect().width; c.remove(); return w > x.parentElement.getBoundingClientRect().width; }));
  ok(fits, `${tag}: "3 days a week" is on one line wherever it fits`);
  if (!(width === 320 && zoom >= 1.3)) ok(dw.cut === 0, `${tag}: "3 days a week" is never split over two lines (${dw.cut})`);
  const wk = await split(p, '.sheet button.card .small', '\\d+\\sweeks');
  ok(wk.n >= 10 && wk.cut === 0, `${tag}: "8 weeks" is never split (${wk.cut})`);
  const pr = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); let dot = 0, out = 0, small = 0; const sr = sh.getBoundingClientRect();
    for (const c of sh.querySelectorAll('button.card')) { const cr = c.getBoundingClientRect(); if (cr.height < 64) small++; const el = c.querySelector('.small'), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let last = null;
      for (let tn; (tn = tw.nextNode());) for (let i = 0; i < tn.data.length; i++) { if (/\s/.test(tn.data[i])) continue; const r = document.createRange(); r.setStart(tn, i); r.setEnd(tn, i + 1); const x = r.getBoundingClientRect(); if (!x.width) continue;
        if (x.right > cr.right - 8 || x.left < cr.left) out++; const top = Math.round(x.top / 6); if (last !== null && top !== last && tn.data[i] === '·') dot++; last = top; } }
    return { dot, out, small, n: sh.querySelectorAll('button.card').length, wide: sh.scrollWidth > sh.clientWidth + 1 }; });
  ok(pr.n >= 10 && pr.dot === 0, `${tag}: no line in a program card starts with a dot (${pr.dot})`);
  ok(pr.out === 0 && !pr.wide, `${tag}: every program's small line stays inside its card (${pr.out})`);
  ok(pr.small === 0, `${tag}: every program card is 64 px tall or more`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/progs-${width}-${zoom}.png` });
  await p.locator('.sheet button.card').first().click(); await p.waitForTimeout(500);
  ok(await p.locator('.sheet button', { hasText: 'Start this program' }).count() === 1, `${tag}: tapping a program opens it`);
  ok(!(await side(p)), `${tag}: the Programs sheet has no sideways scroll`);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishplan OK'); process.exit(bad ? 1 : 0);
