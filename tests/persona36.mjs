// KK5 persona 36: "Increase contrast" is on (prefers-contrast: more), light and dark. Every tab: no sideways scroll, no errors,
// and every visible piece of text reaches at least 4.5:1 against what is behind it (7:1 for the plain body text is not asked).
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5436); const b = await chromium.launch();
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
for (const dark of [false, true]) {
  const errs = []; const p = await openApp(b, 5436, richSeed(), { errs, dark });
  await p.emulateMedia({ contrast: 'more', colorScheme: dark ? 'dark' : 'light' });
  for (const t of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Profile']) {
    await p.locator('nav.tabbar').getByText(new RegExp(t, 'i')).first().click(); await p.waitForTimeout(700);
    const low = await p.evaluate(() => {
      const parse = (s) => { const m = s.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; };
      const bgOf = (e) => { let layers = []; for (let n = e; n; n = n.parentElement) { const cs0 = getComputedStyle(n); const gm = cs0.backgroundImage.includes('gradient') && !(parse(cs0.backgroundColor)[3] !== 0 && cs0.backgroundColor !== 'rgba(0, 0, 0, 0)') && cs0.backgroundImage.match(/rgba?\([^)]*\)/); const c = gm ? parse(gm[0]) : parse(cs0.backgroundColor); if (c.length > 3 ? c[3] > 0 : true) layers.push(c); if (c[3] === undefined || c[3] >= 1) break; } let r = [255, 255, 255]; if (!layers.length || (layers[layers.length-1][3] !== undefined && layers[layers.length-1][3] < 1)) r = [getComputedStyle(document.documentElement).backgroundColor ? parse(getComputedStyle(document.body).backgroundColor).slice(0,3) : r][0]; for (const c of layers.reverse()) { const a = c[3] === undefined ? 1 : c[3]; r = r.map((v, i) => c[i] * a + v * (1 - a)); } return r; };
      const out = []; const seen = new Set();
      for (const e of document.querySelectorAll('.screen *')) {
        if (e.children.length && ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim(); if (!own || e.closest('button:disabled,[aria-disabled="true"]')) continue;
        const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight * 3) continue;
        const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.display === 'none') continue;
        const fg = parse(cs.color); const bg = bgOf(e); const a = fg[3] === undefined ? 1 : fg[3]; const f = fg.slice(0, 3).map((v, i) => v * a + bg[i] * (1 - a));
        const L = (c) => { const g = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * g(c[0]) + 0.7152 * g(c[1]) + 0.0722 * g(c[2]); };
        const a1 = L(f), a2 = L(bg); const ratio = (Math.max(a1, a2) + 0.05) / (Math.min(a1, a2) + 0.05);
        const key = own.slice(0, 30); if (ratio < 4.5 && !seen.has(key)) { seen.add(key); out.push(ratio.toFixed(2) + ' ' + key + ' [' + e.className + ']'); }
      } return out; });
    ok(!low.length, `${dark ? 'dark' : 'light'} ${t}: text contrast >= 4.5` + (low.length ? ' :: ' + low.slice(0, 6).join(' | ') : ''));
    ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${dark ? 'dark' : 'light'} ${t}: no sideways scroll`);
    await p.screenshot({ path: `/tmp/s/p36-${dark ? 'd' : 'l'}-${t}.png` });
  }
  ok(!errs.length, 'no console errors ' + errs.slice(0, 2).join('|'));
  await p.context().close();
}
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona36 ok'); process.exit(bad ? 1 : 0);
