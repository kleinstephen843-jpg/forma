// Plan step 3 (appearance), forty-fifth pass (2026-12-26). The "Save as a meal" sheet lists the foods of the meal.
// A food with a long name ran past the right edge of its card (the end of the name was cut off and the calories dropped under it).
// Now a long name wraps onto the next line like every other food row; short names look the same as before.
import { chromium, serve, openApp, richSeed, NOW, ds, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5697; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const LONG = 'Grandmothers extraordinarily slow-cooked', MID = 'Homemade chicken and vegetable chili', SHORT = 'Oatmeal';
const it = (name, c, i) => ({ id: 'q' + i, name, serving: '1 cup', qty: 1, calories: c, protein: 12, carbs: 30, fat: 8 });
for (const [width, zoom, dark] of [[320, 1, 0], [320, 1.3, 0], [320, 1.6, 0], [375, 1, 0], [390, 1.3, 0], [430, 1, 0], [320, 1.6, 1]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%${dark ? ' dark' : ''}`;
  const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.diary[ds(0)].breakfast = [it(LONG, 1460, 1), it(MID, 420, 2), it(SHORT, 160, 3)];
  const p = await openApp(b, PORT, s, { errs, width, scale: 1, dark: !!dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().click(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: /Save as a meal/ }).first().click(); await p.waitForTimeout(600);
  const m = await p.evaluate(() => { const W = document.documentElement.clientWidth, sheet = [...document.querySelectorAll('.sheet')].pop(), card = sheet.querySelector('.card.flat'), cr = card.getBoundingClientRect();
    const rows = [...card.querySelectorAll('.list-item')].map((row) => { const [nm, kc] = [...row.children], words = []; const tw = document.createTreeWalker(nm, NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) for (const w of n.textContent.matchAll(/[^\s\u00a0-]+-?/g)) { const r = document.createRange(); r.setStart(n, w.index); r.setEnd(n, w.index + w[0].length); const rs = [...r.getClientRects()];
        words.push({ w: w[0], lines: new Set(rs.map((c) => Math.round(c.top))).size, in: rs.every((c) => c.left >= cr.left - 0.5 && c.right <= cr.right + 0.5) }); }
      const kr = document.createRange(); kr.selectNodeContents(kc); const nr = nm.getBoundingClientRect(), k = kc.getBoundingClientRect();
      return { name: nm.textContent, words, clipped: nm.scrollWidth > nm.clientWidth + 1 && getComputedStyle(nm).overflow !== 'visible', kLines: new Set([...kr.getClientRects()].map((c) => Math.round(c.top))).size, kIn: k.right <= cr.right + 0.5 && k.left >= cr.left, kText: kc.textContent, nameLines: Math.round(nr.height / parseFloat(getComputedStyle(nm).lineHeight)), beside: k.top < nr.bottom && k.bottom > nr.top, kRight: cr.right - k.right }; });
    return { sw: document.documentElement.scrollWidth, W, rows, sheetWide: sheet.scrollWidth - sheet.clientWidth }; });
  ok(m.sw <= m.W && m.sheetWide <= 0, `${tag}: no sideways scroll`);
  ok(m.rows.length === 3, `${tag}: three foods listed (${m.rows.length})`);
  for (const r of m.rows) {
    ok(r.words.every((w) => w.in), `${tag}: "${r.name}" stays inside its card (${r.words.filter((w) => !w.in).map((w) => w.w).join(', ')})`);
    ok(r.words.every((w) => w.lines === 1), `${tag}: every word of "${r.name}" is whole (${r.words.filter((w) => w.lines > 1).map((w) => w.w).join(', ')})`);
    ok(!r.clipped, `${tag}: "${r.name}" is shown in full`);
    ok(r.kIn && r.kLines === 1 && /^\d+\skcal$/.test(r.kText), `${tag}: the calories of "${r.name}" are on one line inside the card (${r.kText})`);
    ok(r.kRight < 20, `${tag}: the calories of "${r.name}" sit at the right`);
  }
  const sh = m.rows.find((r) => r.name === SHORT);
  if (zoom === 1) ok(sh.nameLines === 1 && sh.beside, `${tag}: a short name still has its calories beside it`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/save-${width}-${zoom}${dark ? 'd' : ''}.png` });
  if (width === 320 && zoom === 1) { await p.getByRole('button', { name: 'Save meal' }).click(); await p.waitForTimeout(500); const d = await data(p);
    ok(d.savedMeals?.length === 1 && d.savedMeals[0].items.length === 3 && d.savedMeals[0].items[0].name === LONG, `${tag}: Save meal still saves the three foods`); }
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishsave OK'); process.exit(bad ? 1 : 0);
