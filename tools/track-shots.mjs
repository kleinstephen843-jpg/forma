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
  try { await tab(/Home/i); await p.getByRole('button', { name: /Start workout|Start today|5-minute stretch|Start/ }).first().click({ timeout: 3000 }); await p.waitForTimeout(700); const g = p.getByText('Got it', { exact: true }); if (await g.count()) await g.first().click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(300); await p.screenshot({ path: out + tag.replace('%S', 'player') }); } catch (e) { console.log('no player', track, dark); }
  await p.context().close();
}
await b.close(); srv.close?.(); console.log(errs.length ? 'errors: ' + errs.join(' | ') : 'done'); process.exit(0);
