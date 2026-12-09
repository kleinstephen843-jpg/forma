// KK5 persona 81: a three-hour hike saves; a zero-minute walk and a 900-minute typo are refused with a plain note (never silently cut to 600).
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5481); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.activities = [];
const p = await openApp(b, 5481, seed, { errs });
await p.evaluate(() => window.unfold.nav.go('home'));
await p.getByRole('button', { name: /Log a walk|walk or other/i }).first().tap(); await p.waitForTimeout(500);
const n = async () => ((await data(p)).activities || []).length;
const tryMin = async (v) => { await p.locator('#act-min').fill(v); await p.locator('#act-save').tap(); await p.waitForTimeout(400); };
await tryMin('0'); ok(await n() === 0, 'zero minutes saves nothing');
await tryMin('900'); ok(await n() === 0, '900 minutes saves nothing');
ok(await p.getByText('That is more than 10 hours. Please check the minutes.').count() === 1, 'a plain note says why');
await p.screenshot({ path: '/tmp/s/p81.png' });
await tryMin('180'); ok(await n() === 1 && (await data(p)).activities[0].minutes === 180, 'a three-hour hike saves as 180');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona81 ok'); process.exit(bad ? 1 : 0);
