// Plan step 3 (appearance), first pass: small phones and big text.
// (1) The four Add food tabs sit in one row when they fit and two by two when they do not; no tab is left alone on a row.
// (2) Home, rest day: "Build a workout" and "My workouts" keep room around their words (they stack when side by side is too tight).
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5662; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.onboarded = true;
const tab = async (p, name) => { await p.getByRole('button', { name: new RegExp('^' + name) }).last().tap(); await p.waitForTimeout(400); };
for (const [width, zoom, rows] of [[320, 1, 2], [320, 1.6, 2], [375, 1.3, 2], [390, 1, 1], [430, 1.6, 2]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  // (2) Home
  await tab(p, 'Home');
  const btns = await p.evaluate(() => ['Build a workout', 'My workouts'].map((t) => {
    const el = [...document.querySelectorAll('.screen button')].find((x) => x.textContent.trim() === t); if (!el) return null;
    const bb = el.getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(el); const q = [...r.getClientRects()];
    return { t, h: bb.height, left: Math.min(...q.map((x) => x.left)) - bb.left, right: bb.right - Math.max(...q.map((x) => x.right)), in: bb.left >= 0 && bb.right <= innerWidth };
  }));
  for (const x of btns) {
    ok(x, `${tag}: the rest day buttons are on Home`); if (!x) continue;
    ok(x.h >= 48 && x.in, `${tag}: "${x.t}" is 48 px or taller and on the screen (${Math.round(x.h)})`);
    ok(x.left >= 8 && x.right >= 8, `${tag}: "${x.t}" has room around its words (${Math.round(x.left)} and ${Math.round(x.right)} px)`);
  }
  // (1) Add food
  await tab(p, 'Nutrition');
  await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(500);
  const seg = await p.evaluate(() => { const bs = [...document.querySelectorAll('.sheet .seg button')]; const by = {}; for (const x of bs) { const t = Math.round(x.getBoundingClientRect().top); by[t] = (by[t] || 0) + 1; }
    return { n: bs.length, rows: Object.values(by), h: Math.min(...bs.map((x) => x.getBoundingClientRect().height)), in: bs.every((x) => x.getBoundingClientRect().right <= innerWidth && x.scrollWidth <= x.clientWidth + 1), same: new Set(bs.map((x) => Math.round(x.getBoundingClientRect().width))).size === 1 }; });
  ok(seg.n === 4, `${tag}: Add food has its four tabs`);
  ok(seg.rows.length === rows && seg.rows.every((n) => n === 4 / rows), `${tag}: the tabs sit ${rows === 1 ? 'in one row' : 'two by two'} (${seg.rows.join(' + ')})`);
  ok(seg.h >= 48 && seg.in && seg.same, `${tag}: every tab is 48 px tall or more, shows its whole word and is the same width`);
  await p.getByRole('tab', { name: 'Manual' }).tap(); await p.waitForTimeout(300);
  ok(await p.locator('.sheet .seg button.on').innerText() === 'Manual', `${tag}: the Manual tab still opens`);
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'polish320 OK'); process.exit(bad ? 1 : 0);
