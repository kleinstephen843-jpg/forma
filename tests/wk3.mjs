// WK3: a sheet gives the focus back to the button that opened it, even in Safari where a tapped button is not focused.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
await serve(5196); const b = await chromium.launch();
const seed = richSeed(NOW); seed.settings.onboarded = true;
const p = await openApp(b, 5196, seed, { scale: 1 });
await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(400);
await p.getByPlaceholder(/Search foods/).fill('banana');
await p.keyboard.press('Escape'); await p.waitForTimeout(500);
ok(await p.locator('.sheet').count() === 0, 'sheet closed');
ok(await p.evaluate(() => /Add food to/.test(document.activeElement.getAttribute('aria-label') || '')), 'focus is back on the Add food button');
await b.close(); console.log(bad ? 'FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
