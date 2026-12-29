// E2 closing walk: a Lock In person lives a week at 375x812 (Mon..Sun), Home read each day. Screenshots go to $WALK_DIR if set.
import { chromium, serve, openApp, richSeed, data, ds, ymd } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5497); const b = await chromium.launch(); const errs = []; const dir = process.env.WALK_DIR;
for (let i = 0; i < 7; i++) {
  const now = new Date(2026, 11, 21 + i, 9); // Mon 21 Dec .. Sun 27 Dec
  const s = richSeed(now); s.profile.track = 'lockin'; s.settings.freezes = 1;
  s.history = (s.history || []).filter((h) => h.date < ymd(new Date(2026, 11, 21)) || i > 1 && h.date !== ymd(new Date(2026, 11, 22)));
  const p = await openApp(b, 5497, s, { now, errs, width: 375, height: 812 }); await p.waitForTimeout(500);
  const t = await p.locator('body').innerText();
  ok(t.length > 200 && !/undefined|NaN|\[object/.test(t), 'day ' + (i + 1) + ' Home reads clean');
  ok(await p.locator('#challenge-card').count() === 1, 'day ' + (i + 1) + ' challenge card');
  if (dir) await p.screenshot({ path: `${dir}/e2walk-day${i + 1}.png` });
  await p.close();
}
await b.close(); srv.close && srv.close();
console.log(errs.length ? 'console errors: ' + errs.slice(0, 3) : ''); if (errs.length) bad++;
console.log(bad ? 'FAILED' : 'e2_walk PASS'); process.exit(bad ? 1 : 0);
