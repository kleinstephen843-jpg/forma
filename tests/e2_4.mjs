// E2.4: levels and points. Pure maths, then Home chip, level-up moment, Progress card and the Profile switch.
import { pointsFor, levelFor, pointsOn, POINTS } from '../js/points.js';
import { chromium, serve, openApp, richSeed, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const item = (protein) => ({ name: 'x', calories: 100, protein });
const st = (o = {}) => ({ profile: { track: 'lift' }, settings: {}, targets: { protein: 100 }, history: [], diary: {}, ...o });
// points table
ok(pointsFor(st()).total === 0, 'empty = 0');
ok(pointsFor(st({ history: [{ id: 'a' }] })).total === POINTS.workout, 'workout 10');
ok(pointsFor(st({ history: [{ id: 'a', short: true }] })).total === 5, 'short workout 5');
ok(pointsFor(st({ diary: { '2026-12-01': { breakfast: [item(10)] } } })).total === 3, 'food day 3');
ok(pointsFor(st({ diary: { '2026-12-01': { breakfast: [item(60)], lunch: [item(40)] } } })).total === 5, 'food + protein goal 5, once per day');
ok(pointsFor(st({ history: [{ id: 'a', prs: [{}, {}] }] })).total === 20, 'workout + 2 personal bests');
// no double counting; deleting takes points back
const s1 = st({ history: [{ id: 'a' }, { id: 'b' }] }); ok(pointsFor(s1).total === pointsFor(s1).total && pointsFor(s1).total === 20, 'stable on repeat');
s1.history.pop(); ok(pointsFor(s1).total === 10, 'delete takes points back');
const s2 = st({ diary: { d: { breakfast: [item(120)] } } }); s2.diary.d.breakfast[0].protein = 10; ok(pointsFor(s2).total === 3, 'edit under goal takes protein points back');
delete s2.diary.d; ok(pointsFor(s2).total === 0, 'removing the day = 0');
try { pointsFor({}); pointsFor({ history: [null, 5, 'x'], diary: { a: null } }); ok(true, 'odd data safe'); } catch { ok(false, 'throws'); }
// levels
ok(levelFor(0).name === 'Starter' && levelFor(29).name === 'Starter' && levelFor(30).name === 'Regular' && levelFor(100).name === 'Committed' && levelFor(250).name === 'Locked In' && levelFor(500).name === 'Unstoppable' && levelFor(99999).name === 'Legend', 'ladder');
ok(levelFor(10).toNext === 20 && levelFor(2000).next === null && levelFor(1000).pct === 100, 'to next and top');
ok(pointsOn(st()) && pointsOn(st({ profile: { track: 'lockin' } })) && !pointsOn(st({ profile: { track: 'gentle' } })) && !pointsOn(st({ profile: {} })) && !pointsOn(st({ settings: { hidePoints: true } })), 'only Lock In and Lift, hide switch');

const srv = await serve(5497); const b = await chromium.launch(); const errs = [];
const seed = (track, extra = {}) => { const s = richSeed(); s.profile.track = track; Object.assign(s.settings, extra); return s; };
{ // Lift: chip, no moment on first look, then a level-up when she crosses a line
  const s = seed('lift'); const p = await openApp(b, 5497, s, { errs });
  const pts = pointsFor(s).total;
  ok(await p.locator('#level-chip').count() === 1, 'chip on Home (' + pts + ' pts)');
  ok(await p.locator('#level-up').count() === 0, 'no level-up on first look');
  const d = await data(p); ok(d.settings.levelSeen === levelFor(pts).index, 'level recorded silently');
  await p.locator('#level-chip').click(); ok(await p.locator('#level-more').count() === 1, 'chip opens details');
  await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('unfold:v1')); d.settings.levelSeen = 0; localStorage.setItem('unfold:v1', JSON.stringify(d)); sessionStorage.setItem('s', '1'); });
  await p.reload(); await p.waitForTimeout(800);
  const up = levelFor(pts).index > 0;
  ok((await p.locator('#level-up').count() === 1) === up, 'level-up moment shows when the level went up');
  if (up) { await p.locator('#level-up-ok').click(); await p.waitForTimeout(300); ok(await p.locator('#level-up').count() === 0, 'closes'); ok((await data(p)).settings.levelSeen === levelFor(pts).index, 'seen saved'); }
  await p.getByRole('button', { name: /Progress/ }).first().click().catch(() => {}); await p.waitForTimeout(500);
  ok(await p.locator('#level-card').count() === 1, 'Progress card');
  await p.context().close();
}
{ // Gentle: nothing
  const p = await openApp(b, 5497, seed('gentle'), { errs });
  ok(await p.locator('#level-chip').count() === 0, 'Gentle sees no level chip');
  await p.context().close();
}
{ // Hidden by the Profile switch
  const p = await openApp(b, 5497, seed('lockin', { hidePoints: true }), { errs });
  ok(await p.locator('#level-chip').count() === 0, 'hidden when switched off');
  await p.context().close();
}
{ // Profile switch turns it off and on
  const p = await openApp(b, 5497, seed('lockin'), { errs });
  await p.getByLabel('Profile').click(); await p.waitForTimeout(500);
  await p.locator('#points-row input').uncheck(); await p.waitForTimeout(200);
  ok((await data(p)).settings.hidePoints === true, 'switch hides points');
  await p.locator('#points-row input').check(); await p.waitForTimeout(200);
  ok(!(await data(p)).settings.hidePoints, 'switch shows points again');
  await p.context().close();
}
{ // Gentle Profile has no switch
  const p = await openApp(b, 5497, seed('gentle'), { errs });
  await p.getByLabel('Profile').click(); await p.waitForTimeout(500);
  ok(await p.locator('#points-row').count() === 0, 'no switch for Gentle');
  await p.context().close();
}
ok(errs.filter((e) => !/503|Failed to load|workers\.dev|CORS/.test(e)).length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
