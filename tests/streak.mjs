import { touch, view, dots, localDay, addDay, cleanStreak, recordOpen } from '../js/streak.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
let r = touch(null, '2026-12-01');
ok(r.changed && r.streak.current === 1 && r.streak.best === 1 && r.streak.startedOn === '2026-12-01', 'first open = day 1');
let s = r.streak;
ok(!touch(s, '2026-12-01').changed, 'same day counts once');
s = touch(s, '2026-12-02').streak; ok(s.current === 2, 'next day +1');
s = touch(s, '2026-12-03').streak; ok(s.current === 3 && s.best === 3 && s.startedOn === '2026-12-01', 'day 3');
r = touch(s, '2026-12-05'); ok(r.streak.current === 1 && r.streak.best === 3 && r.event === 'restart' && r.previous === 3, 'missed a day restarts at 1, best kept');
// clock set back: never grows, never crashes, never loses
r = touch(s, '2026-11-20'); ok(!r.changed && r.streak.current === 3, 'clock back: unchanged');
ok(!touch(s, '2026-12-02').changed, 'one day back (travel west): unchanged, not punished');
// garbage never crashes
for (const g of [undefined, null, 5, 'x', {}, { current: 'a' }, { lastDay: 'zz' }, { current: -4, best: NaN, lastDay: '2026-12-01' }]) { try { touch(g, '2026-12-02'); view(g, '2026-12-02'); cleanStreak(g); } catch (e) { ok(false, 'throws on ' + JSON.stringify(g)); } }
ok(touch(s, 'garbage').changed === false && touch(s, undefined).changed === false, 'bad today ignored');
ok(cleanStreak({ current: -4, best: NaN, lastDay: '2026-12-01' }).current === 1, 'negative clamps');
// DST days (US spring forward 2026-03-08, fall back 2026-11-01) and month/year/leap edges
for (const [a, b] of [['2026-03-07', '2026-03-08'], ['2026-03-08', '2026-03-09'], ['2026-10-31', '2026-11-01'], ['2026-11-01', '2026-11-02'], ['2026-12-31', '2027-01-01'], ['2028-02-28', '2028-02-29'], ['2028-02-29', '2028-03-01'], ['2026-02-28', '2026-03-01']]) {
  const t = touch({ current: 4, best: 4, lastDay: a, startedOn: addDay(a, -3) }, b);
  ok(t.streak.current === 5, `consecutive ${a} -> ${b}`);
}
ok(touch({ current: 4, best: 4, lastDay: '2026-02-27', startedOn: '2026-02-24' }, '2026-03-01').streak.current === 1, 'skipping Feb 28 restarts');
// localDay uses the phone's local date, midnight boundary
ok(localDay(new Date(2026, 11, 5, 23, 59, 59)) === '2026-12-05' && localDay(new Date(2026, 11, 6, 0, 0, 1)) === '2026-12-06', 'midnight');
// view: before opening today yesterday still counts; two days gap = ended
ok(view(s, '2026-12-04').current === 3 && !view(s, '2026-12-04').ended, 'yesterday still counts before opening');
ok(view(s, '2026-12-05').ended && view(s, '2026-12-05').current === 0 && view(s, '2026-12-05').best === 3, 'lapsed shows ended, best kept');
ok(view(null, '2026-12-05').current === 0, 'no streak');
const d = dots(s, '2026-12-03'); ok(d.length === 14 && d[13].on && d[12].on && d[11].on && !d[10].on, 'dots light the run');
// a year of daily opens
let y = null; let day = '2026-01-01';
for (let i = 0; i < 365; i++) { y = touch(y, day).streak; day = addDay(day, 1); }
ok(y.current === 365 && y.best === 365 && y.startedOn === '2026-01-01', 'a year');
// a clock trick: jumping forward then back never grows past real days
let t = touch(null, '2026-12-01').streak; t = touch(t, '2030-01-01').streak; ok(t.current === 1, 'forward jump restarts');
t = touch(t, '2026-12-02'); ok(!t.changed && t.streak.current === 1, 'back again does not grow');
// recordOpen with a fake store
let st = { profile: null }; const store = { get: () => st, update: (f) => { const c = structuredClone(st); f(c); st = c; } };
ok(recordOpen(store, new Date(2026, 11, 1, 9)) === null && !st.streak, 'nothing before setup');
st.profile = { name: 'A' }; recordOpen(store, new Date(2026, 11, 1, 9)); recordOpen(store, new Date(2026, 11, 1, 20));
ok(st.streak.current === 1, 'twice a day counts once');
recordOpen(store, new Date(2026, 11, 2, 0, 5)); ok(st.streak.current === 2, 'after midnight');
console.log(bad ? 'FAILED' : 'streak ok'); process.exit(bad ? 1 : 0);
