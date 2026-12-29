// Plan step 3 (appearance), pass 53 (2026-12-29). Same-pose photos and "Compare two photos" (E3.1, E3.2) and the measurements card (E3.3), on small phones and at large text.
// (1) Progress photos: the date on each picture is on one line ("Nov 3/0" at 320 px with the largest text). (2) Compare two photos: the Then and Now date boxes show the whole date
// ("No…" at 320 px with the largest text): they stack when two do not fit. (3) The slider is 48 px tall to grab. (4) Measurements: the number and its change stay side by side on every row.
import { chromium, serve, openApp, richSeed, data, NOW, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5703; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => (z === 1 ? null : p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, z));
const P = (id, n, pose) => ({ id, date: ds(n), note: '', pose });
for (const [width, zoom, dark] of [[320, 1], [320, 1.3], [320, 1.6], [320, 1.6, true], [375, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%${dark ? ' dark' : ''}`;
  const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.settings.levelSeen = 9; s.profile.units = 'imperial';
  s.photos = [P('f1', 60, 'front'), P('f2', 30, 'front'), P('f3', 3, 'front'), P('s1', 20, 'side'), P('s2', 2, 'side'), { id: 'o1', date: ds(80), note: '' }];
  s.measurements = [{ id: 'a', date: ds(60), waist: 80, hips: 95.5, chest: 101.2, shoulders: 118, armL: 31, armR: 31.5, thigh: 55, calf: 36, arm: 30 }, { id: 'c', date: ds(1), waist: 77, hips: 94, chest: 103.3, shoulders: 121, armL: 32.4, armR: 32.6, thigh: 56.5, calf: 36.8 }];
  const p = await openApp(b, PORT, s, { errs, width, scale: 1, dark: !!dark, path: '/#progress' }); await zoomTo(p, zoom); await p.locator('[data-testid=measures]').waitFor(); await p.waitForTimeout(300);
  // (4) measurements
  const m = await p.evaluate(() => { const card = document.querySelector('[data-testid=measures]'), c = card.getBoundingClientRect(); return [...card.querySelectorAll('[data-m]')].map((r) => { const n = r.querySelector('.grow'), v = r.querySelector('b'), t = r.querySelector('.tag');
    const nr = n.getBoundingClientRect(), vr = v.getBoundingClientRect(), tr = t && t.getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(v);
    return { k: r.dataset.m, h: r.getBoundingClientRect().height, one: new Set([...rg.getClientRects()].map((q) => Math.round(q.top / 4))).size === 1, same: !tr || Math.abs((tr.top + tr.bottom) / 2 - (vr.top + vr.bottom) / 2) < 6, in: (tr || vr).right <= c.right + 0.5 && nr.left >= c.left, end: c.right - (tr || vr).right, clash: nr.right > vr.left + 0.5 && nr.bottom > vr.top + 2 && vr.bottom > nr.top + 2 }; }); });
  ok(m.length === 9, `${tag}: nine measurement rows (${m.length})`);
  for (const r of m) ok(r.one && r.same && r.in && !r.clash && r.h >= 48 && r.end < 40, `${tag}: ${r.k}: the number is whole, beside its change, at the right, inside the card (${JSON.stringify(r)})`);
  await p.locator('[data-testid=measures] [data-m=hips]').click(); await p.waitForTimeout(200);
  ok(await p.locator('[data-testid=measures] [data-m=hips]').getAttribute('aria-pressed') === 'true' && /Hips: change since/.test(await p.locator('[data-testid=measures]').innerText()), `${tag}: tapping a row still shows its chart`);
  if (process.env.SHOTS) await p.locator('[data-testid=measures]').screenshot({ path: `${process.env.SHOTS}/m-${width}-${zoom}${dark ? 'd' : ''}.png` });
  // (1) photo dates
  const g = await p.evaluate(() => [...document.querySelectorAll('.photo-grid .ph')].map((t) => { const sp = t.querySelector('span'), a = t.getBoundingClientRect(), r = sp.getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(sp);
    return { t: sp.textContent, one: rg.getClientRects().length === 1, in: r.left >= a.left && r.right <= a.right + 0.5, fs: parseFloat(getComputedStyle(sp).fontSize) }; }));
  ok(g.length === 6 && g.every((x) => x.one && x.in && x.fs >= 12), `${tag}: every photo's date is on one line, inside its picture (${JSON.stringify(g.filter((x) => !x.one || !x.in || x.fs < 12))})`);
  if (process.env.SHOTS) await p.locator('.photo-grid').screenshot({ path: `${process.env.SHOTS}/g-${width}-${zoom}${dark ? 'd' : ''}.png` });
  // (2) (3) compare
  await p.getByRole('button', { name: 'Compare two photos' }).click(); const box = p.locator('[data-testid=photo-compare]'); await box.waitFor(); await p.waitForTimeout(300);
  const sel = () => p.evaluate(() => { const card = document.querySelector('[data-testid=photo-compare]'), c = card.getBoundingClientRect(); const cv = document.createElement('canvas').getContext('2d');
    return [...card.querySelectorAll('select')].map((el) => { const cs = getComputedStyle(el), r = el.getBoundingClientRect(); cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; let need = 0; for (const o of el.options) need = Math.max(need, cv.measureText(o.textContent).width);
      return { need: Math.round(need), room: Math.round(r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4), h: r.height, in: r.left >= c.left && r.right <= c.right + 0.5, top: Math.round(r.top) }; }); });
  const q = await sel();
  ok(q.length === 2 && q.every((x) => x.need <= x.room && x.in && x.h >= 48), `${tag}: the Then and Now boxes show the whole date (${JSON.stringify(q)})`);
  if (width >= 375 && zoom === 1) ok(q[0].top === q[1].top, `${tag}: Then and Now are side by side when they fit`);
  if (process.env.SHOTS) await box.screenshot({ path: `${process.env.SHOTS}/c-${width}-${zoom}${dark ? 'd' : ''}.png` });
  await box.locator('select').first().selectOption('f1'); ok(await box.locator('select').first().inputValue() === 'f1', `${tag}: another date can still be picked`);
  await box.getByRole('button', { name: 'Slider' }).click(); await p.waitForTimeout(200);
  const r = await p.evaluate(() => { const el = document.querySelector('[data-testid=photo-compare] input[type=range]'), r = el.getBoundingClientRect(), c = el.closest('.card').getBoundingClientRect(); return { h: r.height, in: r.left >= c.left && r.right <= c.right + 0.5 }; });
  ok(r.h >= 48 && r.in, `${tag}: the slider is 48 px tall, inside the card (${r.h})`);
  await box.locator('input[type=range]').fill('20'); ok(/80%/.test(await box.locator('.slide-top').getAttribute('style')), `${tag}: the slider still moves the picture`);
  if (process.env.SHOTS) await box.screenshot({ path: `${process.env.SHOTS}/s-${width}-${zoom}${dark ? 'd' : ''}.png` });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `${tag}: Progress has no sideways scroll`);
  ok((await data(p)).photos.length === 6, `${tag}: stored photos untouched`);
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? `FAILED (${bad})` : 'polishphotos ok'); process.exit(bad ? 1 : 0);
