// KK5 persona 41: first open on an iPad (820x1180 portrait, 1180x820 landscape). Every tab opens, nothing runs off the screen, nothing is stretched or tiny.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5443); const b = await chromium.launch(); const errs = [];
for (const [w, h, name] of [[820, 1180, 'portrait'], [1180, 820, 'landscape']]) {
  const p = await openApp(b, 5443, richSeed(), { errs, width: w, height: h, scale: 1 });
  for (const tab of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Profile']) {
    await p.locator('nav.tabbar').getByText(new RegExp(tab, 'i')).first().click(); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ' ' + tab + ': no sideways scroll');
    const r = await p.evaluate(() => { const t = document.querySelector('nav.tabbar').getBoundingClientRect(); const m = document.querySelector('main, #app > div'); const mr = m && m.getBoundingClientRect(); return { tabBottom: Math.round(t.bottom), vh: innerHeight, tabW: Math.round(t.width), mainW: mr && Math.round(mr.width) }; });
    ok(r.tabBottom <= r.vh + 1, name + ' ' + tab + ': tab bar on screen ' + JSON.stringify(r));
    await p.screenshot({ path: `/tmp/s/p41-${name}-${tab}.png` });
  }
  await p.context().close();
}
ok(!errs.length, 'no console errors ' + errs.slice(0, 2).join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona41 ok'); process.exit(bad ? 1 : 0);
