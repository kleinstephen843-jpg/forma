// B5 follow-up: Nutrition left open (no tab switch) across midnight must move to the new, empty day and log water there.
import { chromium, serve, richSeed, IOS_UA, data } from './lib/seed.mjs';
const srv = await serve(8766); const b = await chromium.launch(); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, hasTouch: true, isMobile: true, serviceWorkers: 'block', timezoneId: 'America/New_York' });
await ctx.clock.install({ time: new Date('2026-12-04T04:59:40Z') });
await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, richSeed(new Date('2026-12-03T15:00:00Z')));
const errs = []; const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message)); await p.goto('http://127.0.0.1:8766/'); await p.waitForTimeout(600);
await p.getByRole('button', { name: 'Nutrition', exact: true }).first().click(); await p.waitForTimeout(300);
ok(/Eaten\s*\n?\s*540/.test(await p.locator('body').innerText()), 'before midnight shows 540 eaten');
await p.clock.runFor(120000); await p.waitForTimeout(500);
ok(/Eaten\s*\n?\s*0\b/.test(await p.locator('body').innerText()), 'after midnight shows the new empty day');
await p.getByRole('button', { name: 'Add a glass of water' }).first().click(); await p.waitForTimeout(300);
const w = (await data(p)).water; ok(w['2026-12-03'] === 3 && w['2026-12-04'] === 1, 'water on the right days ' + JSON.stringify(w));
ok(!errs.length, 'errors ' + errs);
await b.close(); srv.kill(); console.log(bad ? 'b5open FAIL' : 'b5open ok'); process.exit(bad ? 1 : 0);
