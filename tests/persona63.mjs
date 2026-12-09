// KK5 persona 63: she changes her goal from lose to maintain. Recommended targets follow; custom targets stay but she is told and can switch.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5463); const b = await chromium.launch(); const errs = [];
async function run(custom) {
  const seed = richSeed(); seed.profile.goal = 'lose'; if (custom) seed.targets = { auto: false, calories: 1600, protein: 100, carbs: 150, fat: 50 };
  const p = await openApp(b, 5463, seed, { errs });
  await p.getByRole('button', { name: /^Profile/ }).last().tap(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: /^Edit$/ }).first().tap(); await p.waitForTimeout(400);
  await p.getByLabel(/Goal/).selectOption('maintain'); await p.getByRole('button', { name: 'Save changes' }).tap(); await p.waitForTimeout(700);
  return p;
}
let p = await run(false);
let d = await data(p);
ok(d.profile.goal === 'maintain' && d.targets?.auto !== false, 'recommended targets: goal saved');
ok(!/stayed the same/.test(await p.evaluate(() => document.body.innerText)), 'no custom-goal notice for recommended targets');
await p.close();
p = await run(true);
ok(/Your calorie goal is custom, so it stayed the same/.test(await p.evaluate(() => document.body.innerText)), 'notice shown for custom targets');
d = await data(p); ok(d.targets.auto === false && d.targets.calories === 1600, 'custom numbers untouched');
await p.screenshot({ path: '/tmp/s/p63.png' });
await p.getByRole('button', { name: 'Update' }).tap(); await p.waitForTimeout(400);
d = await data(p); ok(d.targets.auto === true, 'Update switches to recommended');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona63 ok'); process.exit(bad ? 1 : 0);
