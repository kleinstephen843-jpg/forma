// KK5 persona 28: system font set to bold text and Display zoom (zoomed layout is about 320 px wide).
// Simulated with a 320x568 viewport and every font forced bold. Nothing may clip sideways; buttons keep their size; no errors.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5428); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5428, richSeed(), { errs, width: 320, height: 568 });
await p.addStyleTag({ content: '*{font-weight:700 !important}' });
for (const tab of ['Home', 'Plan', 'Nutrition', 'Progress', 'Profile']) {
  const t = p.locator('nav.tabbar').getByText(new RegExp(tab, 'i')).first();
  if (await t.count()) { await t.click(); await p.waitForTimeout(700); }
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(w[0] <= w[1] + 1, tab + ' sideways ' + w.join('/'));
  const clip = await p.evaluate(() => [...document.querySelectorAll('button,.btn,nav a,nav button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 2); }).map((e) => (e.innerText || '').trim().slice(0, 24)));
  ok(!clip.length, tab + ' clipped: ' + clip.join('|'));
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/p28-' + tab + '.png' });
}
await b.close(); srv.kill(); ok(!errs.length, 'errors ' + errs.slice(0, 3).join('|'));
console.log(bad ? bad + ' FAILED' : 'persona28 ok'); process.exit(bad ? 1 : 0);
