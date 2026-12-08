// KK5 persona 23: a brand-new person whose phone has no network after the app was first opened once
// (the shell is cached). Welcome -> skip setup -> Home -> Nutrition search and log, all offline. No errors, nothing blank.
import { chromium, serve } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5424); const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*' }, body: '' }));
const p = await ctx.newPage(); p.setDefaultTimeout(10000);
const errs = []; p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_INTERNET|net::|workers\.dev|access control checks|Access-Control-Allow-Origin/.test(m.text())) errs.push(m.text()); }); p.on('pageerror', (e) => { if (!/workers\.dev|access control/.test(e.message)) errs.push(e.message); });
const url = 'http://forma.localhost:5424/';
await p.goto(url); await p.waitForTimeout(500);
await p.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(r, 4000))]));
await p.reload(); await p.waitForTimeout(2500);
if (process.env.FORMA_BROWSER !== 'webkit') await ctx.setOffline(true); // Playwright WebKit cannot reload a service-worker page while offline (QA.md); the real-iPhone check covers it
await p.reload(); await p.waitForTimeout(1500);
const shot = process.env.SHOTS; if (shot) await p.screenshot({ path: shot + '/p23-1.png' });
const t1 = await p.innerText('body'); ok(t1.length > 40, 'blank first screen offline');
const skip = p.getByRole('button', { name: /skip setup/i }).first();
ok(await skip.count(), 'no skip on welcome: ' + t1.slice(0, 120));
if (await skip.count()) { await skip.click(); await p.waitForTimeout(1200); }
if (shot) await p.screenshot({ path: shot + '/p23-2.png' });
ok(await p.locator('nav.tabbar').count(), 'no tab bar after skip: ' + (await p.innerText('body')).slice(0, 150));
for (const tab of ['Plan', 'Nutrition', 'Progress', 'Profile', 'Home']) {
  const t = p.locator('nav.tabbar').getByText(new RegExp(tab, 'i')).first();
  if (await t.count()) { await t.click(); await p.waitForTimeout(1500); }
  const txt = await p.innerText('body'); ok(txt.trim().length > 60, tab + ' blank offline');
  ok(!/Getting your food diary ready|Try again/i.test(txt) || tab !== 'Nutrition', 'Nutrition stuck waiting offline');
  if (shot) await p.screenshot({ path: shot + '/p23-' + tab + '.png' });
}
// log breakfast by search, offline (the food list is loaded lazily and must be in the cache)
await p.locator('nav.tabbar').getByText(/Nutrition/i).first().click(); await p.waitForTimeout(1200);
await p.getByRole('button', { name: /Add food to Breakfast/i }).click(); await p.waitForTimeout(800);
await p.getByLabel('Search foods').fill('egg'); await p.waitForTimeout(1200);
if (shot) await p.screenshot({ path: shot + '/p23-search.png' });
const sr = await p.innerText('body'); ok(/egg/i.test(sr.split('Search foods')[1] || sr) , 'no egg results offline');
const plus = p.locator('.fab-add:not([aria-label^="Add food to"])').first();
ok(await plus.count(), 'no add button for an egg result');
if (await plus.count()) { await plus.click(); await p.waitForTimeout(900); await p.getByRole('button', { name: 'Add to diary' }).click(); await p.waitForTimeout(900); }
const after = await p.innerText('body'); ok(/Breakfast\s*[1-9]\d*/.test(after) || /Eaten\s*[1-9]/.test(after.replace(/\n/g, ' ')), 'logged egg not counted: ' + after.slice(0, 200).replace(/\n/g, ' '));
await b.close(); srv.kill(); ok(!errs.length, 'errors ' + errs.join('|'));
console.log(bad ? bad + ' FAILED' : 'persona23 ok'); process.exit(bad ? 1 : 0);
