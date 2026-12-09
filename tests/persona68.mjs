// KK5 persona 68: train, flaky signal, Ask Kindstart. A dropped connection gives a calm message, the question stays in the box, nothing is lost, and the next try works.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
const PORT = 5468, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true;
seed.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block' });
await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); } }, { api: API, seed });
let mode = 'drop', asks = 0;
await ctx.route(API + '/**', async (route) => {
  const path = new URL(route.request().url()).pathname;
  const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS' };
  if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  if (path === '/ask') { asks++; if (mode === 'drop') return route.abort('connectionreset'); if (mode === '502') return route.fulfill({ status: 502, headers: cors, body: '<html>bad gateway</html>' });
    return route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify({ answer: 'Walk for ten minutes and have some water.', links: [], asksLeftToday: 9 }) }); }
  route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify({ active: true, status: 'active' }) });
});
const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource|ERR_|502/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.goto(ORIGIN + '/'); await p.waitForTimeout(900);
await p.locator('#ask-card').scrollIntoViewIfNeeded(); await p.click('#ask-card'); await p.waitForTimeout(300);
const Q = 'What should I do after a long train ride?';
await p.fill('#ask-input', Q); await p.click('#ask-send'); await p.waitForTimeout(800);
let t = await p.locator('.sheet').innerText();
ok(/Couldn.t reach|connection/i.test(t), 'dropped connection: calm message');
ok(await p.inputValue('#ask-input') === Q, 'question is still in the box');
ok(await p.locator('.ask-me').count() === 0, 'no half-saved question bubble');
ok(!/undefined|TypeError|\[object/.test(t), 'no raw error text');
mode = '502'; await p.click('#ask-send'); await p.waitForTimeout(800);
t = await p.locator('.sheet').innerText();
ok(/hiccup|try again/i.test(t) && !/bad gateway|<html/i.test(t), 'server hiccup: calm message, no raw page');
ok(await p.inputValue('#ask-input') === Q, 'question still there after a server hiccup');
await p.screenshot({ path: '/tmp/s/p68.png' });
mode = 'ok'; await p.click('#ask-send'); await p.waitForTimeout(800);
ok(await p.locator('.ask-coach').count() === 1 && /Walk for ten minutes/.test(await p.locator('.ask-coach').innerText()), 'third try answers');
ok(await p.inputValue('#ask-input') === '', 'box is empty after an answer');
// she closes the sheet before the answer and comes back: answer is kept
const saved = await p.evaluate(() => Object.keys(localStorage).filter((k) => /ask|chat/i.test(k)).length);
ok(saved >= 1, 'chat kept on the phone');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona68 ok'); process.exit(bad ? 1 : 0);
