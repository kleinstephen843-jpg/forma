import { readFileSync } from 'node:fs';
import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
// E7.1: a look per track. html[data-track], Gentle untouched, hero text contrast >= 4.5 in light + dark, no sideways scroll.
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const css = readFileSync('css/app.css', 'utf8');
ok(!/data-track=["']gentle["']/.test(css), 'no CSS rule for Gentle (it stays exactly as it was)');
const srv = await serve(5501); const b = await chromium.launch(); const errs = [];
const lum = ([r, g, bl]) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl); };
const rgb = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
let base;
for (const dark of [false, true]) for (const track of ['gentle', 'lockin', 'lift', 'prep']) {
  const seed = richSeed(); if (track !== 'gentle') seed.profile.track = track; else delete seed.profile.track;
  const p = await openApp(b, 5501, seed, { errs, dark, width: 375, height: 812, path: '/#profile' }); await p.waitForSelector('nav.tabbar');
  const tag = `${track} ${dark ? 'dark' : 'light'}`;
  ok(await p.evaluate(() => document.documentElement.getAttribute('data-track')) === track, tag + ': data-track set');
  const hero = await p.evaluate(() => { const h = document.querySelector('.hero-card'); if (!h) return null; const cs = getComputedStyle(h); return { bg: cs.backgroundColor, img: cs.backgroundImage, color: cs.color, pad: getComputedStyle(document.querySelector('.card')).padding }; });
  if (hero) {
    const bgc = rgb(hero.bg), fg = rgb(hero.color); const L1 = lum(fg), L2 = lum(bgc); const ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    ok(ratio >= 4.5, `${tag}: hero text contrast ${ratio.toFixed(1)}`);
    if (track === 'gentle' && !dark) base = hero;
    if (track === 'gentle') ok(hero.img.includes('radial-gradient') && hero.bg === 'rgb(26, 26, 26)' && hero.pad === '18px', tag + ': Gentle hero + card unchanged');
    if (track === 'lockin') ok(hero.bg === 'rgb(242, 140, 40)', tag + ': orange hero');
    if (track === 'lift') ok(hero.bg === 'rgb(0, 0, 0)', tag + ': black hero');
    if (track === 'prep') ok(hero.pad === '14px', tag + ': tighter cards');
  } else ok(false, tag + ': hero card exists');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tag + ': no sideways scroll');
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
