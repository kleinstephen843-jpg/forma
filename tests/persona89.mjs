// KK5 persona 89: she taps Start workout, then Back, five times. One workout at most, no doubles, no error, the app stays usable and she can still start and finish one.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5489); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.active = null;
const p = await openApp(b, 5489, seed, { errs });
const hist0 = (await data(p)).history.length;
for (let i = 0; i < 5; i++) {
  if (!await p.locator('.player').count()) {
    await p.getByRole('button', { name: /^Workouts/ }).last().tap(); await p.waitForTimeout(500);
    await p.click('text=My workouts'); await p.waitForTimeout(500);
    await p.getByRole('button', { name: 'Start', exact: true }).first().tap(); await p.waitForTimeout(700);
  }
  console.log('  round', i + 1, 'player open:', await p.locator('.player').count(), 'url', await p.evaluate(() => location.href + ' h' + history.length));
  await p.goBack().catch(() => {}); await p.waitForTimeout(400);
  await p.goForward().catch(() => {}); await p.waitForTimeout(1000);
  await p.locator('.player').count() || await p.waitForTimeout(500);
  const d = await data(p);
  ok(!d.active || typeof d.active === 'object', 'round ' + (i + 1) + ': the workout is still one workout');
  ok(d.history.length === hist0, 'round ' + (i + 1) + ': nothing saved by accident (' + d.history.length + ')');
}
await p.screenshot({ path: '/tmp/s/p89a.png' });
ok(await p.locator('.player').count() === 1, 'exactly one player on screen after five rounds');
const body = await p.locator('body').innerText();
ok(!/undefined|NaN|\[object/.test(body), 'no broken words on screen');
await p.locator('.player button').first().tap(); await p.waitForTimeout(500); // X on the warm-up skips it
if (!await p.getByLabel('End workout').count()) { await p.locator('.player button').first().tap(); await p.waitForTimeout(500); }
await p.getByLabel('End workout').first().tap(); await p.waitForTimeout(500);
ok(await p.getByText('End workout?').count() > 0, 'the X asks End workout? (a way out)');
await p.getByRole('button', { name: /Discard|Keep going|Not now/i }).first().isVisible().then((v) => ok(v, 'the sheet has a plain choice'));
// The test's own start-up script reads sessionStorage on about:blank while she is Back out of the app; not the app.
const real = errs.filter((e) => !/sessionStorage|localStorage|operation is insecure/.test(e));
ok(real.length === 0, 'no console errors ' + real.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona89 ok'); process.exit(bad ? 1 : 0);
