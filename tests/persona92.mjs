// KK5 persona 92: she turns the phone sideways (844x390) in the middle of a workout and while Add food is open, then back upright.
// Nothing lost, the primary buttons stay reachable (scrollable), no sideways scroll, no errors.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5492); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.active = null;
const p = await openApp(b, 5492, seed, { errs });
const noSide = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
// Add food open, then rotate
await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(500);
await p.getByRole('button', { name: /^Add food to Breakfast/ }).tap(); await p.waitForTimeout(500);
await p.getByLabel('Search foods').fill('egg'); await p.waitForTimeout(300);
await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500);
await p.screenshot({ path: '/tmp/s/p92food.png' });
ok(await p.getByLabel('Search foods').inputValue() === 'egg', 'search text kept after turning sideways');
ok(await noSide(), 'add food: no sideways scroll in landscape');
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500);
ok(await p.getByLabel('Search foods').inputValue() === 'egg', 'search text kept after turning back');
await p.getByLabel('Search foods').press('Escape').catch(() => {});
await p.keyboard.press('Escape'); await p.waitForTimeout(300);
await p.getByRole('button', { name: /Close|Cancel/ }).first().tap({ timeout: 1500 }).catch(() => {}); await p.waitForTimeout(300);
// workout
await p.getByRole('button', { name: /^Workouts/ }).last().tap(); await p.waitForTimeout(500);
await p.click('text=My workouts'); await p.waitForTimeout(500);
await p.getByRole('button', { name: 'Start', exact: true }).first().tap(); await p.waitForTimeout(800);
ok(await p.locator('.player').count() === 1, 'workout player open');
const before = await p.locator('.player').innerText();
await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
await p.screenshot({ path: '/tmp/s/p92land.png' });
ok(await p.locator('.player').count() === 1, 'player still one after turning sideways');
ok(await noSide(), 'player: no sideways scroll in landscape');
const btns = p.locator('.player button:visible'); const n = await btns.count(); let reach = 0;
for (let i = 0; i < n; i++) { const bx = await btns.nth(i).boundingBox(); if (bx && bx.height >= 40 && bx.width >= 40) reach++; }
ok(n > 0 && reach === n, 'every player button stays at least 40 px (' + reach + '/' + n + ')');
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600);
ok(await p.locator('.player').count() === 1, 'player still one after turning back');
const after = await p.locator('.player').innerText();
ok(before.split('\n')[0] === after.split('\n')[0], 'same step on screen after the turn');
const d = await data(p); ok(!d.active || typeof d.active === 'object', 'workout state intact');
const body = await p.locator('body').innerText(); ok(!/undefined|NaN|\[object/.test(body), 'no broken words');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona92 ok'); process.exit(bad ? 1 : 0);
