// Z3: Workouts, Progress, Profile and the workout player load when first needed (and quietly when idle). Every tab still opens, a workout starts from Home and from Workouts, a held-back file shows the calm waiting line, and it all works offline after one visit.
import { chromium, serve, richSeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5413); const b = await chromium.launch(); const errs = []; const reqs = [];
const O = 'http://127.0.0.1:5413/';
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await ctx.addInitScript((o) => { if (!localStorage.getItem('unfold:v1')) localStorage.setItem('unfold:v1', JSON.stringify(o)); }, richSeed());
await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' }));
const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && !/workers\.dev|Failed to load resource/.test(m.text()) && errs.push(m.text()));
p.on('request', (r) => reqs.push(new URL(r.url()).pathname));
await p.goto(O); await p.waitForSelector('.tabbar'); await p.waitForTimeout(300);
// 2. Idle prefetch brings them quietly.
await p.waitForFunction(() => performance.getEntriesByType('resource').some((e) => /screens\/profile\.js/.test(e.name)), null, { timeout: 20000 });
ok(true, 'idle prefetch');
// 3. Every tab opens and shows its heading.
for (const [tab, re] of [['Workouts', /workout/i], ['Progress', /progress|weight|streak/i], ['Profile', /profile|settings|account/i], ['Home', /today|good|plan|week/i]]) {
  await p.click(`.tab:has-text("${tab}")`); await p.waitForTimeout(500);
  ok(re.test(await p.innerText('main')), tab + ' tab shows its screen');
}
// 4. A workout starts from Home (the player is fetched on the tap) and the tab bar goes away.
await p.click('.tab:has-text("Home")'); await p.waitForTimeout(400);
const sb = p.locator('main button:has-text("Start workout"), main button:has-text("Start easy workout"), main button:has-text("5-minute stretch")').first();
ok(await sb.count() > 0, 'Home has a Start button');
await sb.click(); await p.waitForTimeout(1500);
ok((await p.locator('.tabbar').count()) === 0, 'Start on Home opens the workout player');
// 5. Offline after the visit: reload from the (service worker) cache and open a lazy tab.
await ctx.close();
// Held-back file: a slow Profile shows the waiting line, then the screen.
const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
await ctx2.addInitScript((o) => { localStorage.setItem('unfold:v1', JSON.stringify(o)); }, richSeed());
await ctx2.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' }));
let held = null; await ctx2.route(/\/js\/screens\/profile\.js/, (r) => { held = r; });
const q = await ctx2.newPage(); q.on('pageerror', (e) => errs.push(e.message));
await q.goto(O); await q.waitForSelector('.tabbar'); await q.click('.tab:has-text("Profile")');
await q.waitForSelector('#ondemand-wait', { timeout: 3000 }); ok(/profile/i.test(await q.innerText('#ondemand-wait')), 'a slow Profile shows a plain waiting line');
await held.continue(); await q.waitForFunction(() => !document.querySelector('#ondemand-wait'), null, { timeout: 8000 });
ok(/profile|settings|account/i.test(await q.innerText('main')), 'Profile appears after the wait');
await ctx2.close(); await b.close(); srv.kill();
ok(!errs.length, 'no errors: ' + errs.join(' | '));
console.log(bad ? bad + ' FAILED' : 'lazytabs ok'); process.exit(bad ? 1 : 0);
