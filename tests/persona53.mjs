// KK5 persona 53: the phone's light/dark setting flips while the app is open (every tab, and a sheet open).
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5453); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5453, richSeed(), { errs });
const lum = (c) => { const m = c.match(/\d+(\.\d+)?/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
const bg = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor);
const hasTheme = () => p.evaluate(() => document.querySelector('meta[name=theme-color]') && 1);
await p.emulateMedia({ colorScheme: 'light' }); await p.waitForTimeout(300);
ok(lum(await bg()) > 0.8, 'light background is light');
for (const tab of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Profile']) {
  await p.emulateMedia({ colorScheme: 'light' });
  await p.getByRole('button', { name: new RegExp('^' + tab) }).last().tap(); await p.waitForTimeout(500);
  await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(300);
  ok(lum(await bg()) < 0.2, tab + ': flips to dark without reload');
  await p.screenshot({ path: `/tmp/s/p53-${tab}-dark.png` });
  // every visible text node must contrast with its own background (cheap check: no element whose text colour equals the card colour)
  const same = await p.evaluate(() => { let n = 0; for (const e of document.querySelectorAll('h1,h2,h3,p,button,span,div')) { if (!e.childNodes.length || ![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())) continue; const cs = getComputedStyle(e); let bgc = cs.backgroundColor, a = e; while (a && /rgba\(0, 0, 0, 0\)|transparent/.test(bgc)) { a = a.parentElement; if (!a) break; bgc = getComputedStyle(a).backgroundColor; } if (bgc && cs.color === bgc) n++; } return n; });
  ok(same === 0, tab + ' dark: no text same colour as its background (' + same + ')');
}
// a sheet open while the setting flips
await p.emulateMedia({ colorScheme: 'light' });
await p.getByRole('button', { name: /^Progress/ }).last().tap(); await p.waitForTimeout(400);
await p.locator('#goal-btn').scrollIntoViewIfNeeded(); await p.locator('#goal-btn').tap(); await p.waitForTimeout(400);
await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(300);
const sheetBg = await p.locator('.sheet').first().evaluate((e) => getComputedStyle(e).backgroundColor);
ok(lum(sheetBg) < 0.3, 'open sheet turns dark too: ' + sheetBg);
await p.screenshot({ path: '/tmp/s/p53-sheet.png' });
const x = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).profile.name); ok(!!x, 'data untouched');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona53 ok'); process.exit(bad ? 1 : 0);
