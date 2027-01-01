// Daily streak on Home: chip, sheet, restart message, milestone badge, 160% text, dark. Screenshots to SMOKE_SHOTS.
import { chromium, serve, openApp, richSeed, NOW, data } from './lib/seed.mjs';
const OUT = process.env.SMOKE_SHOTS || '';
const srv = await serve(5312); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const seeded = (daysAgo, cur, best) => { const s = richSeed(NOW); const l = new Date(NOW.getTime() - daysAgo * 86400000); s.streak = { current: cur, best, lastDay: l.toISOString().slice(0, 10), startedOn: '2026-11-01' }; return s; };
const shot = async (p, n) => { if (OUT) await p.screenshot({ path: `${OUT}/${n}.png` }); };
// grows to 7 (milestone)
let p = await openApp(b, 5312, seeded(1, 6, 6), { errs }); await p.waitForTimeout(900);
ok(/7\s*days/.test(await p.innerText('#streak-chip')), 'chip shows 7 days: ' + await p.innerText('#streak-chip'));
ok(/7 days in a row/.test(await p.innerText('#streak-msg')), 'milestone line');
ok((await data(p)).settings.badgesSeen?.includes('streak-7'), 'badge marked seen');
await shot(p, 'streak-home');
await p.click('#streak-chip'); await p.waitForTimeout(300);
const sheet = await p.innerText('.sheet');
ok(/Current streak/.test(sheet) && /Best streak/.test(sheet) && /Miss a day and it starts again/.test(sheet), 'sheet text');
ok(await p.locator('.streak-dot.on').count() === 7, 'seven lit dots');
const bb = await p.locator('#streak-chip').boundingBox(); ok(bb.height >= 48, 'chip tap target');
await shot(p, 'streak-sheet'); await p.context().close();
// restart message
p = await openApp(b, 5312, seeded(4, 23, 23), { errs }); await p.waitForTimeout(900);
ok(/New streak, day 1\. Your best is 23 days\./.test(await p.innerText('#streak-msg')), 'restart message');
ok(!/miss|lost|fail/i.test(await p.innerText('#streak-msg')), 'no shaming');
await shot(p, 'streak-restart'); await p.context().close();
// dark + 160% text
p = await openApp(b, 5312, seeded(1, 11, 11), { errs, dark: true }); await p.addStyleTag({ content: 'html{font-size:160% !important}' }); await p.waitForTimeout(700);
const w = await p.evaluate(() => document.documentElement.scrollWidth); ok(w <= 391, 'no sideways scroll at 160%: ' + w);
await shot(p, 'streak-dark160'); await p.context().close();
// 320 px, 160% text: the sheet's 14 day dots stay inside the sheet
p = await openApp(b, 5312, seeded(1, 11, 11), { errs }); await p.setViewportSize({ width: 320, height: 640 }); await p.addStyleTag({ content: 'html{font-size:160% !important}' }); await p.waitForTimeout(500);
await p.click('#streak-chip'); await p.waitForTimeout(300);
const over = await p.evaluate(() => { const d = document.querySelector('.streak-dots'); const sh = document.querySelector('.sheet').getBoundingClientRect(); return [...d.querySelectorAll('.streak-dot-col')].filter((c) => { const r = c.getBoundingClientRect(); return r.right > sh.right + 1 || r.left < sh.left - 1; }).length + (d.scrollWidth > d.clientWidth + 1 ? 100 : 0); });
ok(over === 0, 'day dots inside the sheet at 320/160%: ' + over); await p.context().close();
ok(!errs.length, 'console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'streakui ok'); process.exit(bad ? 1 : 0);
