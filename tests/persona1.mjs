// KK5 persona 1 (woman, 55, new to exercise, sore knees, large text): the first workout shows the sitting version of a move without her having to find it; text at 150% does not scroll sideways.
import { chromium, serve, emptySeed, openApp } from './lib/seed.mjs';
import { buildProgram } from '../js/programs.js';
const srv = await serve(5631); const b = await chromium.launch(); const errs = []; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const now = new Date(2026, 11, 9, 9);
for (const trouble of [['knees'], []]) {
  const seed = emptySeed(now); Object.assign(seed.profile, { name: 'Joan', age: 55, experience: 'beginner', equipment: ['none'], trouble, workoutDays: [1, 3, 5], minutes: 20 });
  seed.plan = { ...buildProgram(seed.profile), startedAt: now.getTime() - 86400000 };
  const p = await openApp(b, 5631, seed, { errs, now });
  await p.evaluate(() => document.documentElement.style.setProperty('font-size', '24px', 'important'));
  await p.getByRole('button', { name: /Start (workout|it today)/ }).first().click(); await p.waitForSelector('.player');
  await p.getByRole('button', { name: 'Skip warm-up' }).last().click().catch(() => {}); await p.waitForTimeout(500);
  const line = await p.locator('#gentle-line').count();
  const first = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).active.exercises[0].exId);
  if (trouble.length) { ok(line === 1, 'sore knees: the first move (' + first + ') shows its sitting version'); ok(/chair|counter|wall/i.test(await p.locator('#gentle-line').innerText()), 'it names the chair or wall'); }
  else ok(line === 0, 'no trouble picked: no extra line');
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), 'no sideways scroll at 150% text');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED ' + bad : 'persona1 OK'); process.exit(bad ? 1 : 0);
