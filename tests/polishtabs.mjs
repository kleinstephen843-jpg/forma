// Plan step 3 (appearance), seventeenth pass (2026-12-17): the Add food sheet's My foods rows and its Meals and Manual tabs.
// (1) A row with two buttons (pencil or bin, and plus) keeps the two side by side; when they do not fit next to the name they move
//     under it together (never the plus alone on a row of its own).  (2) "Add just half" and "How to make it" never touch.
// (3) "244 kcal" stays in one piece and no word is split.  (4) The "Keep in My foods" tick box stays 24 px at large text.
import { chromium, serve, openApp, richSeed, data, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5670; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW);
const it = (name, c) => ({ name, serving: '1 cup', qty: 1, base: { calories: c, protein: 6, carbs: 28, fat: 3 } });
seed.savedMeals = [{ id: 'm1', name: 'My usual breakfast with oatmeal and berries', createdAt: 1, items: [it('Oatmeal', 160), it('Blueberries', 84)] }, { id: 'm2', name: 'Tuna sandwich', createdAt: 2, items: [it('Tuna', 1260)] },
  { id: 'm3', name: 'Sheet-pan teriyaki tofu with green beans and rice', createdAt: 3, ideaId: 'd53', items: [it('Tofu', 540), it('Rice', 200), it('Beans', 40)] }];
seed.myFoods = [{ name: 'Nana banana bread', serving: '1 slice', calories: 180, protein: 3, carbs: 30, fat: 6 }, { name: 'Homemade chicken and vegetable chili', serving: '1 large bowl (about 2 cups)', calories: 1420, protein: 33, carbs: 30, fat: 12 }, { name: 'Granola', serving: '45 g', calories: 210, protein: 5, carbs: 30, fat: 8 }];
// Every row of the top sheet with a small button and a plus button: are the two on one line, inside the row, words whole, numbers with "kcal"?
const rows = (p) => p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const out = { n: 0, apart: 0, split: 0, unit: 0, wide: 0, under: 0, small: 0, first: '' };
  const rects = (node, a, z) => { const r = document.createRange(); r.setStart(node, a); r.setEnd(node, z); return [...r.getClientRects()].filter((q) => q.width > 0); };
  for (const row of sh.querySelectorAll('.list-item')) { const plus = row.querySelector('button.fab-add'), ic = row.querySelector('button.icon-btn'); if (!plus || !ic) continue; out.n++;
    const rr = row.getBoundingClientRect(), pr = plus.getBoundingClientRect(), ir = ic.getBoundingClientRect();
    if (pr.right > rr.right + 1 || ir.left < rr.left - 1) out.wide++;
    if (pr.width < 44 || pr.height < 44 || ir.width < 44 || ir.height < 44) out.small++;
    const mid = ir.top + ir.height / 2; if (mid < pr.top || mid > pr.bottom || ir.right > pr.left + 1) { out.apart++; out.first = out.first || row.textContent; }
    const name = row.querySelector('.grow').getBoundingClientRect(); if (pr.top >= name.bottom - 1) out.under++;
    const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const s = n.textContent;
      for (const m of s.matchAll(/[^\s\u00a0]+/g)) { const q = rects(n, m.index, m.index + m[0].length); if (new Set(q.map((x) => Math.round(x.top))).size > 1) { out.split++; out.first = out.first || m[0]; } }
      for (const m of s.matchAll(/(\d+)[\s\u00a0]kcal/g)) { const q = rects(n, m.index, m.index + m[0].length); if (new Set(q.map((x) => Math.round(x.top))).size > 1) { out.unit++; out.first = out.first || s; } } } }
  return out; });
const good = (r) => r.apart === 0 && r.split === 0 && r.unit === 0 && r.wide === 0 && r.small === 0;
const say = (r) => `${r.n} rows: ${r.apart} with the two buttons apart, ${r.split} split words, ${r.unit} numbers away from "kcal", ${r.wide} too wide, ${r.small} with a small button; "${r.first}"`;
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const open = async () => { const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 }); if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
    await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
    await p.getByRole('button', { name: 'Add food to Breakfast' }).tap(); await p.waitForTimeout(600); return p; };
  let p = await open();
  // Search tab, nothing typed: My foods
  let r = await rows(p); ok(r.n === 3 && good(r), `${tag}: My foods: ${say(r)}`);
  if (zoom === 1) ok(r.under === 0, `${tag}: My foods: at normal text the pencil and plus stay beside the name (${r.under} under it)`);
  await p.getByRole('button', { name: 'Edit Granola' }).tap(); await p.waitForTimeout(500);
  ok(await p.locator('.sheet').last().getByText('Delete from My foods').count() > 0, `${tag}: My foods: the pencil still opens "Edit My food"`);
  await p.context().close();
  p = await open(); await p.getByRole('button', { name: 'Log Granola' }).tap(); await p.waitForTimeout(500);
  ok(await p.locator('.sheet').last().getByText(/Granola/).count() > 0, `${tag}: My foods: the plus still opens that food`);
  await p.context().close();
  // Meals tab
  p = await open(); await p.locator('.sheet .seg button', { hasText: 'Meals' }).tap(); await p.waitForTimeout(500);
  r = await rows(p); ok(r.n === 3 && good(r), `${tag}: Meals tab: ${say(r)}`);
  if (zoom === 1) ok(r.under === 0, `${tag}: Meals tab: at normal text the bin and plus stay beside the name (${r.under} under it)`);
  const links = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const a = [...sh.querySelectorAll('button.link')].filter((x) => /Add just half|How to make it/.test(x.textContent)).map((x) => { const q = x.getBoundingClientRect(); return { t: x.textContent, l: q.left, r: q.right, top: q.top, h: q.height, in: q.right <= sh.getBoundingClientRect().right - 16 }; });
    const half = a[a.length - 2], how = a[a.length - 1]; return { n: a.length, h: Math.min(...a.map((x) => x.h)), in: a.every((x) => x.in), same: Math.abs(half.top - how.top) < 4, gap: how.l - half.r, below: how.top >= half.top + half.h - 1 }; });
  ok(links.n === 4 && links.h >= 48 && links.in, `${tag}: Meals tab: three "Add just half" and one "How to make it", each 48 px tall and inside the card (${JSON.stringify(links)})`);
  ok(links.same ? links.gap >= 12 : links.below, `${tag}: Meals tab: "Add just half" and "How to make it" do not touch (${links.same ? 'gap ' + Math.round(links.gap) + ' px' : 'one under the other'})`);
  await p.getByRole('button', { name: 'Add half of Tuna sandwich' }).tap(); await p.waitForTimeout(500);
  const d = await data(p); const got = Object.values(d.diary).flatMap((x) => x.breakfast || []).find((x) => x.name === 'Tuna');
  ok(got && got.qty === 0.5, `${tag}: Meals tab: "Add just half" still adds half (${got && got.qty})`);
  await p.context().close();
  // Manual tab
  p = await open(); await p.locator('.sheet .seg button', { hasText: 'Manual' }).tap(); await p.waitForTimeout(500);
  const box = await p.locator('#keep-myfood').boundingBox(); const lab = await p.locator('#keep-myfood').locator('xpath=..').boundingBox();
  ok(box && Math.round(box.width) === 24 && Math.round(box.height) === 24 && lab.height >= 48, `${tag}: Manual tab: the "Keep in My foods" tick box is 24 px by 24 px (${box && Math.round(box.width)} x ${box && Math.round(box.height)})`);
  await p.locator('#keep-myfood').locator('xpath=..').tap(); await p.waitForTimeout(200);
  ok(!(await p.locator('#keep-myfood').isChecked()), `${tag}: Manual tab: tapping the words still unticks the box`);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `${bad} FAILED` : 'polishtabs: ALL PASS'); process.exit(bad ? 1 : 0);
