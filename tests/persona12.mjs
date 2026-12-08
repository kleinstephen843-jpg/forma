// KK5 persona 12: finished the 4-week plan yesterday; Home offers a button to make the next plan, which restarts progress.
import { chromium, serve, richSeed, openApp, ds, NOW, data } from './lib/seed.mjs';
import { buildProgram } from '../js/programs.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5422); const b = await chromium.launch();
const s = richSeed(); s.plan = buildProgram({ experience: 'beginner', equipment: ['none'], trouble: [], focus: 'stronger', minutes: 20, workoutDays: [1, 3, 5] });
const start = NOW.getTime() - 29 * 86400000; s.plan.startedAt = start;
s.history = s.plan.weeks.flatMap((w) => w.workouts).map((wk, i) => ({ id: 'p' + i, routineId: 'x', name: wk.name, date: ds(28 - (i * 2)), startedAt: start + i * 86400000 * 2 + 1000, endedAt: start + i * 86400000 * 2 + 1500000, durationSec: 1500, totalSets: 6, volume: 30, planIdx: i, exercises: [] }));
const errs = []; const p = await openApp(b, 5422, s, { errs });
ok(/You finished/.test(await p.innerText('body')), 'finished card shows');
const btn = p.locator('#next-plan'); ok(await btn.count() === 1, 'button present');
ok((await btn.boundingBox()).height >= 48, 'button 48 px');
await btn.click(); await p.waitForTimeout(1200);
ok(/plan/i.test(await p.innerText('.sheet, [role=dialog]').catch(() => '')), 'plan sheet opens');
await b.close(); srv.kill(); ok(!errs.length, 'errors ' + errs.join('|'));
console.log(bad ? bad + ' FAILED' : 'persona12 ok'); process.exit(bad ? 1 : 0);
