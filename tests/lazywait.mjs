// Z2: the lazy Nutrition screen on a very slow connection: a waiting line after a moment, a Try again button when the fetch fails, then the real screen.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5412); const b = await chromium.launch(); const errs = [];
for (const scale of [1, 1.6]) {
  const seed = richSeed(); let mode = 'slow';
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:v1', JSON.stringify(o)); if (window.__s) document.documentElement.style.fontSize = window.__s; }, { ...seed });
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' }));
  let held = null;
  await ctx.route(/\/js\/screens\/nutrition\.js/, async (r) => { if (mode === 'slow') { held = r; return; } if (mode === 'fail') return r.abort(); return r.continue(); });
  await ctx.route(/\/js\/data\/foods\.js/, (r) => (mode === 'fail' ? r.abort() : r.continue()));
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:5412/'); await p.waitForTimeout(600);
  if (scale > 1) await p.addStyleTag({ content: 'html{font-size:160%!important}' });
  ok((await p.locator('.boot').count()) === 0, 'the start-up logo is gone once the app shows (it used to add a blank screen at the bottom of every page)');
  await p.click('.tab:has-text("Nutrition")'); await p.waitForTimeout(150);
  ok(!(await p.$('#ondemand-wait')), 'no waiting line in the first 400 ms');
  await p.waitForSelector('#ondemand-wait', { timeout: 3000 }); ok(/food diary/i.test(await p.innerText('#ondemand-wait')), 'waiting line says what is coming');
  const bb = await p.locator('#ondemand-wait').boundingBox(); ok(bb && bb.x >= 0 && bb.x + bb.width <= 390, 'waiting line fits at ' + scale);
  mode = 'fail'; await held.abort(); await p.waitForSelector('#ondemand-failed', { timeout: 5000 });
  const btn = p.locator('#ondemand-failed button'); const h = (await btn.boundingBox()).height; ok(h >= 48, 'Try again is at least 48 px (' + h + ')');
  mode = 'ok'; await btn.click(); await p.waitForFunction(() => /Food diary/.test(document.body.innerText), null, { timeout: 8000 });
  ok(!(await p.$('#ondemand-failed')), 'the error is gone once it loads');
  await ctx.close();
}
await b.close(); srv.kill(); ok(!errs.length, 'page errors ' + errs.join('|'));
console.log(bad ? bad + ' FAILED' : 'lazywait ok'); process.exit(bad ? 1 : 0);
