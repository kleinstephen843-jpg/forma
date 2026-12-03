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
console.log(bad ? 'FAILED' : 'gentle ok (' + EXERCISES.length + ' exercises covered)'); process.exit(bad ? 1 : 0);
