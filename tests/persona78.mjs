// KK5 persona 78: she backs out of Add food halfway (close button, the dark area, the back arrow in the serving sheet). Nothing half-saved, no stuck sheet, and Add food opens fresh next time.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5478); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.diary = {};
const p = await openApp(b, 5478, seed, { errs });
await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(500);
const open = async () => { await p.getByRole('button', { name: /^Add food to Breakfast/ }).tap(); await p.waitForTimeout(500); };
const count = async () => Object.values((await data(p)).diary || {}).flatMap((x) => Object.values(x.meals || x).flat()).length;
await open(); await p.getByLabel('Search foods').fill('egg'); await p.waitForTimeout(400);
await p.getByText(/egg/i).nth(1).tap(); await p.waitForTimeout(400);
ok(await p.getByRole('button', { name: /Add to diary/ }).count() === 1, 'serving sheet is open');
await p.getByRole('button', { name: /Back|Close/i }).first().tap(); await p.waitForTimeout(400);
ok(await count() === 0, 'nothing saved after backing out');
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
if (await p.getByLabel('Search foods').count()) { await p.getByRole('button', { name: /Close/i }).last().tap().catch(() => {}); await p.waitForTimeout(300); }
ok(await p.getByLabel('Search foods').count() === 0, 'Add food can be closed');
ok(await count() === 0, 'still nothing saved');
await open(); ok(await p.getByLabel('Search foods').inputValue() === '', 'Add food opens fresh: search is empty');
await p.mouse.click(195, 40); await p.waitForTimeout(400);
ok(await p.getByLabel('Search foods').count() === 0, 'tapping the dark area closes it');
ok(await count() === 0, 'and still nothing saved');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona78 ok'); process.exit(bad ? 1 : 0);
