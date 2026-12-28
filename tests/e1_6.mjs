import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
// E1.6: reps in reserve per set (Lift/Prep, off by default). Gentle looks exactly as before.
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5498); const b = await chromium.launch(); const errs = [];
const run = async (track, on) => {
  const seed = richSeed(); seed.profile.units = 'imperial'; seed.profile.track = track; seed.settings = { ...(seed.settings || {}), effortSets: on };
  const p = await openApp(b, 5498, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => window.unfold.store.update((s) => { s.active = { name: 'T', startedAt: Date.now(), idx: 0, stage: 'main', exercises: [
    { exId: 'squat', name: 'Squat', unit: 'reps', rest: 60, sets: [{ reps: 8, weight: 50, done: false }, { reps: 8, weight: 50, done: false }] }] }; }));
  await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(300);
  await p.evaluate(() => window.unfold.store.update((s) => { s.active.restUntil = null; })); await p.waitForTimeout(300); // the rest clock covers the chips until it ends or is skipped
  return p;
};
let p = await run('lift', true);
ok(await p.locator('.rir-row').count() === 1, 'lift + on: chips after a done set');
await p.locator('[data-rir="3"]').click(); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.unfold.store.get().active.exercises[0].sets[0].rir === 3), 'tap saves rir 3');
await p.locator('[data-rir="3"]').click(); await p.waitForTimeout(200);
ok(await p.evaluate(() => window.unfold.store.get().active.exercises[0].sets[0].rir === undefined), 'tap again clears');
await p.context().close();
p = await run('lift', false); ok(await p.locator('.rir-row').count() === 0, 'lift + off: nothing');
await p.context().close();
p = await run('gentle', true); ok(await p.locator('.rir-row').count() === 0, 'gentle: never shown');
await p.context().close();
// Profile switch only on Lift/Prep
for (const [t, want] of [['lift', 1], ['gentle', 0]]) {
  const seed = richSeed(); seed.profile.track = t;
  const q = await openApp(b, 5498, seed, { errs }); await q.waitForSelector('nav.tabbar');
  await q.locator('nav.tabbar').getByText('Profile').first().click(); await q.waitForTimeout(500);
  ok(await q.locator('#effort-sets').count() === want, `profile switch for ${t}: ${want}`);
  await q.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'e1_6 ok'); process.exit(bad ? 1 : 0);
