// KK5 persona 37: one-handed. Swiping sideways on the food diary changes day (arrows at the top are not the only way),
// does not fire from the screen edge or inside a text box, and a mostly-vertical scroll never changes the day.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5439); const b = await chromium.launch();
const errs = []; const p = await openApp(b, 5439, richSeed(), { errs });
await p.locator('nav.tabbar').getByText(/Nutrition/i).first().click(); await p.waitForTimeout(500);
const label = () => p.locator('.date-btn b').innerText();
const swipe = (x1, y1, x2, y2, sel = '.screen') => p.evaluate(([x1, y1, x2, y2, sel]) => {
  const el = document.querySelector(sel); const mk = (type, x, y) => { const e = new Event(type, { bubbles: true, cancelable: true }); const t = { clientX: x, clientY: y, identifier: 1, target: el }; e.touches = type === 'touchend' ? [] : [t]; e.changedTouches = [t]; el.dispatchEvent(e); };
  mk('touchstart', x1, y1); mk('touchend', x2, y2); }, [x1, y1, x2, y2, sel]);
ok((await label()) === 'Today', 'starts on Today');
await swipe(300, 400, 120, 410); await p.waitForTimeout(200); ok((await label()) === 'Today', 'swipe left on Today does nothing (no future)');
await swipe(100, 400, 300, 410); await p.waitForTimeout(200); const y = await label(); ok(y !== 'Today', 'swipe right goes to an earlier day: ' + y);
await swipe(300, 400, 120, 410); await p.waitForTimeout(200); ok((await label()) === 'Today', 'swipe left comes back to Today');
await swipe(100, 400, 300, 700); await p.waitForTimeout(200); ok((await label()) === 'Today', 'a diagonal / vertical drag does not change day');
await swipe(10, 400, 300, 410); await p.waitForTimeout(200); ok((await label()) === 'Today', 'a swipe that starts at the screen edge is left to the phone');
await swipe(100, 400, 130, 410); await p.waitForTimeout(200); ok((await label()) === 'Today', 'a tiny drag does not change day');
ok(!errs.length, 'no console errors ' + errs.slice(0, 2).join('|'));
await p.screenshot({ path: '/tmp/s/p37-final.png' });
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona37 ok'); process.exit(bad ? 1 : 0);
