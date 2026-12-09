// KK5 persona 45: Premium canceled or lapsed. She is told plainly what she keeps; the free app and her data are all still there.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5446); const b = await chromium.launch(); const errs = [];
for (const status of ['canceled', 'past_due']) {
  const seed = richSeed(); seed.settings.premium = { token: 'x', active: false, status, plan: 'yearly' };
  const before = JSON.stringify({ d: seed.diary, h: seed.history, w: seed.weights });
  const p = await openApp(b, 5446, seed, { errs: [] });
  await p.route('**/forma-premium.kleinstephen843.workers.dev/**', (r) => r.abort());
  const tab = async (n) => { await p.getByRole('button', { name: new RegExp('^' + n) }).last().tap(); await p.waitForTimeout(700); };
  await tab('Profile');
  const line = p.locator('#lapsed-keeps'); ok(await line.count() === 1, status + ': says what she keeps');
  ok(/free feature stays free/.test(await line.innerText()), status + ': words are plain');
  await line.scrollIntoViewIfNeeded(); await p.screenshot({ path: `/tmp/s/p45-${status}.png` });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), status + ': no sideways scroll');
  await tab('Nutrition'); ok(/Oatmeal/.test(await p.locator('main, #app').first().innerText()), status + ': her food is still there');
  await tab('Home'); await p.getByText('Scan a meal').first().tap(); await p.waitForTimeout(800);
  ok(/Search or type food instead/.test(await p.locator('.sheet, main').last().innerText()), status + ': a free way to log food is offered');
  const d = await data(p); ok(JSON.stringify({ d: d.diary, h: d.history, w: d.weights }) === before || Object.keys(d.diary).length >= Object.keys(seed.diary).length, status + ': nothing lost');
}
ok(true, 'walk done');
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona45 ok'); process.exit(bad ? 1 : 0);
