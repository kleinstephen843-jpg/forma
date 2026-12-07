// LB9 parts 1 and 2: the five main tabs and the exercise details sheet at 320, 375, 390 and 430 px wide, at 100%, 130% and 160% text
// (light at every width, dark at 390), someone six weeks in. Uses the shared big-text check: nothing squeezed, clipped,
// split mid-word or scrolling sideways. Rows in QA.md "LB9". SHOTS=dir saves a full-page picture of each.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
import { bigCheck } from './lib/bigcheck.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5631; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS;
const seed = richSeed(NOW); seed.settings.onboarded = true;
const TABS = ['Home', 'Workouts', 'Nutrition', 'Progress', 'Profile'];
const combos = [];
for (const width of [320, 375, 390, 430]) for (const zoom of [1, 1.3, 1.6]) combos.push([width, zoom, false]);
for (const zoom of [1, 1.3, 1.6]) combos.push([390, zoom, true]);
for (const [width, zoom, dark] of combos) {
  const p = await openApp(b, PORT, structuredClone(seed), { errs, dark, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  const look = async (name) => {
    await p.waitForTimeout(350); const tag = `${name} ${width}px ${Math.round(zoom * 100)}% ${dark ? 'dark' : 'light'}`;
    const r = await bigCheck(p); for (const m of r.bad) ok(false, tag + ': ' + m); ok(!r.side, tag + ': no sideways scroll');
    if (shots) await p.screenshot({ path: `${shots}/${name}-${width}-${Math.round(zoom * 100)}-${dark ? 'dark' : 'light'}.png`, fullPage: true });
  };
  for (const t of TABS) { await p.getByRole('button', { name: new RegExp('^' + t) }).last().tap(); await look(t.toLowerCase()); }
  // LB9 part 2: numbers and short labels stay whole (rows L13, L15-L19); the row wraps instead.
  const oneLine = (sel) => p.evaluate((q) => [...document.querySelectorAll(q)].every((e) => e.getClientRects().length <= 1 && e.clientHeight - parseFloat(getComputedStyle(e).paddingTop) - parseFloat(getComputedStyle(e).paddingBottom) < parseFloat(getComputedStyle(e).fontSize) * 1.9), sel);
  for (const [t, sel] of [['progress', '.big-num'], ['progress', '.pr-badge'], ['profile', '.list-item > .small.grow'], ['nutrition', '.cal-side .small'], ['home', '.macro .l']]) {
    await p.evaluate((x) => window.unfold.nav.go(x), t); await p.waitForTimeout(250);
    ok(await oneLine(sel), `${t} ${width}px ${Math.round(zoom * 100)}%: "${sel}" stays on one line`);
  }
  // The exercise details sheet (row L11: the level row cut off "Advanced" at the largest text).
  await p.evaluate(() => window.unfold.nav.go('workouts')); await p.waitForTimeout(300);
  await p.locator('button:has-text("Chest")').first().tap(); await p.waitForSelector('.ex-card'); await look('muscle');
  await p.locator('.ex-card').first().tap(); await p.waitForTimeout(400);
  ok(await p.locator('.sheet svg').count() > 0, 'the exercise sheet opened');
  await look('exercise');
  ok(await p.evaluate(() => [...document.querySelectorAll('.sheet .seg button')].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth)), `L11 ${width}px ${Math.round(zoom * 100)}%: every level word shows in full`);
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'lb9 OK'); process.exit(bad ? 1 : 0);
