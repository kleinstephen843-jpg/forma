// The "This week's meals" plan (mealPlan) backs up and merges like the rest of the data (QA.md, LB3 note).
import { mergeData } from '../js/merge.js';
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok', m); };
const j = (x) => JSON.stringify(x);
const base = { mealPlan: { days: { mon: ['a', 'b'] } } };
const phoneA = { mealPlan: { days: { mon: ['a', 'b', 'c'], tue: ['x'] } } };
ok(j(mergeData(undefined, phoneA, {}, true)) === j(phoneA), 'new phone with an empty account keeps the plan');
ok(j(mergeData(undefined, {}, phoneA, false).mealPlan) === j(phoneA.mealPlan), 'signing in on a new phone brings the plan down');
ok(j(mergeData(base, base, phoneA, true).mealPlan) === j(phoneA.mealPlan), 'only the account changed it: account wins');
ok(j(mergeData(base, phoneA, base, false).mealPlan) === j(phoneA.mealPlan), 'only this phone changed it: this phone wins');
const phoneB = { mealPlan: { days: { mon: ['a'] } } };
ok(j(mergeData(base, phoneA, phoneB, true).mealPlan) === j(phoneA.mealPlan), 'both changed it: the newer edit wins');
ok(j(mergeData(base, phoneA, phoneB, false).mealPlan) === j({ days: { mon: ['a'], tue: ['x'] } }), 'both changed Monday: the account (newer) wins Monday, Tuesday only changed here so it stays');
ok(mergeData(base, { notes: 1 }, { notes: 1, mealPlan: undefined }, true) !== undefined, 'a missing plan never throws');
console.log(fail ? 'MEALPLANSYNC FAIL' : 'MEALPLANSYNC PASS'); process.exit(fail ? 1 : 0);
