// KK5 persona 87: she logs food with the phone offline (airplane mode / Low Data), then goes back online. Nothing lost, no scary errors, tabs still work.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5487); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.diary = {};
const p = await openApp(b, 5487, seed, { errs });
const count = async () => Object.values((await data(p)).diary || {}).flatMap((x) => Object.values(x.meals || x).flat()).length;
await p.context().setOffline(true); await p.waitForTimeout(300);
await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(500);
await p.getByRole('button', { name: /^Add food to Breakfast/ }).tap(); await p.waitForTimeout(500);
await p.getByLabel('Search foods').fill('egg'); await p.waitForTimeout(300);
await p.getByText(/egg/i).nth(1).tap(); await p.waitForTimeout(300);
await p.getByRole('button', { name: /Add to diary/ }).tap(); await p.waitForTimeout(500);
ok(await count() === 1, 'one food logged offline');
await p.screenshot({ path: '/tmp/s/p87a.png' });
const body = (await p.locator('body').innerText()).toLowerCase();
ok(!/failed|network error|error:|undefined|nan/.test(body), 'no scary error words offline');
for (const t of ['Home', 'Workouts', 'Progress', 'Profile']) {
  await p.getByRole('button', { name: new RegExp('^' + t) }).last().tap(); await p.waitForTimeout(400);
  ok(await p.locator('h1, h2').count() > 0, t + ' opens offline');
}
await p.context().setOffline(false); await p.waitForTimeout(800);
ok(await count() === 1, 'still one food after coming back online');
// WebKit logs a 'Failed to load resource' line for any fetch made while setOffline is on (Playwright limit); anything else is a real error.
const real = errs.filter((e) => !/Failed to load resource/.test(e));
ok(real.length === 0, 'no console errors ' + real.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona87 ok'); process.exit(bad ? 1 : 0);
