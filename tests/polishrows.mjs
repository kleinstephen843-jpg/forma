// Plan step 3 (appearance), sixteenth pass (2026-12-17): food rows on small phones and at large text.
// (1) In Fresh light snacks, Protein ideas and Add food (search, saved meals) a row's number and its plus button stay side by side;
//     when they do not fit next to the name they move under it together (never the plus alone on a row of its own).
// (2) No food name is split in the middle of a word ("Blackberrie" / "s").  (3) A number stays on the line of its unit
//     ("120 kcal", "33 g protein", "28g carbs").
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5669; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW);
seed.savedMeals = [{ id: 'm1', name: 'My usual breakfast with oatmeal and berries', createdAt: 1, items: [{ name: 'Oatmeal', serving: '1 cup', qty: 1, base: { calories: 160, protein: 6, carbs: 28, fat: 3 } }, { name: 'Blueberries', serving: '1 cup', qty: 1, base: { calories: 84, protein: 1, carbs: 21, fat: 0 } }] }];
// Every row of the top sheet that ends in a plus: is the number beside the plus, are all words whole, do numbers sit with their units?
const rows = (p) => p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const out = { n: 0, apart: 0, split: 0, unit: 0, wide: 0, under: 0, first: '' };
  const rects = (node, a, z) => { const r = document.createRange(); r.setStart(node, a); r.setEnd(node, z); return [...r.getClientRects()].filter((q) => q.width > 0); };
  for (const row of sh.querySelectorAll('.list-item')) { const plus = row.querySelector('span.fab-add'); if (!plus) continue; out.n++;
    const rr = row.getBoundingClientRect(), pr = plus.getBoundingClientRect(), num = row.querySelector('b');
    if (pr.right > rr.right + 1 || pr.left < rr.left - 1) out.wide++;
    if (num) { const nr = num.getBoundingClientRect(); const mid = nr.top + nr.height / 2; if (mid < pr.top || mid > pr.bottom) { out.apart++; out.first = out.first || row.textContent; } if (nr.height > parseFloat(getComputedStyle(num).fontSize) * 1.9) out.unit++; }
    const name = row.querySelector('.grow').getBoundingClientRect(); if (pr.top >= name.bottom - 1) out.under++;
    const w = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const s = n.textContent;
      for (const m of s.matchAll(/[^\s\u00a0]+/g)) { const q = rects(n, m.index, m.index + m[0].length); if (new Set(q.map((x) => Math.round(x.top))).size > 1) { out.split++; out.first = out.first || m[0]; } }
      for (const m of s.matchAll(/(\d+)[\s\u00a0]?(kcal|g)(?:[\s\u00a0](protein))?/g)) { const q = rects(n, m.index, m.index + m[0].length); if (new Set(q.map((x) => Math.round(x.top))).size > 1) { out.unit++; out.first = out.first || s; } } } }
  return out; });
const good = (r) => r.apart === 0 && r.split === 0 && r.unit === 0 && r.wide === 0;
const say = (r) => `${r.n} rows: ${r.apart} with number and plus apart, ${r.split} split words, ${r.unit} numbers away from their unit, ${r.wide} too wide; "${r.first}"`;
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const open = async () => { const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 }); if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
    await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400); return p; };
  let p = await open();
  // the meal cards on the Nutrition tab: "28g carbs" stays in one piece
  const macro = await p.evaluate(() => { let n = 0, apart = 0; for (const el of document.querySelectorAll('.card .tiny')) { if (!/g.carbs/.test(el.textContent)) continue; n++; const t = el.firstChild; const s = t.textContent;
    for (const m of s.matchAll(/\d+g.(protein|carbs|fat)/g)) { const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length); if (new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1) apart++; } } return { n, apart }; });
  ok(macro.n === 2 && macro.apart === 0, `${tag}: Nutrition: each meal's "6g protein · 28g carbs · 3g fat" keeps every number with its word (${macro.n} lines, ${macro.apart} apart)`);
  await p.getByText('Fresh, light snacks').first().tap(); await p.waitForTimeout(600);
  let r = await rows(p); ok(r.n >= 20 && good(r), `${tag}: Fresh, light snacks: ${say(r)}`);
  if (zoom === 1) ok(r.under === 0, `${tag}: Fresh, light snacks: at normal text the number and plus stay beside the name (${r.under} under it)`);
  await p.locator('.sheet .list-item').first().tap(); await p.waitForTimeout(500);
  ok(await p.locator('.sheet').last().getByText(/Apple, large/).count() > 0, `${tag}: Fresh, light snacks: tapping a row opens that food`);
  await p.context().close();
  p = await open(); await p.getByText('Protein ideas').first().tap(); await p.waitForTimeout(600);
  r = await rows(p); ok(r.n >= 20 && good(r), `${tag}: Protein ideas: ${say(r)}`);
  await p.context().close();
  p = await open(); await p.getByRole('button', { name: 'Add food to Breakfast' }).tap(); await p.waitForTimeout(600);
  r = await rows(p); ok(r.n >= 1 && good(r), `${tag}: Add food, the saved meal: ${say(r)}`);
  await p.getByLabel('Search foods').fill('chicken'); await p.waitForTimeout(700);
  r = await rows(p); ok(r.n >= 10 && good(r), `${tag}: Add food, search "chicken": ${say(r)}`);
  await p.getByLabel('Search foods').fill('blackberries'); await p.waitForTimeout(700);
  r = await rows(p); ok(r.n >= 1 && good(r), `${tag}: Add food, search "blackberries": ${say(r)}`);
  await p.locator('.sheet .list-item').first().tap(); await p.waitForTimeout(500);
  ok(await p.locator('.sheet').last().getByText(/lackberr/).count() > 0, `${tag}: Add food: tapping a result opens that food`);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `${bad} FAILED` : 'polishrows: ALL PASS'); process.exit(bad ? 1 : 0);
