// Plan step 3 (appearance), thirty-first pass (2026-12-22). Two more side-by-side button pairs in Nutrition:
// "Keep it" / "Yes, delete" (Edit My food) and "Remove" / "Save" (a food in the diary). Each button's words stay on one line
// with air beside them; the pair stays side by side while both fit, otherwise it stacks.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5684; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.badgesSeen = ['x']; seed.myFoods = [{ name: 'Granola', serving: '45 g', calories: 210, protein: 5, carbs: 30, fat: 8 }];
// the last two-button row of the top sheet
const pair = (p) => p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop();
  const g = [...sh.querySelectorAll('.grid2')].filter((x) => x.children.length === 2 && [...x.children].every((c) => c.matches('button.btn'))).pop(); if (!g) return null;
  const gr = g.getBoundingClientRect();
  return { row: Math.round(gr.width), side: document.documentElement.scrollWidth > innerWidth + 1, btns: [...g.children].map((bt) => { const tops = new Set(); let l = 1e9, r = 0;
    const w = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 0) { tops.add(Math.round(q.top / 4)); l = Math.min(l, q.left); r = Math.max(r, q.right); } }
    const br = bt.getBoundingClientRect();
    return { t: bt.innerText.trim(), lines: tops.size, air: Math.round(Math.min(l - br.left, br.right - r)), w: Math.round(br.width), h: Math.round(br.height), top: Math.round(br.top), inside: br.left >= gr.left - 1 && br.right <= gr.right + 1 }; }) }; });
const check = (tag, what, r, names, zoom) => {
  ok(r && r.btns.length === 2 && r.btns[0].t === names[0] && r.btns[1].t === names[1], `${tag}: ${what}: the two buttons are there (${r && r.btns.map((x) => x.t).join(' / ')})`); if (!r) return;
  const [a, z] = r.btns, say = r.btns.map((x) => `${x.t}: ${x.lines} line(s), ${x.air} px air, ${x.w}x${x.h}`).join('; ');
  ok(a.lines === 1 && z.lines === 1, `${tag}: ${what}: each button's words are on one line (${say})`);
  ok(a.air >= 8 && z.air >= 8, `${tag}: ${what}: 8 px of air or more beside the words (${say})`);
  ok(a.h >= 48 && z.h >= 48, `${tag}: ${what}: both are 48 px tall or more (${say})`);
  ok(a.inside && z.inside && !r.side, `${tag}: ${what}: both stay inside the row, no sideways scroll`);
  if (a.top === z.top) { ok(Math.abs(a.w + z.w + 12 - r.row) <= 2, `${tag}: ${what}: side by side they fill the row (${a.w} + ${z.w} of ${r.row})`);
    if (zoom === 1) ok(Math.abs(a.w - z.w) <= 1, `${tag}: ${what}: at normal text the two are the same width (${a.w}, ${z.w})`); }
  else ok(Math.abs(a.w - r.row) <= 1 && Math.abs(z.w - r.row) <= 1, `${tag}: ${what}: stacked, each is the full width (${a.w}, ${z.w} of ${r.row})`);
};
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const open = async () => { const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1, height: 1500 });
    if (zoom !== 1) await p.evaluate((x) => { document.documentElement.style.fontSize = (17 * x) + 'px'; }, zoom);
    await p.getByRole('button', { name: /^Nutrition/ }).last().click(); await p.waitForTimeout(400); return p; };
  // a food in the diary: Remove / Save
  let p = await open();
  await p.locator('main .card button.list-item, #app .card button.list-item').first().click(); await p.waitForTimeout(500);
  check(tag, 'a food in the diary', await pair(p), ['Remove', 'Save'], zoom);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/item-${width}-${zoom}.png` });
  await p.context().close();
  // Edit My food: Keep it / Yes, delete
  p = await open();
  await p.getByRole('button', { name: 'Add food to Breakfast' }).click(); await p.waitForTimeout(600);
  await p.getByRole('button', { name: 'Edit Granola' }).click(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: 'Delete from My foods' }).click(); await p.waitForTimeout(300);
  check(tag, 'Edit My food', await pair(p), ['Keep it', 'Yes, delete'], zoom);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/myf-${width}-${zoom}.png` });
  if (width === 320 && zoom === 1.6) { // the buttons still work
    await p.getByRole('button', { name: 'Keep it' }).click(); await p.waitForTimeout(200);
    ok(await p.getByRole('button', { name: 'Delete from My foods' }).count() === 1, `${tag}: "Keep it" puts the delete link back`);
    await p.getByRole('button', { name: 'Delete from My foods' }).click(); await p.getByRole('button', { name: 'Yes, delete' }).click(); await p.waitForTimeout(400);
    ok(await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).myFoods.length) === 0, `${tag}: "Yes, delete" deletes the My food`); }
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `${bad} FAILED` : 'polishpairs2: ALL PASS'); process.exit(bad ? 1 : 0);
