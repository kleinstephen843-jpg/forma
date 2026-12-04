// B7: iPhone specifics. Safe areas (notch + home bar), keyboard-open height, sheet scrolling, no sideways scroll, dvh.
// Runs in Chromium; run again in WebKit with: FORMA_BROWSER=webkit node --import ./tests/lib/webkit-preload.mjs tests/b7.mjs
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
import { serve, richSeed, emptySeed, openApp } from './lib/seed.mjs';
const srv = await serve(5471); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ✓', m); };
const tab = async (p, n) => { await p.getByText(n, { exact: true }).last().evaluate((e) => (e.closest('button') || e).click()); await p.waitForTimeout(400); };
try {
  // 1. static: no 100vh anywhere in css/js (iOS Safari's 100vh is taller than the visible page)
  const files = ['css/app.css', ...fs.readdirSync('js').filter((f) => f.endsWith('.js')).map((f) => 'js/' + f)];
  const vh = files.filter((f) => /100vh/.test(fs.readFileSync(f, 'utf8')));
  ok(vh.length === 0, '100vh is not used (' + vh.join(',') + ')');
  const html = fs.readFileSync('index.html', 'utf8');
  ok(/viewport-fit=cover/.test(html), 'viewport-fit=cover set');
  ok(/apple-mobile-web-app-capable/.test(html), 'standalone meta present');

  // 2. safe areas: pretend the phone has a notch (47) and a home bar (34)
  const p = await openApp(b, 5471, richSeed(), { errs }); p.setDefaultTimeout(8000);
  await p.addStyleTag({ content: ':root{--safe-t:47px !important;--safe-b:34px !important}' });
  await p.waitForTimeout(200);
  const m = await p.evaluate(() => {
    const nav = document.querySelector('nav, .tabbar'); const r = nav.getBoundingClientRect();
    const btns = [...nav.querySelectorAll('button, a')].map((x) => x.getBoundingClientRect());
    const main = document.querySelector('.screen');
    return { navBottom: r.bottom, vh: innerHeight, navH: r.height, btnMaxBottom: Math.max(...btns.map((x) => x.bottom)), btnMinH: Math.min(...btns.map((x) => x.height)), top: parseFloat(getComputedStyle(main).paddingTop) };
  });
  ok(Math.abs(m.navBottom - m.vh) < 2, 'tab bar sits on the bottom edge');
  ok(m.btnMaxBottom <= m.vh - 30, `tab buttons stay above the home bar (bottom ${Math.round(m.btnMaxBottom)} of ${m.vh})`);
  ok(m.btnMinH >= 44, 'tab buttons at least 44 px tall (' + Math.round(m.btnMinH) + ')');
  ok(m.top >= 47 + 10, 'page top padding clears the notch (' + m.top + ')');

  // 3. sheet: Save/last button clears the home bar, background page does not scroll, text field visible with keyboard-sized viewport
  await tab(p, 'Nutrition');
  await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(500);
  const sh = await p.evaluate(() => { const s = document.querySelector('.sheet'); const cs = getComputedStyle(s); return { oc: cs.overscrollBehaviorY, pb: parseFloat(cs.paddingBottom), ov: cs.overflowY, mh: s.getBoundingClientRect().height }; });
  ok(/contain|none/.test(sh.oc), 'sheet contains overscroll (' + sh.oc + ')');
  ok(sh.pb >= 24 + 30, 'sheet bottom padding clears the home bar (' + sh.pb + ')');
  ok(sh.ov === 'auto' || sh.ov === 'scroll', 'sheet scrolls itself');
  await p.setViewportSize({ width: 390, height: 460 }); await p.waitForTimeout(300); // on-screen keyboard open
  const inp = p.getByPlaceholder(/Search foods/); await inp.click(); await inp.fill('ban'); await p.waitForTimeout(500);
  const box = await inp.boundingBox();
  ok(box && box.y >= 0 && box.y + box.height <= 460, 'search field visible with keyboard-sized screen (y ' + Math.round(box?.y) + ')');
  const sbox = await p.evaluate(() => { const r = document.querySelector('.sheet').getBoundingClientRect(); return { t: r.top, b: r.bottom }; });
  ok(sbox.t >= 0 && sbox.b <= 461, 'sheet fits inside the short screen');
  const y0 = await p.evaluate(() => scrollY);
  await p.evaluate(() => { document.querySelector('.sheet').scrollTop = 99999; }); await p.waitForTimeout(300); // (mobile WebKit has no mouse wheel)
  ok(await p.evaluate(() => scrollY) === y0, 'page behind the sheet did not scroll');
  await p.setViewportSize({ width: 390, height: 844 });

  // 4. no sideways scroll on any tab, with a rich profile and a brand-new one
  for (const [name, seed] of [['rich', richSeed()], ['new', emptySeed()]]) {
    const q = await openApp(b, 5471, seed, { errs }); q.setDefaultTimeout(6000);
    for (const t of ['Home', 'Workouts', 'Nutrition', 'Progress', 'Profile']) {
      if (name === 'new' && !(await q.getByText(t, { exact: true }).count())) continue;
      await tab(q, t).catch(() => {});
      const w = await q.evaluate(() => ({ s: document.documentElement.scrollWidth, c: document.documentElement.clientWidth }));
      ok(w.s <= w.c + 1, `${name}/${t}: no sideways scroll (${w.s}/${w.c})`);
    }
    await q.context().close();
  }
} finally { await b.close(); srv.close?.(); }
const real = errs.filter((e) => !/workers\.dev|Failed to load resource/.test(e));
ok(real.length === 0, 'zero console errors ' + real.join(' | '));
console.log(bad ? bad + ' FAILED' : 'b7 ok'); process.exit(bad ? 1 : 0);
