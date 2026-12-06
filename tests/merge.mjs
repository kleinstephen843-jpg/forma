// Phase 22 B3: table-driven tests for the three-way merge (js/merge.js). No browser needed.
import { mergeData } from '../js/merge.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const day = (n) => new Date(Date.UTC(2026, 0, 1) + n * 864e5).toISOString().slice(0, 10);
const item = (id, kcal, extra = {}) => ({ id, name: 'Food ' + id, calories: kcal, ...extra });
const doc = (o = {}) => ({ profile: { name: 'Mom' }, diary: {}, history: [], routines: [], weights: [], activities: [], myFoods: [], savedMeals: [], measurements: [], water: {}, settings: {}, targets: { calories: 1800 }, ...o });
const ids = (a) => a.map((x) => x.id).join(',');

// 1. Same day edited on two phones: different items both kept
{
  const base = doc({ diary: { [day(0)]: { breakfast: [item('a', 200)], lunch: [] } } });
  const A = structuredClone(base); A.diary[day(0)].lunch.push(item('b', 400));
  const B = structuredClone(base); B.diary[day(0)].breakfast.push(item('c', 100));
  const m = mergeData(base, A, B, true);
  ok(ids(m.diary[day(0)].breakfast) === 'a,c' && ids(m.diary[day(0)].lunch) === 'b', 'same day, two phones: both additions kept');
}
// 2. Same item edited on both: newest wins (and flips with localNewer)
{
  const base = doc({ diary: { [day(0)]: { breakfast: [item('a', 200)] } } });
  const A = structuredClone(base); A.diary[day(0)].breakfast[0].calories = 250;
  const B = structuredClone(base); B.diary[day(0)].breakfast[0].calories = 300;
  ok(mergeData(base, A, B, true).diary[day(0)].breakfast[0].calories === 250, 'both edited: local newer wins');
  ok(mergeData(base, A, B, false).diary[day(0)].breakfast[0].calories === 300, 'both edited: account newer wins');
}
// 3. Workout deleted on one, edited on the other: newest wins; deleted on one and untouched on other = deleted
{
  const w = { id: 'w1', name: 'Legs', date: day(1), totalSets: 9 };
  const base = doc({ history: [w, { id: 'w2', name: 'Arms', date: day(2) }] });
  const A = structuredClone(base); A.history = A.history.filter((x) => x.id !== 'w1');
  const B = structuredClone(base); B.history[0].totalSets = 12;
  ok(ids(mergeData(base, A, B, true).history) === 'w2', 'delete is newer than edit: stays deleted');
  const m = mergeData(base, A, B, false);
  ok(ids(m.history) === 'w1,w2' && m.history[0].totalSets === 12, 'edit is newer than delete: edit kept');
  const B2 = structuredClone(base);
  ok(ids(mergeData(base, A, B2, false).history) === 'w2', 'deleted on one phone, untouched on the other: deleted');
  ok(ids(mergeData(base, B2, A, true).history) === 'w2', '...and the other way round');
}
// 4. Offline for a week: 7 days of logs on A, B added 3 days of its own
{
  const base = doc();
  const A = structuredClone(base), B = structuredClone(base);
  for (let i = 0; i < 7; i++) A.diary[day(i)] = { breakfast: [item('a' + i, 300)] };
  for (let i = 5; i < 10; i++) { B.diary[day(i)] ||= { breakfast: [] }; B.diary[day(i)].breakfast.push(item('b' + i, 100)); }
  const m = mergeData(base, A, B, false);
  ok(Object.keys(m.diary).length === 10, 'a week offline: all 10 days present');
  ok(ids(m.diary[day(5)].breakfast) === 'a5,b5', 'overlapping day keeps both phones\' entries');
}
// 5. Clock skew of a day: only the localNewer flag decides, and merging never throws or loses records
{
  const base = doc({ weights: [{ date: day(0), kg: 70 }] });
  const A = structuredClone(base); A.weights.push({ date: day(1), kg: 69.5 });
  const B = structuredClone(base); B.weights.push({ date: day(2), kg: 69 });
  const m = mergeData(base, A, B, true);
  ok(m.weights.length === 3 && m.weights.map((w) => w.date).join() === [day(0), day(1), day(2)].join(), 'weigh-ins from both kept, in date order');
}
// 6. Two weigh-ins on one date on one phone stay two records
{
  const base = doc();
  const A = structuredClone(base); A.weights.push({ date: day(0), kg: 70 }, { date: day(0), kg: 70.2 });
  const m = mergeData(base, A, doc(), true);
  ok(m.weights.length === 2, 'two weigh-ins the same day both survive');
}
// 7. Single values: newest change wins; untouched side never reverts it
{
  const base = doc();
  const A = structuredClone(base); A.targets.calories = 1700;
  const B = structuredClone(base); B.settings.gentle = true;
  const m = mergeData(base, A, B, true);
  ok(m.targets.calories === 1700 && m.settings.gentle === true, 'edits to different settings both kept');
  const A2 = structuredClone(base); A2.profile = { name: 'Mom', goal: 'x' };
  ok(mergeData(base, A2, structuredClone(base), false).profile.goal === 'x', 'only this phone changed profile: it is kept even if account is "newer"');
}
// 8. No base (first sign-in with same profile): union by id, nothing dropped
{
  const A = doc({ routines: [{ id: 'r1', name: 'A' }], myFoods: [{ name: 'Bar', barcode: '1' }] });
  const B = doc({ routines: [{ id: 'r2', name: 'B' }], myFoods: [{ name: 'Bar', barcode: '1' }, { name: 'Oat', barcode: '2' }] });
  const m = mergeData(null, A, B, true);
  ok(ids(m.routines) === 'r1,r2' && m.myFoods.length === 2, 'no base: union of routines and My foods, duplicates joined');
}
// 9. One-year data set: speed and correctness
{
  const big = doc();
  for (let i = 0; i < 365; i++) { big.diary[day(i)] = { breakfast: [item('x' + i, 300)], lunch: [item('y' + i, 500)], dinner: [item('z' + i, 600)], snacks: [] }; big.weights.push({ date: day(i), kg: 70 - i / 100 }); big.history.push({ id: 'h' + i, date: day(i), name: 'W' }); }
  const A = structuredClone(big), B = structuredClone(big);
  A.diary[day(100)].snacks.push(item('sa', 90)); B.diary[day(200)].snacks.push(item('sb', 90)); B.history = B.history.filter((h) => h.id !== 'h5');
  const t = Date.now(); const m = mergeData(big, A, B, true); const ms = Date.now() - t;
  ok(ms < 500, 'a year of data merges fast (' + ms + 'ms)');
  ok(m.diary[day(100)].snacks.length === 1 && m.diary[day(200)].snacks.length === 1 && m.history.length === 364 && m.weights.length === 365, 'year merge: additions and the deletion applied');
}
// 10. Odd input never throws; inputs are not changed
{
  const A = doc(); const B = doc({ diary: 5 }); const copy = JSON.stringify(A);
  let threw = false; try { mergeData(null, A, B, true); mergeData(undefined, null, undefined, false); } catch { threw = true; }
  ok(!threw && JSON.stringify(A) === copy, 'garbage in: no crash, input untouched');
}
// 11. Unknown future fields ride along
{
  const base = doc(); const A = doc({ futureField: { a: 1 } }); const B = doc();
  ok(mergeData(base, A, B, false).futureField?.a === 1, 'unknown future field is kept');
}
console.log(bad ? bad + ' FAILED' : 'merge OK'); process.exit(bad ? 1 : 0);
