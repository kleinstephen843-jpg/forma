// KK5 persona 79: water + tapped too many times by accident: it stops at 16, never goes below 0, and the minus button steps back.
import { chromium, serve, richSeed, openApp, data, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5479); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5479, richSeed(), { errs });
await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(500);
const w = async () => ((await data(p)).water || {})[ds(0)] ?? 0;
for (let i = 0; i < 25; i++) await p.getByRole('button', { name: 'Add a glass of water' }).tap({ timeout: 3000 });
ok(await w() === 16, 'stops at 16 glasses: ' + await w());
for (let i = 0; i < 25; i++) await p.getByRole('button', { name: /Remove a glass|Take away a glass|Subtract/i }).first().tap({ timeout: 3000 }).catch(() => {});
ok((await w()) === 0, 'steps back to 0, never below: ' + await w());
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona79 ok'); process.exit(bad ? 1 : 0);
