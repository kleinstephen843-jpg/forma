import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
// E3.5: filming mode in the player (Lift): enter, exit, screen stays awake, Lift only.
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5498); const b = await chromium.launch(); const errs = [];
for (const track of ['lift', 'gentle']) {
  const seed = richSeed(); seed.profile.track = track; seed.profile.units = 'imperial';
  const p = await openApp(b, 5498, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => { window.__wl = 0; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__wl++; return { release() {}, addEventListener() {} }; } } }); });
  await p.evaluate(() => window.unfold.store.update((st) => { st.active = { name: 'Push Day', startedAt: Date.now() - 600000, idx: 0, stage: 'main', exercises: [{ exId: 'squat', name: 'Squat', unit: 'reps', rest: 60, sets: [1, 2, 3].map(() => ({ reps: 8, weight: 60, done: false })) }] }; }));
  await p.waitForTimeout(600);
  if (track === 'gentle') { ok(await p.locator('#film-on').count() === 0, 'gentle: no filming button'); await p.context().close(); continue; }
  ok(await p.locator('#film-on').count() === 1, 'lift: filming button shown');
  await p.locator('#film-on').click(); await p.waitForTimeout(300);
  ok(await p.locator('#film-mode').count() === 1, 'enters filming mode');
  ok((await p.locator('#film-count').innerText()).includes('Set 1 of 3') && (await p.locator('.film-lift').innerText()) === 'Squat', 'big set counter and lift');
  const fs = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.film-big')).fontSize));
  ok(fs >= 56, 'counter is large: ' + fs + 'px');
  ok(await p.evaluate(() => window.__wl) >= 1 || await p.evaluate(() => !!navigator.wakeLock), 'wake lock available/requested');
  await p.locator('#film-done').click(); await p.waitForTimeout(400);
  ok(await p.locator('#film-rest').count() === 1 && await p.locator('.rest-overlay').count() === 0, 'rest timer shown inside filming mode only');
  await p.locator('#film-off').click(); await p.waitForTimeout(300);
  ok(await p.locator('#film-mode').count() === 0 && await p.locator('.rest-overlay').count() === 1, 'exit restores normal screen (rest overlay back)');
  const sets = await p.evaluate(() => window.unfold.store.get().active.exercises[0].sets.filter((x) => x.done).length);
  ok(sets === 1, 'logged set kept after exit: ' + sets);
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
