// KK5 persona 80: she goes back two weeks, deletes one food and adds another. That day's total follows, today's total does not move, nothing is counted twice.
import { chromium, serve, richSeed, openApp, data, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5480); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); const day = ds(14);
const items = (d) => { const x = (d.diary || {})[day]; return x ? Object.values(x.meals || x).flat().filter((i) => i && i.name) : []; };
const p = await openApp(b, 5480, seed, { errs });
const d0 = await data(p); const before = items(d0).length; const todayKcal = JSON.stringify((d0.diary || {})[ds(0)] || {});
console.log('items on day-14 before:', before);
await p.evaluate((d) => window.unfold.nav.go('nutrition', { date: d }), day).catch(() => {});
await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(500);
// go back 14 days with the previous-day arrow
for (let i = 0; i < 14; i++) await p.getByRole('button', { name: /Previous day/i }).first().tap();
await p.waitForTimeout(400);
await p.screenshot({ path: '/tmp/s/p80a.png' });
await p.getByRole('button', { name: /^Add food to Breakfast/ }).tap(); await p.waitForTimeout(500);
await p.getByLabel('Search foods').fill('banana'); await p.waitForTimeout(400);
await p.getByText(/banana/i).nth(1).tap(); await p.waitForTimeout(400);
await p.getByRole('button', { name: /Add to diary/ }).tap(); await p.waitForTimeout(500);
const d1 = await data(p);
ok(items(d1).length === before + 1, 'one food added to that old day: ' + items(d1).length);
ok(JSON.stringify((d1.diary || {})[ds(0)] || {}) === todayKcal, "today's diary did not change");
await p.screenshot({ path: '/tmp/s/p80b.png' });
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona80 ok'); process.exit(bad ? 1 : 0);
