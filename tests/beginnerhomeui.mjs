// EE2c in the app: with "Just my body", Arms and Shoulders now list moves; the new move's sheet opens with its cartoon. Optional SHOTS=dir saves pictures.
import { chromium, serve, emptySeed, openApp } from './lib/seed.mjs';
const srv = await serve(5611); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const shots = process.env.SHOTS; const errs = [];
const b = await chromium.launch();
const seed = emptySeed(); seed.profile.equipment = ['none']; seed.profile.experience = 'beginner';
for (const dark of [false, true]) for (const [g, first] of [['Shoulders', 'Arm Circles'], ['Chest', 'Wall Push-ups']]) {
  {
    const p = await openApp(b, 5611, seed, { errs, dark });
    await p.evaluate(() => window.unfold.nav.go('workouts')); await p.waitForTimeout(300);
    await p.locator('button:has-text("' + g + '")').first().tap(); await p.waitForSelector('.ex-card');
    const names = await p.locator('.ex-card').allInnerTexts();
    ok(names.length >= 2 && names.join(' ').includes(first), g + ' lists ' + first + ' for Just my body: ' + names.length);
    if (shots && g === 'Chest') {
      await p.locator('.ex-card', { hasText: 'Wall Push-ups' }).first().tap(); await p.waitForTimeout(500);
      ok(await p.locator('.sheet svg').count() > 0, 'the Wall Push-ups sheet shows its cartoon');
      await p.screenshot({ path: `${shots}/wall-${dark ? 'dark' : 'light'}.png` });
    }
    await p.context().close();
  }
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'beginnerhomeui OK'); process.exit(bad ? 1 : 0);
