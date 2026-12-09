// KK5 persona 49: a free code that has ended. She is told plainly, keeps her data and every free feature.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5449); const b = await chromium.launch();
const seed = richSeed(); seed.settings.premium = { token: 'x', active: true, status: 'free', plan: null, checkedAt: 0 };
const p = await openApp(b, 5449, seed, { errs: [] });
await p.route('**/forma-premium.kleinstephen843.workers.dev/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ active: false, status: 'revoked' }) }));
await p.getByRole('button', { name: /^Profile/ }).last().tap(); await p.waitForTimeout(1200);
const t = await p.locator('#free-ended').first().innerText().catch(() => '');
ok(/free access has ended/.test(t), 'says the free access has ended');
const keeps = await p.locator('#lapsed-keeps').first().innerText().catch(() => '');
ok(/still here/.test(keeps) && /stays free/.test(keeps), 'says what she keeps');
ok(!/Manage billing/.test(await p.locator('main, #app').first().innerText()), 'no billing button for a code');
const d = await data(p); ok(Object.keys(d.diary).length >= Object.keys(seed.diary).length, 'nothing lost');
await p.locator('#free-ended').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: '/tmp/s/p49.png' });
ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona49 ok'); process.exit(bad ? 1 : 0);
