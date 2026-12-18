// EE2d: food rows say "13 g protein" (never the shorthand "13P 2C 15F"), and a workout with no weights ends with "Moves", not "0 lb lifted".
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5612); const b = await chromium.launch(); const errs = []; const shots = process.env.SHOTS;
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const z = async (p) => { if (zoom !== 1) await p.evaluate((q) => { document.documentElement.style.fontSize = (17 * q) + 'px'; }, zoom); };
  let p = await openApp(b, 5612, emptySeed(), { errs, dark }); await z(p);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: /Add food to/ }).first().tap(); await p.waitForTimeout(500);
  const inp = p.getByPlaceholder(/Search foods/); await inp.fill('egg'); await p.waitForTimeout(600);
  const t = await p.locator('.sheet').last().innerText();
  ok(/\d+\sg\sprotein/.test(t) && !/\d+P \d+C \d+F/.test(t), 'food rows read "N g protein", not 13P 2C 15F (' + tag + ')');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll in food search (' + tag + ')');
  if (shots) await p.screenshot({ path: `${shots}/food-${tag}.png` });
  await p.context().close();
  p = await openApp(b, 5612, emptySeed(), { errs, dark }); await z(p);
  await p.getByRole('button', { name: /^Workouts/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByRole('tab', { name: 'My workouts' }).tap(); await p.waitForTimeout(400);
  const start = p.getByRole('button', { name: /Start/ }).first(); await start.scrollIntoViewIfNeeded(); await start.tap(); await p.waitForTimeout(700);
  await p.getByRole('button', { name: 'Skip warm-up' }).first().tap(); await p.waitForTimeout(600);
  await p.getByRole('button', { name: 'Complete set' }).first().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Skip rest' }).tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Finish', exact: true }).tap(); await p.waitForTimeout(600);
  await p.getByRole('button', { name: 'Save & finish' }).tap(); await p.waitForTimeout(700);
  const s = await p.evaluate(() => document.body.innerText);
  ok(/Well done/.test(s) && /\b1\s*\n?\s*Move\b/i.test(s) && !/lifted/.test(s), 'no weights: the big numbers are time, sets and moves, with no "lifted" (' + tag + '): ' + s.replace(/\s+/g, ' ').slice(0, 120));
  if (shots) await p.screenshot({ path: `${shots}/summary-${tag}.png` });
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'plainwords OK'); process.exit(bad ? 1 : 0);
