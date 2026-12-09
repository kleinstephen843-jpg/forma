// KK5 persona 73: she switches programs on day 3 and back again. My workouts must not fill up with copies; nothing is removed; the schedule points at real routines.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5473); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5473, richSeed(), { errs });
const go = async (name) => { await p.evaluate(() => window.unfold.nav.go('workouts', { tab: 'plan' })); await p.waitForTimeout(400); await p.click('text=Step-by-step plans'); await p.waitForTimeout(300); await p.click('text=' + name); await p.click('text=Start this program'); await p.waitForTimeout(300); const sw = p.locator('button:has-text("Switch")'); if (await sw.count()) await sw.click(); await p.waitForTimeout(700); };
await go('Better balance'); const n1 = (await data(p)).routines.length;
await go('Short on time'); const n2 = (await data(p)).routines.length;
await go('Better balance'); const d = await data(p);
ok(d.plan.id === 'balance', 'plan is Better balance again');
ok(d.routines.length === n2, 'switching back added no copies: ' + n1 + ' -> ' + n2 + ' -> ' + d.routines.length);
const names = d.routines.map((r) => r.name); ok(new Set(names).size === names.length, 'no two workouts share a name');
ok(d.routines.some((r) => r.id === 'r1'), 'her own workout is still saved');
const ids = new Set(d.routines.map((r) => r.id)); ok(Object.values(d.schedule.weekly).every((id) => ids.has(id)), 'every scheduled day points at a saved workout');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona73 ok'); process.exit(bad ? 1 : 0);
