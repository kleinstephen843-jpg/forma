// Plan step 3 (appearance), forty-seventh pass (2026-12-27). The shopping list of "This week's meals".
// On a small phone with large text a row such as "18 medium · in 9 meals" broke between the number and "meals",
// leaving "meals" alone on the last line. Now "in 9 meals" always stays together (it drops to the next line as one piece).
// The words are the same, and the copied or shared list is untouched.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5698; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.badgesSeen = ['x'];
seed.mealPlan = { days: { mon: ['d46', 'd41', 'l53'], tue: ['d53', 'd46'], wed: ['d41', 'l53', 'd53'], fri: ['d46'], sun: ['d53', 'd41'] }, cook: 2 };
for (const [width, zoom, dark] of [[320, 1, 0], [320, 1.3, 0], [320, 1.6, 0], [375, 1, 0], [390, 1.3, 0], [430, 1.6, 0], [320, 1.6, 1]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%${dark ? ' dark' : ''}`;
  const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1, dark: !!dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().click(); await p.waitForTimeout(400);
  await p.locator('#meal-plan-open').click(); await p.waitForTimeout(800);
  await p.locator('#plan-list-open').click(); await p.waitForTimeout(700);
  const m = await p.evaluate(() => { const W = document.documentElement.clientWidth, sheet = [...document.querySelectorAll('.sheet')].pop(), card = document.querySelector('#plan-list'), cr = card.getBoundingClientRect();
    const rows = [...card.querySelectorAll('li')].map((li) => { const line = li.querySelector('.small'), text = line.textContent; const tw = document.createTreeWalker(line, NodeFilter.SHOW_TEXT); const parts = []; let n, at = 0;
      while ((n = tw.nextNode())) { parts.push([n, at]); at += n.textContent.length; }
      const tops = (a, z) => { const out = new Set(); for (const [node, off] of parts) { const s = Math.max(a - off, 0), e = Math.min(z - off, node.textContent.length); if (s >= e) continue; const r = document.createRange(); r.setStart(node, s); r.setEnd(node, e); for (const c of r.getClientRects()) if (c.width > 0) out.add(Math.round(c.top)); } return out; };
      const im = /in\s\d+\smeals$/.exec(text), dot = text.indexOf('·'); const lr = line.getBoundingClientRect(), nm = li.querySelector('b').getBoundingClientRect();
      return { name: li.querySelector('b').textContent, text, many: !!im, together: !im || tops(im.index, text.length).size === 1, nbsp: !im || /·\sin\u00a0\d+\u00a0meals$/.test(text),
        dotOk: dot < 0 || [...tops(dot, dot + 1)][0] === [...tops(dot - 2, dot - 1)][0], inside: lr.right <= cr.right + 0.5 && lr.left >= cr.left && nm.right <= cr.right + 0.5, cut: line.scrollWidth > line.clientWidth + 1 }; });
    return { sw: document.documentElement.scrollWidth, W, sheetWide: sheet.scrollWidth - sheet.clientWidth, rows, copy: document.querySelector('#plan-copy').getBoundingClientRect().height }; });
  ok(m.sw <= m.W && m.sheetWide <= 0, `${tag}: no sideways scroll`);
  ok(m.rows.length >= 12 && m.rows.filter((r) => r.many).length >= 8, `${tag}: the list shows its foods, most used in several meals (${m.rows.length}, ${m.rows.filter((r) => r.many).length})`);
  for (const r of m.rows) {
    ok(r.together, `${tag}: "${r.name}": "in N meals" stays on one line ("${r.text}")`);
    ok(r.nbsp, `${tag}: "${r.name}": the row reads "amount · in N meals" ("${r.text}")`);
    ok(r.dotOk, `${tag}: "${r.name}": no line starts with a dot`);
    ok(r.inside && !r.cut, `${tag}: "${r.name}" stays inside the card and is shown in full`);
  }
  ok(m.copy >= 48, `${tag}: Copy list is 48 px tall or more (${Math.round(m.copy)})`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/shop-${width}-${zoom}${dark ? 'd' : ''}.png` });
  if (width === 320 && zoom === 1) { await p.evaluate(() => { window.__copied = null; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.__copied = t; } } }); });
    await p.locator('#plan-copy').click(); await p.waitForTimeout(400); const t = await p.evaluate(() => window.__copied) || '';
    ok(/^Shopping list for this week's meals \(11 meals, cooking for 2\)/.test(t) && /- Baked potato: 18 medium/.test(t) && !/\u00a0/.test(t), `${tag}: the copied list is plain text as before ("${t.slice(0, 60)}")`); }
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishshop OK'); process.exit(bad ? 1 : 0);
