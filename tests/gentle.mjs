import { EXERCISES } from '../js/data/exercises.js';
import { GENTLE } from '../js/data/gentle.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
for (const e of EXERCISES) {
  const g = GENTLE[e.id];
  ok(Array.isArray(g) && g.length === 2, e.id + ' has [how, cue]');
  if (!g) continue;
  ok(g[0].length >= 30, e.id + ' how is too short');
  ok(g[1].length >= 8, e.id + ' cue is too short');
  ok(!/\b(senior|elderly)\b/i.test(g.join(' ')), e.id + ' banned word');
}
ok(Object.keys(GENTLE).every((k) => EXERCISES.some((e) => e.id === k)), 'no stray gentle entries');
import { RESETS, resetRoutine } from '../js/data/resets.js';
ok(RESETS.length >= 3, 'three resets');
for (const r of RESETS) {
  ok(r.exercises.length >= 4 && r.exercises.length <= 7, r.id + ' size');
  for (const x of r.exercises) {
    const e = EXERCISES.find((q) => q.id === x.exId);
    ok(e, r.id + ' real move ' + x.exId);
    ok(e && e.easier && e.easier.length > 10, r.id + ' ' + x.exId + ' has an easier version');
    ok(e && e.level === 'beginner', r.id + ' ' + x.exId + ' beginner level');
    ok(e && (x.sets * x.reps * (e.kind === 'hold' ? 1 : 4) + x.sets * x.rest) / 60 * 6 < 14, r.id + ' ' + x.exId + ' short');
  }
  ok(!/\b(senior|elderly)\b|fix|cure|treat/i.test(r.name + r.blurb), r.id + ' banned words');
  ok(resetRoutine(r, () => 'u').exercises.every((x) => x.uid), r.id + ' routine builds');
}
console.log(bad ? 'FAILED' : 'gentle ok (' + EXERCISES.length + ' exercises covered)'); process.exit(bad ? 1 : 0);
