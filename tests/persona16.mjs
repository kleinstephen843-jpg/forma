// KK5 persona 16: metric user (kg, cm). No screen should print lb, lbs, oz, or feet/inches.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5423); const b = await chromium.launch();
const s = richSeed(); s.profile.units = 'metric'; s.profile.heightCm = 172;
const errs = []; const p = await openApp(b, 5423, s, { errs });
const stray = /(\d\s*(lb|lbs|oz|ft)\b)|\bpounds?\b|\d'\s?\d|\bft\b/i;
for (const tab of ['Home', 'Plan', 'Nutrition', 'Progress', 'Profile']) {
  const t = p.getByRole('button', { name: new RegExp('^' + tab, 'i') }).or(p.getByRole('tab', { name: new RegExp(tab, 'i') })).first();
  if (await t.count()) { await t.click(); await p.waitForTimeout(700); }
  const txt = await p.innerText('body'); const m = txt.match(stray);
  ok(!m, tab + ' shows imperial text: ' + (m && txt.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\n/g, ' ')));
}
await b.close(); srv.kill(); ok(!errs.length, 'errors ' + errs.join('|'));
console.log(bad ? bad + ' FAILED' : 'persona16 ok'); process.exit(bad ? 1 : 0);
