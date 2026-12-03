import { weekSummary } from '../js/weekcard.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const now = new Date(2026, 11, 9, 9); // Wed
const h = (d, id, done = true) => ({ date: d, startedAt: new Date(d + 'T10:00:00').getTime(), durationSec: 1800, exercises: [{ exId: id, name: id, sets: [{ done, weight: 1, reps: 5 }] }] });
let r = weekSummary({ history: [], schedule: { weekly: {} } }, now);
ok(r.workouts === 0 && r.primary.length === 0, 'empty');
r = weekSummary({ history: [h('2026-12-08', 'goblet-squat'), h('2026-11-20', 'goblet-squat')], schedule: { weekly: {} } }, now);
ok(r.workouts === 1 && r.minutes === 30 && r.primary.length > 0, 'one this week ' + JSON.stringify(r));
r = weekSummary({ history: [h('2026-12-08', 'goblet-squat', false)], schedule: { weekly: {} } }, now);
ok(r.primary.length === 0, 'undone sets ignored');
console.log(bad ? 'FAILED' : 'weekcard ok'); process.exit(bad ? 1 : 0);
