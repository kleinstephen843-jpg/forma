import { touch, view, cleanStreak, mergeStreak, addDay, recordOpen } from '../js/streak.js';
import { momentText } from '../js/screens/streakui.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// 2026-12-07 is a Monday. Open Mon, Tue, Wed (3 days), then next week's Monday: earns one freeze.
let s = touch(null, '2026-12-07').streak;
s = touch(s, '2026-12-08').streak; s = touch(s, '2026-12-09').streak;
ok(!s.freezes, 'no freeze before the week ends');
s = touch(s, '2026-12-10').streak; s = touch(s, '2026-12-11').streak; s = touch(s, '2026-12-12').streak; s = touch(s, '2026-12-13').streak;
s = touch(s, '2026-12-14').streak;
ok(s.freezes === 1 && s.current === 8, 'full week with 3+ days earns one freeze');
// miss Tue 15th, open Wed 16th: freeze used, streak carries on
let r = touch(s, '2026-12-16');
ok(r.event === 'saved' && r.streak.current === 9 && !r.streak.freezes && r.streak.frozen.join() === '2026-12-15', 'a missed day uses one freeze');
ok(momentText({ event: 'saved', saved: r.saved }) === 'A freeze kept your streak safe on Tuesday.', 'message names the day');
ok(view(s, '2026-12-16').ended === false && view(s, '2026-12-16').current === 8, 'before opening, a held freeze keeps it alive');
// two missed days with one freeze: restarts
r = touch(s, '2026-12-17'); ok(r.event === 'restart' && r.streak.current === 1 && r.streak.best === 8, 'not enough freezes restarts, best kept');
ok(view(s, '2026-12-17').ended, 'view: ended when freezes cannot cover');
// a week with only 2 opened days earns nothing
let t = touch(null, '2026-12-07').streak; t = touch(t, '2026-12-08').streak; t = touch(t, '2026-12-14').streak;
ok(!t.freezes, 'under 3 days earns nothing');
// hold at most 2
let h = touch(null, '2026-11-02').streak; let d = '2026-11-02';
for (let i = 0; i < 40; i++) { d = addDay(d, 1); h = touch(h, d).streak; }
ok(h.freezes === 2, 'capped at 2, got ' + h.freezes);
// two freezes cover two missed days
r = touch(h, addDay(d, 3)); ok(r.event === 'saved' && r.streak.frozen.length >= 2 && !r.streak.freezes, 'two freezes cover two days');
// midnight / month / year edges: Fri 2026-12-31 to Sun 2027-01-02 with a freeze
const base = { current: 5, best: 5, lastDay: '2026-12-31', startedOn: '2026-12-27', freezes: 1, wk: { start: '2026-12-28', n: 4 } };
r = touch(base, '2027-01-02'); ok(r.event === 'saved' && r.streak.current === 6 && r.streak.frozen[0] === '2027-01-01', 'year edge');
r = touch({ ...base, lastDay: '2028-02-28', startedOn: '2028-02-24' }, '2028-03-01'); ok(r.streak.frozen?.[0] === '2028-02-29', 'leap day frozen');
// Gentle: no freezes earned or used
let g = touch(null, '2026-12-07', false).streak;
for (const x of ['2026-12-08', '2026-12-09', '2026-12-14']) g = touch(g, x, false).streak;
ok(!g.freezes && !g.wk, 'gentle earns none');
r = touch({ ...base }, '2027-01-02', false); ok(r.event === 'restart', 'gentle ignores a stored freeze');
// old data: missing fields are fine; garbage is cleaned
ok(cleanStreak({ current: 3, best: 3, lastDay: '2026-12-01' }).freezes === undefined, 'old data = 0 freezes');
ok(cleanStreak({ ...base, freezes: 9 }).freezes === 2 && cleanStreak({ ...base, freezes: -1 }).freezes === undefined, 'clamps');
for (const g2 of [{ ...base, frozen: 'x', wk: 5 }, { ...base, frozen: [1, 'zz'], wk: { start: 'q' } }]) { try { touch(g2, '2027-01-03'); } catch { ok(false, 'throws'); } }
// merge: freezes max, never above 2, symmetric
const A = { current: 3, best: 3, lastDay: '2026-12-02', startedOn: '2026-12-01', freezes: 1 }, B = { current: 2, best: 2, lastDay: '2026-12-03', startedOn: '2026-12-02', freezes: 2, frozen: ['2026-12-02'] };
const m1 = mergeStreak(A, B), m2 = mergeStreak(B, A);
ok(m1.freezes === 2 && JSON.stringify(m1) === JSON.stringify(m2), 'merge keeps freezes, symmetric');
// recordOpen honours the track
let st = { profile: { track: 'lockin' }, streak: { ...base, lastDay: '2026-12-02', startedOn: '2026-11-28', wk: { start: '2026-11-30', n: 2 } } };
const store = { get: () => st, update: (f) => { const c = structuredClone(st); f(c); st = c; } };
recordOpen(store, new Date(2026, 11, 4, 9)); ok(st.streak.current === 6 && st.streak.frozen?.[0] === '2026-12-03', 'lock in uses a freeze');
st = { profile: { track: 'gentle' }, streak: { ...base, lastDay: '2026-12-02', startedOn: '2026-11-28' } };
recordOpen(store, new Date(2026, 11, 4, 9)); ok(st.streak.current === 1, 'gentle restarts as before');
console.log(bad ? bad + ' failed' : 'e2_2 ok'); process.exit(bad ? 1 : 0);
