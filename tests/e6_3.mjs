import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
import { allMoments, plan, record, prEvents } from '../js/moments.js';
// E6.3: big moments. Triggers, one per visit, no flood for old data, Gentle calm, reduced motion.
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const set = (w) => ({ weight: w, reps: 5, done: true });
const sess = (d, w) => ({ date: d, startedAt: Date.parse(d + 'T12:00:00Z'), exercises: [{ exId: 'bench', name: 'Bench Press', sets: [set(w)] }] });
const hist = [sess('2026-12-01', 50), sess('2026-12-03', 55)];
// triggers
ok(prEvents(hist).length === 1 && prEvents(hist)[0].name === 'Bench Press', 'a heavier set than before is a personal best (the first ever is not)');
ok(allMoments({ profile: {}, history: hist }).some((m) => m.kind === 'pb'), 'pb moment');
ok(allMoments({ profile: {}, streak: { current: 7 } }).some((m) => m.id === 'streak-7') && !allMoments({ profile: {}, streak: { current: 6 } }).some((m) => m.kind === 'streak'), 'streak 7 yes, 6 no');
ok(['streak-7', 'streak-30', 'streak-100'].every((id) => allMoments({ profile: {}, streak: { current: 100 } }).some((m) => m.id === id)), '7, 30, 100');
ok(allMoments({ profile: { track: 'lockin' }, settings: { challengeBadges: [{ week: '2026-12-21', id: 'workouts' }] } }).some((m) => m.id === 'ch-2026-12-21'), 'challenge won');
const planState = { profile: {}, plan: { startedAt: 1, weeks: [{ week: 1, workouts: [{ name: 'A', letter: 'A' }] }] }, history: [{ planIdx: 0, startedAt: 5, exercises: [] }] };
ok(allMoments(planState).some((m) => m.kind === 'plan'), 'finished plan');
ok(allMoments(null).length === 0 && allMoments({ history: 'junk', settings: { challengeBadges: 5 } }).length === 0, 'damaged data: nothing, no crash');
// first look records, shows nothing (old data never floods)
let s = { profile: {}, history: hist, streak: { current: 30 }, settings: {} };
let p = plan(s, '2026-12-30'); ok(p.init && !p.show && p.seen.length >= 3, 'first look: recorded as seen, nothing shown');
s.settings = {}; record(s.settings, p); ok(!plan(s, '2026-12-30').show, 'second look: nothing new');
// one per visit: a plan finish and a streak at once -> one shown (the plan), both logged
s.history = [...hist, { planIdx: 0, startedAt: 9e11, exercises: [] }]; s.plan = planState.plan; s.streak = { current: 100 };
p = plan(s, '2026-12-30'); ok(p.show && p.show.kind === 'plan' && p.log.length >= 2, 'several at once: ONE shown (plan first), the rest only logged (' + p.log.length + ')');
record(s.settings, p); ok(plan(s, '2026-12-30').show === null && s.settings.momentLog.length === p.log.length, 'after that: none, and the history lines are kept');
ok(plan({ ...s, settings: { momentsSeen: [], momentLog: new Array(120).fill({}) } }, 'x').log.length >= 0 && (record(s.settings = { momentsSeen: [], momentLog: new Array(120).fill({}) }, { seen: ['a'], log: [{ id: 'a' }] }), s.settings.momentLog.length === 100), 'history is capped at 100');
const g = allMoments({ profile: { track: 'gentle' }, streak: { current: 7 } })[0], l = allMoments({ profile: { track: 'lift' }, streak: { current: 7 } })[0];
ok(g.title !== l.title && !/!|crush|smash|beast/i.test(JSON.stringify(g)), 'Gentle words are calm and different');
// screens
const srv = await serve(5501); const b = await chromium.launch(); const errs = [];
async function visit(track, reduce, now) {
  const seed = richSeed(); seed.profile.track = track; seed.settings = seed.settings || {}; seed.settings.momentsSeen = []; seed.streak = { current: 7, best: 7, last: '2026-12-30' };
  seed.history = [...(seed.history || []), sess('2026-12-29', 30), sess('2026-12-30', 99)];
  const pg = await openApp(b, 5501, seed, { errs, now, width: 375, height: 812, reduce }); await pg.waitForSelector('nav.tabbar'); await pg.waitForTimeout(600);
  return pg;
}
let pg = await visit('lift', false, '2026-12-30T10:00:00');
ok(await pg.locator('#moment').count() === 1, 'Lift: a moment shows on Home');
ok(await pg.locator('#moment').evaluate((e) => e.getAttribute('data-kind')) !== null && await pg.locator('.confetti').count() >= 0, 'moment kind set');
await pg.locator('#moment-ok').click(); await pg.waitForTimeout(300);
ok(await pg.locator('#moment').count() === 0, 'closes with Keep going');
await pg.locator('nav.tabbar >> text=Progress').click(); await pg.waitForTimeout(500);
ok(await pg.locator('#moments-log').count() === 1, 'Progress shows the Big moments history');
await pg.locator('nav.tabbar >> text=Home').click(); await pg.waitForTimeout(500);
ok(await pg.locator('#moment').count() === 0, 'back on Home: not shown again');
pg = await visit('gentle', false, '2026-12-30T10:00:00');
ok(await pg.locator('#moment').count() === 1 && await pg.locator('.confetti').count() === 0, 'Gentle: a calm moment, no confetti');
pg = await visit('lift', true, '2026-12-30T10:00:00');
ok(await pg.locator('#moment').count() === 1 && await pg.locator('.confetti').count() === 0, 'Reduce motion: the moment shows, no confetti');
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
