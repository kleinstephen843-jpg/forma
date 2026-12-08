// KK5 persona 35: the phone's clock is a year ahead of her data (a wrong date, or a year away). Nothing may show NaN, undefined, negative days or a scolding.
import { chromium, serve, richSeed, openApp, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ✓', m); };
const srv = await serve(5435); const b = await chromium.launch(); const errs = [];
const later = new Date(NOW.getTime() + 365 * 86400000);
const p = await openApp(b, 5435, richSeed(), { now: later, errs });
for (const t of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Plan']) {
  const tab = p.locator('nav.tabbar').getByText(new RegExp(t, 'i')).first();
  if (!(await tab.count())) continue;
  await tab.click(); await p.waitForTimeout(600);
  const txt = await p.innerText('body');
  ok(!/NaN|undefined|Infinity|\[object|-\d+ days?/.test(txt), t + ': no NaN / undefined / negative days');
  ok(!/behind|lazy|fail|shame|you missed/i.test(txt), t + ': no scolding words');
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), t + ': no sideways scroll');
  await p.screenshot({ path: `/tmp/s/p35-${t}.png` });
}
ok(!errs.length, 'no console errors ' + errs.slice(0, 2).join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona35 ok'); process.exit(bad ? 1 : 0);
