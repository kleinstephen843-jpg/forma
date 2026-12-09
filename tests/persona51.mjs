// KK5 persona 51: eats the same breakfast every day (3 eggs). Recently logged remembers how many she had.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5451); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.diary = {}; seed.recentFoods = [{ name: 'Egg', serving: '1 large', calories: 72, protein: 6, carbs: 0.4, fat: 5 }];
const p = await openApp(b, 5451, seed, { errs });
const add = async () => { await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(600); await p.getByRole('button', { name: /^Add food to Breakfast/ }).tap(); await p.waitForTimeout(600); await p.locator('.sheet').getByText('Egg', { exact: true }).first().tap(); await p.waitForTimeout(500); };
await add();
const q = () => p.locator('.sheet input[aria-label="servings"]').first().inputValue();
// day 1: no memory yet, starts at 1; she raises it to 3
ok(/1\b/.test(await q()), 'a food never logged before starts at 1');
for (let i = 0; i < 8; i++) await p.getByRole('button', { name: /increase|more|plus|\+/i }).first().tap().catch(() => {});
await p.screenshot({ path: '/tmp/s/p51a.png' });
const first = await q(); const n = parseFloat(String(first).replace(/[^\d.]/g, ''));
await p.getByRole('button', { name: 'Add to diary' }).tap(); await p.waitForTimeout(600);
let d = await data(p); const logged = d.diary[Object.keys(d.diary)[0]]?.breakfast?.[0];
ok(logged && logged.qty > 1, 'logged more than one serving: ' + (logged && logged.qty));
ok(d.recentFoods[0].lastQty === logged.qty, 'Recent remembers the count');
await add(); const again = await q(); await p.screenshot({ path: '/tmp/s/p51b.png' });
ok(parseFloat(String(again).replace(/[^\d.]/g, '')) === logged.qty, 'next day it opens at ' + logged.qty + ', she saw ' + again);
// a count of 1 never leaves a stale number behind
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona51 ok'); process.exit(bad ? 1 : 0);
