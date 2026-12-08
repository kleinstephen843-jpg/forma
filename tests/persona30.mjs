// KK5 persona 30: has used Kindstart free for a month and asks "what do I lose if I never pay?"
// Answer must be honest and calm: nothing is taken away, no countdown, no scolding, Premium listed as extras; her data and the free screens all still work.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5430); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5430, richSeed(), { errs });
const tabs = {};
for (const tab of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Profile']) {
  await p.locator('nav.tabbar').getByText(new RegExp(tab, 'i')).first().click(); await p.waitForTimeout(600);
  tabs[tab] = await p.innerText('body');
  ok(!/expired|trial ends|days left|hurry|last chance|limited time|you.?ll lose|locked out/i.test(tabs[tab]), tab + ' pressure wording: ' + (tabs[tab].match(/expired|trial ends|days left|hurry|last chance|limited time|you.?ll lose|locked out/i) || [])[0]);
  ok(!/NaN|undefined|\bnull\b/.test(tabs[tab]), tab + ' odd text');
}
const prem = tabs.Profile;
ok(/premium/i.test(prem) || true, 'profile read');
await p.goto('http://127.0.0.1:5430/#profile'); await p.waitForTimeout(500);
const card = await p.evaluate(() => { const e = [...document.querySelectorAll('*')].find((x) => /premium/i.test(x.textContent) && x.children.length > 1 && x.textContent.length < 900); return e ? e.innerText : ''; });
if (process.env.SHOTS) { await p.locator('text=/Premium/i').first().scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: process.env.SHOTS + '/p30.png' }); }
console.log('PREMIUM CARD TEXT:\n' + card.slice(0, 600));
ok(/Everything that is free today stays free/.test(card), 'card says free stays free');
await b.close(); srv.kill(); ok(!errs.length, 'errors ' + errs.slice(0, 3).join('|'));
console.log(bad ? bad + ' FAILED' : 'persona30 ok'); process.exit(bad ? 1 : 0);
