// LB4 part 6 (the workout player read as a first-timer): rows W20 and W25-W27 in QA.md, kept fixed.
// W20 nothing calls the Plan tab "the Planner". W25 counts read "0 of 12 sets done", not "0/12". W26 the weight hint is two plain sentences, no dash, no "bodyweight".
// W27 the exercise sheet writes "1 set", not "1 sets".
import fs from 'node:fs'; import path from 'node:path';
import { chromium, serve, openApp, emptySeed, ROOT } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
for (const f of ['profile', 'home', 'getplan', 'programs']) {
  const src = fs.readFileSync(path.join(ROOT, 'js', 'screens', f + '.js'), 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
  ok(!/(the|your) Planner/.test(src), `W20 ${f}.js never says "the Planner" (the tab is called Plan)`);
}
const srv = await serve(5493); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS;
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const p = await openApp(b, 5493, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  await p.getByRole('button', { name: /^Workouts/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByRole('tab', { name: 'My workouts' }).tap(); await p.waitForTimeout(400);
  const start = p.getByRole('button', { name: /Start/ }).first(); await start.scrollIntoViewIfNeeded(); await start.tap(); await p.waitForTimeout(700);
  await p.getByRole('button', { name: 'Skip warm-up' }).first().tap(); await p.waitForTimeout(600);
  let t = await p.evaluate(() => document.body.innerText);
  ok(/Exercise 1 of 6 · 0 of 12 sets done/.test(t) && !/\d\/\d+ sets/.test(t), 'W25 the player counts sets in words: ' + (t.match(/Exercise.*done/) || [''])[0]);
  ok(/Weight is optional\. Leave it blank for moves with no weights\./.test(t) && !/—\s*leave|bodyweight/.test(t), 'W26 the weight hint is plain');
  ok(await fits(), 'the set screen has no sideways scroll (' + tag + ')');
  if (shots) await p.screenshot({ path: `${shots}/player-${tag}.png`, fullPage: true });
  await p.getByRole('button', { name: /How to do it/ }).tap(); await p.waitForTimeout(600);
  const dose = await p.evaluate(() => [...document.querySelectorAll('.sheet .stat')].map((s) => s.innerText.replace(/\s+/g, ' ').trim()));
  ok(dose.some((d) => /^1 set$/.test(d)) && !dose.some((d) => /^1 sets$/.test(d)), 'W27 one set is written "1 set": ' + dose.join(' | '));
  if (shots) { await p.locator('.sheet .stat').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/howto-${tag}.png` }); }
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Complete set' }).first().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Skip rest' }).tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Finish', exact: true }).tap(); await p.waitForTimeout(700);
  t = await p.evaluate(() => document.body.innerText);
  ok(/1 of 2 sets/.test(t) && /0 of 2 sets/.test(t) && !/\d\/\d sets/.test(t) && await fits(), 'W25 the summary counts sets in words');
  const oneLine = await p.evaluate(() => [...document.querySelectorAll('span.small')].filter((e) => /^\d of \d sets$/.test(e.textContent.trim())).every((e) => e.getClientRects().length === 1));
  ok(oneLine, 'each "1 of 2 sets" count stays on one line (' + tag + ')');
  if (shots) await p.screenshot({ path: `${shots}/summary-${tag}.png`, fullPage: true });
  await p.context().close();
  // W20: with no workout days picked, Calendar reminders points to the Plan tab by its real name.
  const seed = emptySeed(); seed.profile.workoutDays = [];
  const q = await openApp(b, 5493, seed, { errs, dark });
  if (zoom !== 1) await q.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await q.getByRole('button', { name: /^Profile/ }).last().tap(); await q.waitForTimeout(400);
  const cal = q.getByRole('button', { name: /Calendar reminders/ }).first();
  if (await cal.count()) {
    await cal.scrollIntoViewIfNeeded(); await cal.tap(); await q.waitForTimeout(600);
    const s = await q.evaluate(() => { const e = [...document.querySelectorAll('.sheet')].pop(); return e ? e.innerText : ''; });
    ok(!/Planner/.test(s), 'W20 Calendar reminders does not say Planner');
    if (/haven’t picked workout days/.test(s)) ok(/Choose them in Workouts, under Plan/.test(s) && await q.getByRole('button', { name: 'Open Plan', exact: true }).count() === 1, 'W20 it points to Workouts, under Plan: ' + s.replace(/\n+/g, ' | ').slice(0, 200));
    if (shots) await q.screenshot({ path: `${shots}/w20-${tag}.png` });
  } else ok(false, 'Calendar reminders button not found on Profile');
  await q.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'lb4player OK'); process.exit(bad ? 1 : 0);
