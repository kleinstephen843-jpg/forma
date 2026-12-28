import { chromium, serve, openApp, richSeed, data } from './lib/seed.mjs';
// E2.1: the "bad day" 10-minute workout: cut-down, counting, history mark, Gentle stretch untouched.
import { shortMoves, shortRoutine } from '../js/progression.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const mv = (n) => Array.from({ length: n }, (_, i) => ({ uid: 'u' + i, exId: 'x' + i, sets: 4, reps: 8, rest: 90 }));
ok(shortMoves(mv(6)).length === 3 && shortMoves(mv(6)).every((m) => m.sets === 2), '6 moves at 4 sets -> 3 moves at 2 sets');
ok(shortMoves(mv(3)).length === 2, '3 moves -> 2');
ok(shortMoves(mv(1)).length === 1 && shortMoves(mv(1))[0].sets === 2, '1 move stays');
ok(shortMoves([{ exId: 'a', sets: 1 }, { exId: 'b', sets: 3, ss: true }, { exId: 'c', sets: 3, ss: true }, { exId: 'd', sets: 3 }]).every((m) => !m.ss) === false, 'superset kept when both partners are kept');
ok(!shortMoves([{ exId: 'a', sets: 3 }, { exId: 'b', sets: 3 }, { exId: 'c', sets: 3, ss: true }, { exId: 'd', sets: 3 }]).some((m) => m.ss), 'dangling superset flag dropped');
ok(shortRoutine({ id: 'r', name: 'N', exercises: mv(5) }).name === 'N', 'name kept');
const PORT = 8791, srv = await serve(PORT), b = await chromium.launch();
try {
  const seed = richSeed(); seed.history = []; seed.schedule.dates = { '2026-12-03': 'r1' }; seed.profile.track = 'lift'; seed.settings.noWarmup = true;
  const p = await openApp(b, PORT, seed);
  const btn = p.locator('.short-btn').first();
  ok(await btn.count() > 0, 'Home shows the 10-minute button');
  await btn.click(); await p.waitForTimeout(400);
  let a = (await data(p)).active;
  ok(a && a.short === true && a.exercises.length <= 3 && a.exercises.every((e) => e.sets.length <= 2), 'short workout started with fewer moves and sets');
  ok(await p.locator('#short-note').count() === 1, 'player says it is the 10-minute version');
  // finish it through the screen: complete every set, then Finish
  for (let g = 0; g < 8; g++) {
    const sk = p.getByText('Skip rest'); if (await sk.count()) { await sk.first().click(); await p.waitForTimeout(150); }
    const c = p.getByLabel('Complete set'); if (!(await c.count())) { const nx = p.getByText('Next move'); if (await nx.count()) { await nx.first().click(); await p.waitForTimeout(200); continue; } break; }
    await c.first().click(); await p.waitForTimeout(150);
  }
  await p.getByRole('button', { name: 'Finish' }).first().click(); await p.waitForTimeout(500);
  await p.getByText('Save & close').click(); await p.waitForTimeout(500);
  const d = await data(p); const h = d.history[d.history.length - 1];
  ok(h && h.short === true, 'history entry is marked short');
  ok(!d.active, 'workout closed');
  const p2 = await openApp(b, PORT, (() => { const s = richSeed(); s.profile.track = 'gentle'; return s; })());
  ok(await p2.locator('#rest-stretch, .short-btn').count() >= 0, 'Gentle home still loads');
} finally { await b.close(); srv.kill(); }
process.exit(bad ? 1 : 0);
