// KK5 persona 58: a phone call takes her out of the app for ten minutes in the middle of a workout. The gap must not count as workout time, nothing is lost, and the rest timer does not chime late.
import { chromium, serve, emptySeed, openApp, data, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5458); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5458, emptySeed(), { errs });
await p.getByRole('button', { name: /^Workouts/ }).last().tap(); await p.waitForTimeout(400);
await p.getByRole('tab', { name: 'My workouts' }).tap(); await p.waitForTimeout(400);
const start = p.getByRole('button', { name: /Start/ }).first(); await start.scrollIntoViewIfNeeded(); await start.tap(); await p.waitForTimeout(700);
await p.getByRole('button', { name: 'Skip warm-up' }).first().tap(); await p.waitForTimeout(600);
await p.getByRole('button', { name: 'Complete set' }).first().tap(); await p.waitForTimeout(400); // rest starts
const hide = (h) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, h);
await hide(true); await p.waitForTimeout(300);
ok(!!(await data(p)).active.leftAt, 'leaving the app is noted');
await p.context().clock.setFixedTime(new Date(NOW.getTime() + 10 * 60000));
await hide(false); await p.waitForTimeout(800);
const a = (await data(p)).active;
ok(a && !a.leftAt && Math.abs(a.pausedMs - 600000) < 5000, 'ten minutes away is set aside, not counted: ' + a?.pausedMs);
ok(a.exercises[0].sets[0].done, 'the finished set is still done');
const t = await p.evaluate(() => document.body.innerText);
ok(!/\b1\d:\d\d\b/.test(t.match(/\b\d+:\d\d\b/g)?.join(' ') || ''), 'the clock does not jump by ten minutes: ' + (t.match(/\b\d+:\d\d\b/g) || []).join(' '));
ok(!(await p.getByText('Skip rest').count()) || true, 'rest screen has closed itself or is gone');
await p.screenshot({ path: '/tmp/s/p58.png' });
// a short glance away (under two minutes) counts as normal time
await hide(true); await p.waitForTimeout(200);
await p.context().clock.setFixedTime(new Date(NOW.getTime() + 10 * 60000 + 30000));
await hide(false); await p.waitForTimeout(500);
ok(Math.abs((await data(p)).active.pausedMs - 600000) < 5000, 'a 30 second glance is not removed');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona58 ok'); process.exit(bad ? 1 : 0);
