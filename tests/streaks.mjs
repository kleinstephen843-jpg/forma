import { showedUpStreak, activeWeeksStreak } from '../js/calc.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const now = new Date(2026, 11, 3, 12); // Thu Dec 3 2026
const st = (h = [], water = {}, diary = {}) => ({ history: h.map((d) => ({ date: d, startedAt: new Date(d + 'T10:00:00').getTime() })), water, diary });
ok(showedUpStreak(st(), now).days === 0, 'empty');
ok(showedUpStreak(st([], { '2026-12-03': 2 }), now).days === 1, 'water today');
// Mon, Wed shown; Tue missed (1 pass), today Thu not yet -> streak 2, 1 pass left
let r = showedUpStreak(st(['2026-11-30', '2026-12-02']), now);
ok(r.days === 2 && r.passesLeft === 1, 'one pass used ' + JSON.stringify(r));
// 3 missed in a week breaks
r = showedUpStreak(st(['2026-11-27', '2026-12-03']), now);
ok(r.days === 1, 'broken by 3 misses ' + JSON.stringify(r));
ok(activeWeeksStreak(st(['2026-12-01']), now) === 1, 'week with one workout');
ok(activeWeeksStreak(st([], { '2026-12-01': 1, '2026-12-02': 1, '2026-12-03': 1 }), now) === 1, '3 days = week');
ok(activeWeeksStreak(st([], { '2026-12-01': 1 }), now) === 0, '1 water day not a week');
// A gap of one missed day mid-week keeps the streak and says so (rest day pass), a fully empty week resets it
r = showedUpStreak(st(['2026-11-30', '2026-12-02', '2026-12-03']), now);
ok(r.days === 3 && r.passesLeft === 1, 'streak survives one gap ' + JSON.stringify(r));
ok(showedUpStreak(st(['2026-11-20']), now).days === 0, 'long gap resets quietly');
console.log(bad ? 'FAILED' : 'streaks ok'); process.exit(bad ? 1 : 0);
