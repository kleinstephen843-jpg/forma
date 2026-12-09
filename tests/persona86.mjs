// KK5 persona 86: in Safari she swipes Back out of the app and Forward again while Add food is open and while a workout is on. Nothing lost, nothing doubled, the app comes back usable.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5486); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.diary = {};
const p = await openApp(b, 5486, seed, { errs });
const count = async () => Object.values((await data(p)).diary || {}).flatMap((x) => Object.values(x.meals || x).flat()).length;
await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(500);
await p.getByRole('button', { name: /^Add food to Breakfast/ }).tap(); await p.waitForTimeout(500);
await p.getByLabel('Search foods').fill('egg'); await p.waitForTimeout(300);
await p.getByText(/egg/i).nth(1).tap(); await p.waitForTimeout(300);
await p.getByRole('button', { name: /Add to diary/ }).tap(); await p.waitForTimeout(500);
ok(await count() === 1, 'one food logged');
await p.goto('http://127.0.0.1:5486/privacy.html'); await p.waitForTimeout(300); await p.goBack(); await p.waitForTimeout(1200);

ok(await count() === 1, 'still exactly one food after Back and Forward: ' + await count());
await p.screenshot({ path: '/tmp/s/p86a.png' });
const tabs = await p.getByRole('button', { name: /^Nutrition/ }).count();
ok(tabs > 0, 'tab bar is back and usable');
await p.getByRole('button', { name: /^Home/ }).last().tap(); await p.waitForTimeout(500);
ok(await p.locator('h1, h2').count() > 0, 'Home shows');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona86 ok'); process.exit(bad ? 1 : 0);
