// KK13: (a) days before she joined are never planned/missed, (b) evening card names the plan's workout, (c) no empty weight column for a bodyweight move.
import { chromium, serve, emptySeed, openApp, data } from './lib/seed.mjs';
import { buildProgram } from '../js/programs.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5493); const b = await chromium.launch(); const errs = [];
function seedFor(now) {
  const s = emptySeed(now); s.profile.createdAt = now.getTime(); s.profile.equipment = ['none'];
  const prog = buildProgram(s.profile); s.plan = { ...prog, startedAt: now.getTime() - 1000 };
  s.routines = [{ id: 'st', name: 'Full Body Starter', note: 'Made for you from your answers', exercises: [{ uid: 'u1', exId: 'squat', sets: 2, reps: 10, rest: 30 }] }];
  s.schedule = { weekly: { 1: 'st', 3: 'st', 5: 'st' }, dates: {} };
  s.water = { [`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`]: 1 };
  return { s, prog };
}
const body = (p) => p.evaluate(() => document.body.innerText);
for (const [label, now, count, planned, restFree, tomorrow] of [
  ['Sunday', new Date(2026, 11, 6, 19), /Your first week starts now/, 0, false, /Tomorrow: Week 1 · /],
  ['Wednesday', new Date(2026, 11, 9, 19), /0 of 2 done/, 2, false, /Tomorrow is an easy day/],
  ['Monday', new Date(2026, 11, 7, 19), /0 of 3 done/, 3, true, /Tomorrow is an easy day/],
]) {
  const { s } = seedFor(now);
  const p = await openApp(b, 5493, s, { now, errs });
  const t = await body(p);
  ok(count.test(t), `${label} join: week line ${count}`);
  ok(await p.locator('.week-strip [aria-label*="workout planned"]').count() === planned, `${label} join: ${planned} planned days in the strip`);
  ok(/rest days? free this week/.test(t) === restFree, `${label} join: rest-days-free line ${restFree ? 'shown' : 'hidden'}`);
  ok(tomorrow.test(t) && !/Full Body Starter/.test(t.split('Evening check-in')[1] || ''), `${label}: evening card ${tomorrow}`);
  await p.context().close();
}
{ // later weeks unchanged: a person who joined two weeks ago still sees all 3 planned days
  const now = new Date(2026, 11, 9, 12); const { s } = seedFor(now); s.profile.createdAt = new Date(2026, 10, 20).getTime();
  const p = await openApp(b, 5493, s, { now, errs });
  ok(await p.locator('.week-strip [aria-label*="workout planned"]').count() === 3, 'an older account still has 3 planned days');
  ok(/0 of 3 done/.test(await body(p)), 'an older account: 0 of 3 done');
  await p.context().close();
}
{ // Plan tab "Upcoming" agrees with the plan
  const now = new Date(2026, 11, 6, 19); const { s } = seedFor(now);
  const p = await openApp(b, 5493, s, { now, errs });
  await p.evaluate(() => window.unfold.nav.go('workouts', { tab: 'plan' })); await p.waitForTimeout(500);
  const up = (await body(p)).split('Upcoming')[1] || '';
  ok(/Week 1 · /.test(up) && !/Full Body Starter/.test(up), 'Plan tab Upcoming names the plan workouts');
  await p.context().close();
}
{ // (c) workout player
  const now = new Date(2026, 11, 7, 10); const { s } = seedFor(now); delete s.plan;
  const p = await openApp(b, 5493, s, { now, errs });
  await p.getByRole('button', { name: /Start workout/ }).first().tap(); await p.waitForTimeout(800);
  for (let i = 0; i < 3 && await p.getByRole('button', { name: /^(Skip|Start|Begin|Let.s go)/ }).count(); i++) { await p.getByRole('button', { name: /^(Skip|Start|Begin|Let.s go)/ }).first().tap(); await p.waitForTimeout(500); }
  const t = await body(p);
  ok(/Squats/.test(t), 'player is on Squats');
  ok(!/Weight is optional/.test(t) && await p.locator('.set-row input[aria-label*="weight"]').count() === 0, 'no weight column or note for Just my body');
  ok(await p.locator('#add-weight').count() === 1, '+ Add weight link shown');
  await p.locator('#add-weight').tap(); await p.waitForTimeout(300);
  ok(await p.locator('.set-row input[aria-label*="weight"]').count() >= 1 && /Weight is optional/.test(await body(p)), 'tapping it brings the weight column back');
  await p.screenshot({ path: '/tmp/s/kk13.png' }); await p.context().close();
}
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'kk13 ok'); process.exit(bad ? 1 : 0);
