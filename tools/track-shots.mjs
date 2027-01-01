// E7.3: screenshots of Home, Workouts, the player and Progress for the four tracks, light and dark, at 375x812.
// Usage: node tools/track-shots.mjs   (writes marketing/tracks/<track>-<screen>-<light|dark>.png)
import { chromium, serve, openApp, richSeed, ROOT } from '../tests/lib/seed.mjs';
const out = ROOT + '/marketing/tracks/';
const srv = await serve(5531); const b = await chromium.launch(); const errs = [];
for (const track of ['gentle', 'lockin', 'lift', 'prep']) for (const dark of [false, true]) {
  const seed = richSeed(); seed.profile.track = track; seed.profile.units = 'metric';
  const p = await openApp(b, 5531, seed, { errs, dark, width: 375, height: 812, scale: 1 }); await p.waitForSelector('nav.tabbar');
  const tag = `${track}-%S-${dark ? 'dark' : 'light'}.png`;
  await p.waitForTimeout(500); await p.screenshot({ path: out + tag.replace('%S', 'home') });
  const tab = async (re) => { await p.locator('nav.tabbar').getByRole('button', { name: re }).or(p.locator('nav.tabbar a', { hasText: re })).first().click(); await p.waitForTimeout(500); };
  await tab(/Workouts?/i); await p.screenshot({ path: out + tag.replace('%S', 'workouts') });
  await tab(/Progress/i); await p.screenshot({ path: out + tag.replace('%S', 'progress') });
  // Player: open the track's own planned workout (Lift's barbell day, Prep's gym day), not Home's 5-minute stretch,
  // and clear the seed's "new badges" toast and confetti so the shot shows the workout (2026-12-31).
  const startBtn = async () => { for (const re of [/^Start workout/i, /^Start it today instead/i, /^Start today/i, /^Start\b/i]) { const l = p.getByRole('button', { name: re }); if (await l.count()) return l.first(); } return p.getByRole('button', { name: /5-minute stretch/i }).first(); };
  const clean = () => p.evaluate(() => { document.querySelectorAll('.confetti, .toast').forEach((e) => e.remove()); });
  try { await tab(/Home/i); await p.waitForTimeout(2800); await clean(); await (await startBtn()).click({ timeout: 3000 }); await p.waitForTimeout(700); const g = p.getByText('Got it', { exact: true }); if (await g.count()) await g.first().click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(300); await clean(); await p.screenshot({ path: out + tag.replace('%S', 'player') }); } catch (e) { console.log('no player', track, dark); }
  await p.context().close();
}
await b.close(); srv.close?.(); console.log(errs.length ? 'errors: ' + errs.join(' | ') : 'done'); process.exit(0);
