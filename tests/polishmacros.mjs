// Plan step 3 (appearance), pass 60 (2026-12-31). Seen on ordinary phones at large text (390 px at 130%) and on small phones:
// 1. Prep, Profile > "Macros by day type": the four number boxes sat three and one, "Calories" broke as "Calorie / s" and a
//    4-digit target was cut ("2800" read "280"). They now always sit two and two, with room for the number.
// 2. "Your 4-week plan" (Home > Make my plan), last step: "Strongest" broke in two in the week cards at 320 px with the largest
//    text (the four cards now stack when two do not fit), and a line of moves could start with a dot.
import { chromium, serve, openApp, emptySeed, richSeed, NOW, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5708; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, z);
// per element: words split over two lines, and the first visible letter of each line
const lines = (p, sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].map((el) => { let split = 0; const rows = {}; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { const tops = []; for (let i = 0; i < n.data.length; i++) { const q = document.createRange(); q.setStart(n, i); q.setEnd(n, i + 1); const c = q.getClientRects()[0]; tops.push(c && n.data[i].trim() ? Math.round(c.top / 4) : null); if (tops[i] != null) (rows[tops[i]] = rows[tops[i]] || []).push(n.data[i]); }
    for (const m of n.data.matchAll(/\S+/g)) { const s = new Set(); for (let i = m.index; i < m.index + m[0].length; i++) if (tops[i] != null) s.add(tops[i]); if (s.size > 1) split++; } }
  return { split, starts: Object.values(rows).map((r) => r[0]), txt: el.textContent, right: el.getBoundingClientRect().right }; }), sel);
const prep = () => { const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.settings.levelSeen = 9; s.settings.prepSafetySeen = true; s.profile.units = 'imperial'; s.profile.track = 'prep'; s.profile.age = 40;
  s.profile.prep = { showDate: ds(-89), phase: 'prep', days: { high: { calories: 2800, protein: 200, carbs: 350, fat: 80 }, refeed: { calories: 3200, protein: 180, carbs: 450, fat: 70 } }, pattern: ['high', '', '', 'refeed', '', 'high', ''] }; return s; };
for (const [width, zoom, dark] of [[320, 1], [320, 1.3], [320, 1.6], [320, 1.6, true], [375, 1], [390, 1], [390, 1.3], [430, 1], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%${dark ? ' dark' : ''}`;
  // 1. Macros by day type
  let p = await openApp(b, PORT, prep(), { errs, width, scale: 1, dark: !!dark }); await zoomTo(p, zoom);
  await p.locator('nav.tabbar').getByText(/profile/i).first().click(); await zoomTo(p, zoom); await p.locator('#macros-row').click(); await p.waitForTimeout(400);
  const m = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const c = document.createElement('canvas').getContext('2d');
    const rowsOf = [...sh.querySelectorAll('.card')].map((card) => { const labs = [...card.querySelectorAll('label')]; const byTop = {}; labs.forEach((l) => { const r = l.getBoundingClientRect(); (byTop[Math.round(r.top / 4)] = byTop[Math.round(r.top / 4)] || []).push(Math.round(r.width)); }); return Object.values(byTop); });
    const inputs = [...sh.querySelectorAll('.card input')].map((i) => { const cs = getComputedStyle(i); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const r = i.getBoundingClientRect();
      return { room: i.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), need: c.measureText('2800').width, right: r.right, h: r.height }; });
    return { rowsOf, inputs, side: document.documentElement.scrollWidth > innerWidth + 1 }; }); // the page only: in WebKit the weekly pattern pickers make the sheet itself 14 px wider at 320 px with the largest text (older, Lane A row in QA.md)
  ok(m.rowsOf.length === 3 && m.rowsOf.every((r) => r.length === 2 && r.every((x) => x.length === 2)), `${tag}: macros, each day's four boxes sit two and two (${JSON.stringify(m.rowsOf.map((r) => r.map((x) => x.length)))})`);
  ok(m.rowsOf.every((r) => r.every((x) => Math.max(...x) - Math.min(...x) <= 1)), `${tag}: macros, boxes in a row are the same width`);
  ok(m.inputs.length === 12 && m.inputs.every((i) => i.room >= i.need - 0.5), `${tag}: macros, a 4-digit number fits in every box (room ${Math.round(Math.min(...m.inputs.map((i) => i.room)))}, needs ${Math.round(m.inputs[0].need)})`);
  ok(m.inputs.every((i) => i.right <= width + 0.5 && i.h >= 47.5) && !m.side, `${tag}: macros, every box on the screen, nothing scrolls sideways`);
  const labs = await lines(p, '.sheet .card label');
  ok(labs.length === 12 && labs.every((l) => l.split === 0 && !l.starts.slice(1).includes('g')), `${tag}: macros, no label word broken and no "g" alone on a line (${labs.filter((l) => l.split).map((l) => l.txt)})`);
  ok(labs.map((l) => l.txt).slice(0, 4).join('|').replace(/\s/g, ' ') === 'Calories|Protein g|Carbs g|Fat g', `${tag}: macros, the four labels read as before`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/macros-${tag.replace(/\W+/g, '-')}.png` });
  await p.context().close();
  // 2. Your 4-week plan, last step
  for (const track of ['gentle', 'lift']) {
    const s = emptySeed(NOW); s.profile.track = track; s.profile.workoutDays = [1, 3, 5]; s.settings.levelSeen = 9; if (track === 'lift') { s.profile.equipment = ['gym']; s.profile.units = 'imperial'; }
    p = await openApp(b, PORT, s, { errs, width, scale: 1, dark: !!dark }); await zoomTo(p, zoom);
    await p.getByRole('button', { name: /Make my plan/ }).first().click(); await p.waitForTimeout(300);
    for (let i = 0; i < 3; i++) { await p.locator('.sheet').getByRole('button', { name: /Continue/ }).click(); await p.waitForTimeout(250); }
    const wk = await lines(p, '.sheet .grid2 > .card');
    ok(wk.length === 4 && wk.every((c) => c.split === 0), `${tag} ${track}: plan, no word broken in the four week cards (${wk.filter((c) => c.split).map((c) => c.txt)})`);
    const cols = await p.evaluate(() => { const c = [...document.querySelectorAll('.sheet .grid2 > .card')].map((e) => e.getBoundingClientRect()); return { n: new Set(c.map((r) => Math.round(r.left))).size, right: Math.max(...c.map((r) => r.right)), w: c.map((r) => Math.round(r.width)) }; });
    ok((cols.n === 1 || cols.n === 2) && cols.right <= width + 0.5 && Math.max(...cols.w) - Math.min(...cols.w) <= 1, `${tag} ${track}: plan, week cards in one or two even columns (${cols.n})`);
    if (zoom === 1 || width >= 375) ok(cols.n === 2, `${tag} ${track}: plan, week cards stay two by two where they fit`);
    const mv = await lines(p, '.sheet .card.mt8 .small, .sheet .card.mt8 .tiny');
    ok(mv.length >= 4 && mv.every((l) => !l.starts.includes('·')), `${tag} ${track}: plan, no line of moves starts with a dot`);
    ok(mv.some((l) => /^\d+ moves\s· Mon$/.test(l.txt)), `${tag} ${track}: plan, the first workout still reads "N moves · Mon" (${mv.map((l) => l.txt).filter((t) => /moves/.test(t))[0]})`);
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/plan-${track}-${tag.replace(/\W+/g, '-')}.png` });
    await p.context().close();
  }
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `polishmacros: ${bad} FAILED` : 'polishmacros: all passed'); process.exit(bad ? 1 : 0);
