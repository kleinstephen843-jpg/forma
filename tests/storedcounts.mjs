import { storedCounts } from '../js/calc.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
let r = storedCounts({});
ok(r.foods === 0 && r.workouts === 0 && r.photos === 0 && r.weighIns === 0, 'empty ' + JSON.stringify(r));
r = storedCounts({ diary: { a: { breakfast: [1, 2], lunch: [3], dinner: [], snacks: [4] }, b: { breakfast: [], lunch: [], dinner: [5], snacks: [] } }, history: [{}, {}], photos: [{}], weights: [{}, {}, {}] });
ok(r.foods === 5 && r.workouts === 2 && r.photos === 1 && r.weighIns === 3, 'counts ' + JSON.stringify(r));
console.log(bad ? 'FAILED' : 'storedcounts ok'); process.exit(bad ? 1 : 0);
