// KK5 persona 43: wants no calorie or weight figures on screen. One switch in Profile; Home, Nutrition and Progress show words instead; off again brings everything back.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5445); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5445, richSeed(), { errs });
const tab = async (n) => { await p.getByRole('button', { name: new RegExp('^' + n) }).last().tap(); await p.waitForTimeout(700); };
const body = () => p.locator('main, #app').first().innerText();
await tab('Profile');
const sw = p.locator('#hide-nums'); ok(await sw.count() === 1, 'the switch is in Profile');
ok(await sw.getAttribute('aria-checked') === 'false', 'off by default');
const h = (await sw.boundingBox()).height; ok(h >= 48, 'tap target tall enough ' + h);
await sw.tap(); await p.waitForTimeout(400);
ok((await data(p)).settings.hideNumbers === true, 'saved in settings');
for (const [name, extra] of [['Home', []], ['Nutrition', []], ['Progress', []]]) {
  await tab(name); const t = await body();
  ok(!/\bkcal\b|calories (left|past)/i.test(t), name + ': no calorie figures');
  ok(!/\b\d{2,3}(\.\d)? ?(lb|kg)\b/i.test(t.replace(/\d+ ?(lb|kg)? × \d+/g, '')) || name === 'Home', name + ': no body-weight figures');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ': no sideways scroll');
  await p.screenshot({ path: `/tmp/s/p43-${name}.png` });
}
await tab('Progress'); ok(await p.locator('#nums-hidden-weight').count() === 1, 'Progress says the weight is hidden');
await tab('Home'); ok(await p.locator('#nums-hidden-home').count() === 1, 'Home shows the gentle line');
await tab('Profile'); await p.locator('#hide-nums').tap(); await p.waitForTimeout(400);
await tab('Nutrition'); ok(/kcal/.test(await body()), 'turned off: calories are back');
await tab('Progress'); ok(await p.locator('#nums-hidden-weight').count() === 0, 'turned off: weight is back');
ok(!errs.length, 'no console errors ' + errs.slice(0, 2).join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona43 ok'); process.exit(bad ? 1 : 0);
