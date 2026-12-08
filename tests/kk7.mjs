// KK7: the Dumbbell strength program exists, fits only what she owns, and is offered first for muscle goal + dumbbells.
import { PROGRAMS, buildLibraryProgram, orderedPrograms, programMinutes } from '../js/library.js';
import { byId, hasEquipment } from '../js/data/exercises.js';
import { chromium, serve, emptySeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const p = buildLibraryProgram('dbstrength', { equipment: ['none', 'dumbbells', 'bench'] });
ok(p && p.weeks.length === 8 && p.weeks.every((w) => w.workouts.length === 3), '8 weeks of 3 days');
const ids = p.weeks[0].workouts.flatMap((w) => w.exercises.map((x) => x.exId));
ok(new Set(ids).size === ids.length && p.weeks[0].workouts.every((w) => w.exercises.length === 5), 'five different moves a day, no repeats');
ok(ids.filter((i) => byId[i].equipment.includes('dumbbells')).length >= 8, 'mostly dumbbell moves');
const sets = (w) => p.weeks[w].workouts[0].exercises[0].sets;
ok(sets(7) > sets(0), 'asks for more later: ' + sets(0) + ' to ' + sets(7));
ok(!/cure|treat|diagnos|lose \d|burn fat/i.test(PROGRAMS.find((x) => x.id === 'dbstrength').intro), 'no medical or weight claims');
ok(orderedPrograms({ goal: 'muscle', equipment: ['none', 'dumbbells'] })[0].id === 'dbstrength', 'first for muscle + dumbbells');
ok(orderedPrograms({ goal: 'muscle', equipment: ['none'] })[0].id === 'strong50', 'not first without dumbbells');
ok(orderedPrograms({ goal: 'lose', equipment: ['dumbbells'] })[0].id === 'strong50', 'not first for other goals');
ok(orderedPrograms({ goal: 'muscle', equipment: ['dumbbells'] }).length === PROGRAMS.length, 'nothing hidden');
const srv = await serve(5647); const b = await chromium.launch(); const errs = [];
for (const [dark, scale] of [[false, 1], [true, 1.6]]) {
  const seed = emptySeed(); seed.profile = { ...seed.profile, name: 'Dan', sex: 'male', age: 40, goal: 'muscle', equipment: ['none', 'dumbbells'], experience: 'beginner' };
  const pg = await openApp(b, 5647, seed, { errs, dark });
  await pg.evaluate((s) => { document.documentElement.style.fontSize = (16 * s) + 'px'; }, scale);
  await pg.evaluate(() => window.unfold.nav.go('workouts')); await pg.waitForTimeout(500);
  pg.setDefaultTimeout(5000);
  await pg.getByRole('button', { name: /^Plan$/ }).first().tap().catch(() => pg.getByText(/^Plan$/).first().tap()); await pg.waitForTimeout(400);
  await pg.getByText('Step-by-step plans for strength').first().tap(); await pg.waitForTimeout(600);
  const sheet = await pg.locator('.sheet').innerText().catch(() => '');
  ok(/Dumbbell strength/.test(sheet), 'sheet lists it');
  ok(sheet.indexOf('Dumbbell strength') < sheet.indexOf('Strong at 50'), 'listed first');
  await pg.screenshot({ path: `/tmp/kk7-${dark ? 'dark' : 'light'}.png` });
  await pg.getByText('Dumbbell strength').first().tap(); await pg.waitForTimeout(500);
  ok(/Legs and glutes/.test(await pg.locator('.sheet').innerText()), 'detail shows week 1');
  ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await pg.screenshot({ path: `/tmp/kk7-detail-${dark ? 'dark' : 'light'}.png` });
  await pg.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join('|'));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'kk7 OK'); process.exit(bad ? 1 : 0);
