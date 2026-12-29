// E5.4 closing walks at 375x812: (1) a brand-new 44-year-old Gentle person, days 1-7; (2) Mom's existing profile. Screenshots go to $WALK_DIR if set.
import { chromium, serve, openApp, richSeed, emptySeed, ymd } from './lib/seed.mjs';
import { startFirst30, markDone } from '../js/first30.js';
import { startCapable } from '../js/capable.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5498); const b = await chromium.launch(); const errs = []; const dir = process.env.WALK_DIR;
const clean = (t) => t.length > 200 && !/undefined|NaN|\[object/.test(t);
for (let i = 0; i < 7; i++) {
  const now = new Date(2026, 11, 21 + i, 9); // day 1 = Mon 21 Dec
  const s = emptySeed(new Date(2026, 11, 21, 9)); s.profile.age = 44; s.profile.sex = 'female'; delete s.profile.track;
  s.first30 = startFirst30('2026-12-21'); for (let d = 1; d <= i; d++) s.first30 = markDone({ first30: s.first30 }, d); s.capable = startCapable();
  const p = await openApp(b, 5498, s, { now, errs, width: 375, height: 812 }); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(400);
  const card = await p.locator('#first30-card').innerText().catch(() => '');
  ok(new RegExp('day ' + (i + 1) + '\\b', 'i').test(card), 'day ' + (i + 1) + ': First 30 days card shows day ' + (i + 1));
  ok(clean(await p.locator('body').innerText()), 'day ' + (i + 1) + ': Home reads clean');
  if (i === 0) {
    ok(await p.locator('#capable-card').count() === 1, 'day 1: capable check-in offered');
    if (dir) await p.screenshot({ path: `${dir}/e5walk-day1.png` });
    await p.locator('nav.tabbar >> text=Workouts').click(); await p.waitForTimeout(400);
    await p.getByRole('button', { name: 'Legs', exact: true }).click(); await p.waitForTimeout(500);
    await p.locator('.sheet .ex-card').first().click(); await p.waitForTimeout(500);
    ok(await p.locator('#ex-video-btn').count() === 1 && await p.locator('iframe').count() === 0, 'exercise sheet: chosen video behind a tap, nothing loaded');
    ok(await p.locator('#faq-open').count() === 1, 'exercise sheet: Common questions link');
    if (dir) await p.screenshot({ path: `${dir}/e5walk-sheet.png` });
  }
  if (i === 2) { await p.locator('#capable-4').click(); await p.waitForTimeout(300); ok(await p.locator('#capable-card').count() === 0, 'day 3: one tap answers, card gone'); }
  await p.close();
}
// Mom: existing profile (richSeed has no first30 / capable): nothing new on Home, everything she uses still there.
{ const p = await openApp(b, 5498, richSeed(), { errs, width: 375, height: 812 }); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(400);
  ok(await p.locator('#first30-card').count() === 0 && await p.locator('#capable-card').count() === 0, "Mom: no new cards on Home");
  ok(clean(await p.locator('body').innerText()), 'Mom: Home reads clean');
  for (const t of ['Workouts', 'Nutrition', 'Progress', 'Profile']) { await p.locator('nav.tabbar >> text=' + t).click(); await p.waitForTimeout(350); ok(clean(await p.locator('body').innerText()), 'Mom: ' + t + ' opens clean'); }
  if (dir) await p.screenshot({ path: `${dir}/e5walk-mom.png` });
  const keep = await p.evaluate(() => { const d = window.unfold.store.get(); return !d.first30 && !d.capable; });
  ok(keep, 'Mom: data not changed by opening the app'); await p.close(); }
ok(!errs.length, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close && srv.close(); console.log(bad ? 'FAILED ' + bad : 'e5_walk PASS'); process.exit(bad ? 1 : 0);
