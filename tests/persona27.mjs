// KK5 persona 27: the phone is held sideways (844x390). Every tab opens, nothing sideways, tab bar and main buttons stay reachable.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5427); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5427, richSeed(), { errs, width: 844, height: 390 });
for (const tab of ['Home', 'Plan', 'Nutrition', 'Progress', 'Profile']) {
  const t = p.locator('nav.tabbar').getByText(new RegExp(tab, 'i')).first();
  if (await t.count()) { await t.click(); await p.waitForTimeout(700); }
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(w[0] <= w[1] + 1, tab + ' sideways ' + w.join('/'));
  const nav = await p.evaluate(() => { const r = document.querySelector('nav.tabbar')?.getBoundingClientRect(); return r && [r.top, r.bottom, r.height, innerHeight]; });
  ok(nav && nav[1] <= nav[3] + 1 && nav[2] <= 110, tab + ' tab bar ' + JSON.stringify(nav));
  const small = await p.evaluate(() => [...document.querySelectorAll('button,a.btn,.btn')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.height < 44 && !e.closest('nav'); }).map((e) => (e.innerText || '').trim().slice(0, 20) + ':' + Math.round(e.getBoundingClientRect().height)));
  ok(small.length < 3, tab + ' small taps ' + small.join('|'));
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/p27-' + tab + '.png' });
}
await b.close(); srv.kill(); ok(!errs.length, 'errors ' + errs.slice(0, 3).join('|'));
console.log(bad ? bad + ' FAILED' : 'persona27 ok'); process.exit(bad ? 1 : 0);
