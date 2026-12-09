// KK5 persona 82: she adds a set to a saved plan workout in My workouts; Home's plan card must start her edited version, not the plan's own copy.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
import { buildProgram, planRoutines } from '../js/programs.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5482); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); const prog = buildProgram(seed.profile); seed.plan = { ...prog, startedAt: 1 }; seed.history = [];
const st = { routines: [] }; const mk = planRoutines(st, prog.weeks[0].workouts, () => 'x' + Math.random().toString(36).slice(2, 8));
seed.routines = st.routines; seed.schedule = { weekly: { 4: mk[0].id }, dates: {} };   // Thursday = today
const p = await openApp(b, 5482, seed, { errs });
const base = mk[0].exercises.length;
ok(await p.getByText(new RegExp(base + ' exercises')).count() >= 1, 'before the edit Home says ' + base + ' exercises');
await p.evaluate(() => window.unfold.nav.go('workouts', { tab: 'mine' })); await p.waitForTimeout(400);
await p.getByRole('button', { name: 'Edit' }).first().tap(); await p.waitForTimeout(500);
await p.locator('button', { hasText: /^\+$/ }).first().tap(); await p.waitForTimeout(200);
await p.getByRole('button', { name: 'Save', exact: true }).tap(); await p.waitForTimeout(600);
const d = await data(p); const r = d.routines[0];
ok(r.edited === true, 'her saved workout is marked as edited');
ok(JSON.stringify(r.exercises.map(({ uid, ...x }) => x)) !== JSON.stringify(mk[0].exercises.map(({ uid, ...x }) => x)), 'the edit changed the numbers');
await p.evaluate(() => window.unfold.nav.go('home')); await p.waitForTimeout(500);
await p.getByRole('button', { name: /Start workout|Start it today/ }).first().tap(); await p.waitForTimeout(700);
const act = (await data(p)).active; const got = act.exercises.map((e) => e.sets.length);
ok(JSON.stringify(got) === JSON.stringify(r.exercises.map((x) => x.sets)), 'the workout she starts has her edited sets: ' + got);
await p.screenshot({ path: '/tmp/s/p82b.png' });
await p.screenshot({ path: '/tmp/s/p82.png' });
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona82 ok'); process.exit(bad ? 1 : 0);
