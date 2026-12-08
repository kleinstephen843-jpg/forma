// KK5 persona 26: odd numbers and very long names already in the data (imports, old bugs, typos).
// Every tab must open: no errors, no NaN/Infinity, no sideways scroll, long names must not push the page wider than the phone.
import { chromium, serve, richSeed, openApp, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5426); const b = await chromium.launch(); const errs = [];
const s = richSeed(); const long = 'Grandmother\'s extra-special slow-cooked ' + 'verylongwordwithoutspaces'.repeat(4);
s.weights.push({ date: ds(0), kg: 0 }, { date: ds(1), kg: 9999 }, { date: ds(2), kg: -5 });
s.diary[ds(0)].dinner = [{ id: 'x1', name: long, serving: '1 plate', qty: 1, calories: 99999999, protein: 5e6, carbs: -20, fat: 0 }];
s.activities.push({ id: 'a9', date: ds(0), type: 'walk', minutes: 100000, startedAt: 1 });
s.water[ds(0)] = 500; s.profile.name = 'Bartholomew-Maximilian-Alexander-Fitzgerald-the-Third';
await (await import('node:fs')).promises.mkdir('/tmp/p26', { recursive: true }).catch(() => {});
const p = await openApp(b, 5426, s, { errs });
for (const tab of ['Home', 'Plan', 'Nutrition', 'Progress', 'Profile']) {
  const t = p.locator('nav.tabbar').getByText(new RegExp(tab, 'i')).first();
  if (await t.count()) { await t.click(); await p.waitForTimeout(700); }
  const txt = await p.innerText('body');
  ok(txt.trim().length > 60, tab + ' blank');
  ok(!/NaN|undefined|Infinity|\bnull\b/.test(txt), tab + ' odd text: ' + (txt.match(/NaN|undefined|Infinity|\bnull\b/) || [])[0]);
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(w[0] <= w[1] + 1, tab + ' sideways scroll ' + w.join('/'));
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/p26-' + tab + '.png' });
}
await b.close(); srv.kill(); ok(!errs.length, 'errors ' + errs.slice(0, 3).join('|'));
console.log(bad ? bad + ' FAILED' : 'persona26 ok'); process.exit(bad ? 1 : 0);
