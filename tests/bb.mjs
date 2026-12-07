// BB1/BB2: Home backup card (L14) and Premium price boxes (L20) at 320 px and 160% text, light and dark.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
import { bigCheck } from './lib/bigcheck.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5641; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
for (const dark of [false, true]) for (const width of [320, 390]) for (const zoom of [1, 1.6]) {
  const seed = richSeed(NOW); seed.settings.onboarded = true; delete seed.settings.lastBackup;
  const p = await openApp(b, PORT, seed, { errs, dark, width, scale: 1 });
  await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  const tag = `${width}px ${zoom * 100}% ${dark ? 'dark' : 'light'}`;
  await p.waitForTimeout(300);
  const card = p.locator('.card.peach:has-text("Back up your progress")');
  if (await card.count()) {
    const r = await card.evaluate((c) => { const h = c.querySelector('b'); const rects = h.getClientRects(); const w = c.querySelector('div.grow').getBoundingClientRect().width; return { lines: rects.length, w, bh: c.querySelector('button').getBoundingClientRect().height }; });
    ok(r.w > 100, tag + ': backup text column wide enough ' + r.w); ok(r.bh >= 40, tag + ': button tall enough');
    const res = await bigCheck(p); for (const m of res.bad) ok(false, tag + ' home: ' + m);
  }
  await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(300);
  const box = p.locator('.option:has-text("/ year")').first();
  if (await box.count()) {
    const r = await box.evaluate((e) => { const b = e.querySelector('b'); const tg = e.querySelector('.tag'); return { fits: e.scrollWidth <= e.clientWidth + 1, tagLines: tg.getClientRects().length, bLines: b.getClientRects().length > 0 && Math.round(b.getBoundingClientRect().height / parseFloat(getComputedStyle(b).lineHeight)) }; });
    ok(r.fits, tag + ': price box fits'); ok(r.bLines <= 2, tag + ': price in at most two lines');
  }
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED ' + bad : 'bb OK'); process.exit(bad ? 1 : 0);
