import { suggestNext } from '../js/progression.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const kg = (lb) => lb / 2.2046226218;
const sess = (lb, effort, reps = 10, n = 3) => ({ effort, exercises: [{ exId: 'x', sets: Array.from({ length: n }, () => ({ done: true, weight: kg(lb), reps })) }] });
const o = { units: 'imperial', unit: 'reps', targetReps: 10 };
ok(suggestNext([], 'x', o) === null, 'no history');
ok(suggestNext([sess(10, 'easy')], 'y', o) === null, 'other exercise');
let r = suggestNext([sess(10, 'easy')], 'x', o);
ok(r.kind === 'up' && r.shown === 12.5, 'easy -> up ' + JSON.stringify(r));
r = suggestNext([sess(10, 'just-right')], 'x', o);
ok(r.kind === 'same', 'one just-right stays');
r = suggestNext([sess(10, 'just-right'), sess(10, 'just-right')], 'x', o);
ok(r.kind === 'up', 'two just-right goes up');
r = suggestNext([sess(10, 'tough')], 'x', o);
ok(r.kind === 'same', 'one tough stays');
r = suggestNext([sess(10, 'tough'), sess(10, 'tough')], 'x', o);
ok(r.kind === 'down' && r.shown === 7.5, 'two tough down ' + JSON.stringify(r));
r = suggestNext([sess(10, 'easy', 6)], 'x', o);
ok(r.kind === 'same', 'missed reps never goes up');
r = suggestNext([sess(40, 'easy')], 'x', o);
ok(r.shown === 45, 'bigger step at 40 lb');
ok(suggestNext([sess(0, 'easy')], 'x', o) === null, 'bodyweight skipped');
ok(suggestNext([sess(10, 'easy')], 'x', { ...o, unit: 'sec' }) === null, 'timed skipped');
r = suggestNext([sess(10, 'easy')], 'x', { ...o, units: 'metric' });
ok(r.kind === 'up' && r.shown === 6, 'metric ' + JSON.stringify(r));
// E1.6: reps in reserve
{
  const rs = (lb, rir, effort = null, reps = 10) => ({ effort, exercises: [{ exId: 'x', sets: [{ done: true, weight: kg(lb), reps, rir: 4 }, { done: true, weight: kg(lb), reps, rir }] }] });
  let q = suggestNext([rs(100, 3)], 'x', o);
  ok(q.kind === 'up' && q.shown === 105, 'RIR 3 at target reps goes up ' + JSON.stringify(q));
  q = suggestNext([rs(100, 3, 'tough')], 'x', o);
  ok(q.kind === 'up', 'RIR wins over the feeling');
  q = suggestNext([rs(100, 3, null, 6)], 'x', o);
  ok(q.kind === 'same', 'RIR 3 but missed reps stays');
  q = suggestNext([rs(100, 0)], 'x', o);
  ok(q.kind === 'same', 'one RIR 0 stays');
  q = suggestNext([rs(100, 0), rs(100, 0)], 'x', o);
  ok(q.kind === 'down' && q.shown === 95, 'RIR 0 twice backs off ' + JSON.stringify(q));
  q = suggestNext([rs(100, 1, 'easy')], 'x', o);
  ok(q.kind === 'same', 'RIR 1 stays even if easy');
  q = suggestNext([sess(10, 'easy')], 'x', o);
  ok(q.kind === 'up' && q.shown === 12.5, 'no RIR = old behaviour');
}

console.log(bad ? 'FAILED' : 'progression ok'); process.exit(bad ? 1 : 0);
