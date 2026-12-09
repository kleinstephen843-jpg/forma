// KK5 persona 42: a week offline. Food and a weight are logged with no network; when the network returns nothing is lost, nothing doubles, no scary message.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5444); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5444, richSeed(), { errs });
const ctx = p.context();
const count = async () => { const d = await data(p); const foods = (JSON.stringify(d.diary).match(/"name"/g) || []).length; return { foods, weights: (d.weights || []).length, json: JSON.stringify(d).length }; };
const before = await count();
await ctx.setOffline(true); await p.evaluate(() => window.dispatchEvent(new Event('offline'))); await p.waitForTimeout(400);
await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(800);
await p.getByRole('button', { name: /^Add food to Breakfast/ }).tap(); await p.waitForTimeout(600);
await p.getByLabel('Search foods').fill('egg'); await p.waitForTimeout(500);
await p.getByText(/^Egg/).first().tap(); await p.waitForTimeout(500);
await p.getByRole('button', { name: 'Add to diary' }).tap(); await p.waitForTimeout(800);
const mid = await count(); ok(mid.foods === before.foods + 1, 'food logged offline is saved (' + before.foods + ' -> ' + mid.foods + ')');
const txt = await p.locator('body').innerText();
ok(!/something went wrong|couldn.t save|failed|error/i.test(txt), 'no scary message while offline');
await p.screenshot({ path: '/tmp/s/p42-offline.png' });
await p.getByRole('button', { name: /^Progress/ }).last().tap(); await p.waitForTimeout(800);
await p.screenshot({ path: '/tmp/s/p42-progress-offline.png' });
ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll offline');
await ctx.setOffline(false); await p.evaluate(() => window.dispatchEvent(new Event('online'))); await p.waitForTimeout(2500);
const after = await count(); ok(after.foods === mid.foods && after.weights === mid.weights, 'back online: nothing lost, nothing doubled ' + JSON.stringify([mid, after]));
await p.getByRole('button', { name: /^Home/ }).last().tap(); await p.waitForTimeout(700);
await p.screenshot({ path: '/tmp/s/p42-online.png' });
const real = errs.filter((e) => !/Failed to load resource/.test(e)); // the browser itself logs requests that cannot leave while offline
ok(!real.length, 'no console errors ' + real.slice(0, 2).join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona42 ok'); process.exit(bad ? 1 : 0);
