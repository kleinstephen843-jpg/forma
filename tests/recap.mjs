import { weeklyRecap } from '../js/calc.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const now = new Date(2026, 11, 7, 9); // Mon Dec 7 2026; last week = Nov 30 - Dec 6
const ex = (w) => [{ exId: 'goblet', name: 'Goblet squat', sets: [{ done: true, weight: w, reps: 10 }] }];
const h = (d, w, sec = 1200) => ({ date: d, startedAt: new Date(d + 'T10:00:00').getTime(), durationSec: sec, exercises: ex(w) });
const base = { profile: null, targets: { auto: false, protein: 100 }, diary: {}, water: {}, weights: [] };
ok(weeklyRecap({ ...base, history: [] }, now) === null, 'empty -> null');
let r = weeklyRecap({ ...base, history: [h('2026-11-20', 10), h('2026-12-01', 15), h('2026-12-03', 15)], water: { '2026-12-02': 6 } }, now);
ok(r.workouts === 2 && r.minutes === 40, 'counts ' + JSON.stringify(r));
ok(r.wins.length === 1 && r.wins[0].name === 'Goblet squat', 'win');
ok(r.waterDays === 1, 'water');
r = weeklyRecap({ ...base, history: [h('2026-12-01', 10)] }, now);
ok(r.wins.length === 0, 'no earlier -> no win');
r = weeklyRecap({ ...base, history: [h('2026-12-08', 10)] }, now);
ok(r === null, 'this week excluded');
console.log(bad ? 'FAILED' : 'recap ok'); process.exit(bad ? 1 : 0);
