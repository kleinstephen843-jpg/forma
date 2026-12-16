// Plan step 3 (appearance), thirteenth pass (2026-12-16).
// (1) Nutrition, Water: the glasses sit four to a row, evenly across the card (was 5 and 3 on a 375 px iPhone, 6 and 2 on a 390 px one).
// (2) Exercise sheet, "Your level": Beginner, Intermediate and Advanced share one row at normal text, also on a 320 px phone.
import { chromium, serve, openApp, richSeed, NOW, ds, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5666; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const open = async (seed, width, zoom, hash) => { const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1, path: '/#' + hash });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom); await p.waitForTimeout(300); return p; };
const rowsOf = (list) => { const m = new Map(); for (const g of list) m.set(g.top, (m.get(g.top) || 0) + 1); return [...m.values()]; };
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1], [390, 1], [430, 1.6]]) for (const glasses of [3, 11]) {
  const tag = `Water, ${glasses} glasses, ${width}px ${Math.round(zoom * 100)}%`;
  const seed = richSeed(NOW); seed.settings.badgesSeen = ['x']; seed.water[ds(0)] = glasses;
  const p = await open(seed, width, zoom, 'nutrition');
  const w = await p.evaluate(() => { const row = document.querySelector('.water-row'); const card = row.closest('.card'); const c = card.getBoundingClientRect(); const pad = parseFloat(getComputedStyle(card).paddingLeft);
    return { left: Math.round(c.left + pad), right: Math.round(c.right - pad), g: [...row.children].map((el) => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top), left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), on: el.classList.contains('on') }; }) }; });
  const rows = rowsOf(w.g); const want = glasses > 8 ? [4, 4, 3] : [4, 4];
  ok(rows.join() === want.join(), `${tag}: four glasses to a row (${rows.join(' and ')})`);
  ok(w.g.every((g) => g.w === 48 && g.h === 48), `${tag}: every glass is 48 px by 48 px`);
  ok(w.g.every((g) => g.left >= w.left - 1 && g.right <= w.right + 1), `${tag}: every glass is inside the card`);
  ok(Math.abs(w.g[0].left - w.left) <= 1 && Math.abs(w.g[3].right - w.right) <= 1, `${tag}: the row runs from one edge of the card to the other (${w.g[0].left}-${w.g[3].right} in ${w.left}-${w.right})`);
  const gaps = [1, 2, 3].map((i) => w.g[i].left - w.g[i - 1].right); ok(Math.max(...gaps) - Math.min(...gaps) <= 1 && gaps[0] >= 5, `${tag}: even gaps between glasses (${gaps.join(', ')})`);
  ok(w.g.filter((g) => g.on).length === glasses, `${tag}: ${glasses} glasses are filled`);
  if (glasses === 3) { await p.locator('.water-row .glass').nth(5).click(); await p.waitForTimeout(200); ok((await data(p)).water[ds(0)] === 6, `${tag}: tapping the sixth glass makes it 6`); }
  if (process.env.SHOTS && glasses === 3) await p.locator('.water-row').evaluate((el) => el.closest('.card').scrollIntoView()).then(() => p.screenshot({ path: `${process.env.SHOTS}/water-${width}-${zoom}.png` }));
  await p.context().close();
}
for (const [width, zoom] of [[320, 1], [375, 1], [390, 1], [320, 1.6]]) {
  const tag = `Your level, ${width}px ${Math.round(zoom * 100)}%`;
  const seed = richSeed(NOW); seed.settings.badgesSeen = ['x'];
  const p = await open(seed, width, zoom, 'workouts');
  await p.locator('.muscle-pills .chip').nth(1).click(); await p.waitForTimeout(400);
  await p.locator('.ex-card').first().click(); await p.waitForTimeout(600);
  const seg = p.locator('.sheet .seg').last(); await seg.scrollIntoViewIfNeeded();
  const t = await seg.evaluate((el) => { const s = el.getBoundingClientRect(); return [...el.children].map((x) => { const r = x.getBoundingClientRect(); const q = document.createRange(); q.selectNodeContents(x); const lines = new Set([...q.getClientRects()].map((y) => Math.round(y.top))).size; const tr = q.getBoundingClientRect();
    return { t: x.textContent, top: Math.round(r.top), h: Math.round(r.height), in: r.left >= s.left && r.right <= s.right + 0.5, whole: tr.left >= r.left && tr.right <= r.right + 0.5, lines }; }); });
  ok(t.length === 3 && t.every((x) => x.h >= 48 && x.in && x.whole && x.lines === 1), `${tag}: each of the three is 48 px tall, whole, inside the strip: ${JSON.stringify(t)}`);
  if (zoom === 1) ok(new Set(t.map((x) => x.top)).size === 1, `${tag}: Beginner, Intermediate and Advanced share one row`);
  await seg.locator('button').nth(1).click(); await p.waitForTimeout(200);
  ok(await seg.locator('button.on').textContent() === 'Intermediate', `${tag}: tapping Intermediate picks it`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/level-${width}-${zoom}.png` });
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishwater OK'); process.exit(bad ? 1 : 0);
