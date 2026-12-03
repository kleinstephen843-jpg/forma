import { EXERCISES } from '../js/data/exercises.js';
import { WHY } from '../js/data/why.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const ids = Object.keys(WHY);
ok(ids.length >= 10, 'at least 10 notes');
for (const id of ids) {
  const t = WHY[id];
  ok(EXERCISES.some((e) => e.id === id), id + ' is a real exercise');
  ok(t.length >= 30 && t.length <= 110, id + ' length ' + t.length);
  ok(!/\b(senior|elderly|anti-aging|cure|prevent|treat|osteoporosis|disease)\b/i.test(t), id + ' banned or medical word');
}
console.log(bad ? 'FAILED' : 'why ok'); process.exit(bad ? 1 : 0);
