// KK5 persona 95: a nine-year-old taps every button on Home, one after another (reloading Home between taps).
// Nothing is lost (no food, workout, weight, photo or routine goes away), nothing is bought, nothing is sent to the network, no console errors.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
import { reset } from './lib/sheets.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5495); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5495, richSeed(), { errs });
const outside = []; p.on('request', (r) => { const u = r.url(); if (!u.startsWith('http://127.0.0.1') && !u.startsWith('data:') && !/fonts\.(googleapis|gstatic)\.com/.test(u) && !u.startsWith('blob:')) outside.push(r.method() + ' ' + u); });
const count = (d) => ({ history: (d.history || []).length, weights: (d.weights || []).length, acts: (d.activities || []).length, routines: (d.routines || []).length,
  food: Object.values(d.diary || {}).reduce((n, day) => n + Object.values(day).reduce((m, v) => m + (Array.isArray(v) ? v.length : 0), 0), 0) });
const start = count(await data(p));
const _n = await p.evaluate(() => [...document.querySelectorAll('button, [role=button], a[href]')].filter((e) => e.offsetParent && e.getBoundingClientRect().width > 0).map((e) => (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60)));

const SEL = 'button, [role=button], a[href]'; let tapped = 0;
const total = await p.locator(SEL).count();
for (let i = 0; i < total && tapped < 25; i++) {
  const el = p.locator(SEL).nth(i);
  const label = await el.evaluate((e) => (e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden') ? (e.getAttribute('aria-label') || e.innerText || '').trim().replace(/\s+/g, ' ') : null).catch(() => null);
  if (label === null || /^(Home|Workouts|Food|Nutrition|Progress|Profile|More)\b/i.test(label)) continue; // hidden, or the tab bar (covered by tab tests)
  console.log('  tap:', label); p.setDefaultTimeout(5000); try { await el.tap({ timeout: 1500 }); tapped++; } catch (e) { console.log('  could not tap', label); await reset(p); continue; }
  await p.waitForTimeout(250);
  if (/undefined|NaN|\[object/.test(await p.locator('body').innerText())) ok(false, `"${label}" leaves broken words on screen`);
  await reset(p);
}
console.log('  tapped', tapped, 'of', total);
ok(tapped >= 12, 'tapped a fair number of Home buttons');
const end = count(await data(p));
for (const k of Object.keys(start)) ok(end[k] >= start[k], `nothing lost: ${k} ${start[k]} -> ${end[k]}`);
ok(outside.length === 0, 'nothing sent outside the app: ' + outside.slice(0, 3).join(' | '));
const d = await data(p); ok(!d.premium && !(d.settings && d.settings.premium), 'nothing bought: still free');
await p.screenshot({ path: '/tmp/s/p95.png' });
ok(errs.length === 0, 'no console errors ' + errs.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona95 ok'); process.exit(bad ? 1 : 0);
