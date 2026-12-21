// Plan step 3 (appearance), twenty-eighth pass (2026-12-21). A finished workout, on the Plan tab's day card and in its own sheet.
// (1) Day card ("Completed · 25 min · 3 sets") and the sheet's first line ("Wed, Dec 2 · 25 min · 3 sets"):
//     "25 min" and "3 sets" are never split over two lines, and no line starts with a dot.
// (2) In the sheet each set's check mark stays on the line of its "reps" (it used to drop alone onto a line of its own).
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5681; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => z === 1 ? null : p.evaluate((x) => { document.documentElement.style.fontSize = (17 * x) + 'px'; }, z);
const side = (p) => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
// over the joined text of each `sel`: matches of `re`, how many are split over two lines, and how many lines start with a dot
const split = (p, sel, re) => p.evaluate(([sel, src]) => { let n = 0, cut = 0, dot = 0; const samples = [];
  for (const el of document.querySelectorAll(sel)) { const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), at = []; let text = '', last = null;
    for (let tn; (tn = tw.nextNode());) for (let i = 0; i < tn.data.length; i++) { at.push([tn, i]); text += tn.data[i]; }
    const topOf = (k) => { const r = document.createRange(); r.setStart(at[k][0], at[k][1]); r.setEnd(at[k][0], at[k][1] + 1); const x = r.getBoundingClientRect(); return x.width ? Math.round(x.top / 6) : null; };
    for (let k = 0; k < text.length; k++) { if (/\s/.test(text[k])) continue; const t = topOf(k); if (t === null) continue; if (last !== null && t !== last && text[k] === '·') dot++; last = t; }
    const re = new RegExp(src, 'g'); for (let m; (m = re.exec(text));) { n++; const tops = new Set();
      for (let k = m.index; k < m.index + m[0].length; k++) { if (/\s/.test(text[k])) continue; const t = topOf(k); if (t !== null) tops.add(t); }
      if (tops.size > 1) { cut++; samples.push(m[0]); } } }
  return { n, cut, dot, samples: samples.slice(0, 3) }; }, [sel, re]);
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const s = richSeed(NOW); s.settings.badgesSeen = ['x'];
  const p = await openApp(b, PORT, s, { errs, width, scale: 1, height: 1500 }); await zoomTo(p, zoom);
  await p.getByRole('button', { name: 'Workouts' }).first().click(); await p.waitForTimeout(400);
  await p.locator('.seg button', { hasText: 'Plan' }).click(); await p.waitForTimeout(600);
  // (1) the day card of a day with a finished workout
  await p.locator('button[aria-label$="workout done"]').first().click(); await p.waitForTimeout(400);
  const card = '.card .list-item:has(.thumb) .tiny';
  const cm = await split(p, card, 'Completed.*?\\d+\\smin');
  ok(cm.n >= 1, `${tag}: the day card shows the finished workout (${cm.n})`);
  const c1 = await split(p, card, '\\d+\\smin'), c2 = await split(p, card, '\\d+\\ssets');
  ok(c1.cut === 0 && c2.cut === 0, `${tag}: day card: "25 min" and "3 sets" are not split (${c1.cut}, ${c2.cut})`);
  ok(c1.dot === 0, `${tag}: day card: no line starts with a dot (${c1.dot})`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/day-${width}-${zoom}.png` });
  // the sheet of that workout
  await p.locator('.card .list-item:has(.thumb)').first().click(); await p.waitForTimeout(500);
  ok(await p.locator('.sheet #fix-workout').count() === 1, `${tag}: tapping the finished workout opens it`);
  const head = '.sheet .sheet-body > .small, .sheet > .small, .sheet div.small[style*="margin-top:-8px"]';
  const h1 = await split(p, head, '\\d+\\smin'), h2 = await split(p, head, '\\d+\\ssets');
  ok(h1.n === 1 && h2.n === 1, `${tag}: the sheet's first line gives minutes and sets (${h1.n}, ${h2.n})`);
  ok(h1.cut === 0 && h2.cut === 0, `${tag}: sheet: "25 min" and "3 sets" are not split (${h1.cut}, ${h2.cut})`);
  ok(h1.dot === 0, `${tag}: sheet: no line starts with a dot (${h1.dot})`);
  // (2) the check mark stays with its reps
  const ck = await split(p, '.sheet .card .row.between.small', '\\d+\\s(reps|sec)\\s✓');
  ok(ck.n >= 3, `${tag}: every finished set shows its reps and a check mark (${ck.n})`);
  ok(ck.cut === 0, `${tag}: no check mark sits on a line of its own (${ck.cut})`);
  const inside = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); return [...sh.querySelectorAll('.card .row.between.small')].every((r) => { const c = r.closest('.card').getBoundingClientRect(); return [...r.children].every((x) => { const q = x.getBoundingClientRect(); return q.left >= c.left && q.right <= c.right + 1; }); }) && sh.scrollWidth <= sh.clientWidth + 1; });
  ok(inside, `${tag}: every set row stays inside its card`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/past-${width}-${zoom}.png` });
  ok(!(await side(p)), `${tag}: no sideways scroll`);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishpast OK'); process.exit(bad ? 1 : 0);
