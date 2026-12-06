// Phase 24 W6: the plan-adapts rules (pure; no browser).
import { planAdaptations, applyAdaptations, undoAdaptations, missedWeek } from '../js/adapt.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const NOW = new Date(2026, 11, 9, 10); // Wed 9 Dec 2026
const ds = (n) => { const d = new Date(NOW.getTime() - n * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const sess = (n, effort, doneSets = [2, 2, 1]) => ({ id: 'h' + n, routineId: 'r1', name: 'R', date: ds(n), startedAt: NOW.getTime() - n * 86400000, effort,
  exercises: [{ exId: 'glute-bridge', sets: Array.from({ length: 2 }, (_, i) => ({ done: i < doneSets[0] })) }, { exId: 'push-up', sets: Array.from({ length: 3 }, (_, i) => ({ done: i < doneSets[1] })) }, { exId: 'plank', sets: Array.from({ length: 2 }, (_, i) => ({ done: i < doneSets[2] })) }] });
const mk = (history) => ({ profile: { experience: 'intermediate', equipment: ['none'] }, settings: {}, history,
  routines: [{ id: 'r1', name: 'Easy strength', exercises: [{ uid: 'u1', exId: 'glute-bridge', sets: 2, reps: 10, rest: 30 }, { uid: 'u2', exId: 'push-up', sets: 3, reps: 10, rest: 30 }, { uid: 'u3', exId: 'plank', sets: 2, reps: 20, rest: 30 }] }],
  schedule: { weekly: { 1: 'r1', 3: 'r1' }, dates: {} } });

// nothing to do: mixed feelings
let s = mk([sess(3, 'just-right'), sess(5, 'easy'), sess(8, 'tough')]);
ok(planAdaptations(s, NOW).changes.length === 0, 'mixed feelings change nothing');
// tough twice: swap the move she finished least (plank, 1 of 2) for an easier or equal one
s = mk([sess(2, 'tough'), sess(5, 'tough'), sess(8, 'easy')]);
let p = planAdaptations(s, NOW); ok(p.weekStart === '2026-12-07', 'week starts on Monday: ' + p.weekStart);
ok(p.changes.length === 1 && p.changes[0].kind === 'swap' && p.changes[0].before === 'plank' && p.changes[0].after !== 'plank', 'tough twice swaps the move she finished least: ' + JSON.stringify(p.changes[0]));
ok(/felt tough twice/.test(p.changes[0].line), 'says why in plain words');
const st = structuredClone(s); const rec = applyAdaptations(st, p);
ok(rec && st.routines[0].exercises[2].exId === p.changes[0].after, 'swap applied'); ok(st.routines[0].exercises[2].uid === 'u3', 'same row kept');
ok(undoAdaptations(st, rec) === 1 && st.routines[0].exercises[2].exId === 'plank', 'undo puts it back');
// undo does nothing if she changed it herself afterwards
const st2 = structuredClone(s); const rec2 = applyAdaptations(st2, p); st2.routines[0].exercises[2].reps = 99;
ok(undoAdaptations(st2, rec2) === 0 && st2.routines[0].exercises[2].reps === 99, 'undo leaves her own later edit alone');
// only one tough: nothing
ok(planAdaptations(mk([sess(2, 'tough'), sess(5, 'easy')]), NOW).changes.length === 0, 'one tough day is not enough');
// easy three times: add one set, never above 4
s = mk([sess(2, 'easy'), sess(4, 'easy'), sess(6, 'easy')]); p = planAdaptations(s, NOW);
ok(p.changes.length === 1 && p.changes[0].kind === 'addset' && p.changes[0].after === 3, 'easy x3 adds a set: ' + JSON.stringify(p.changes[0]));
const st3 = structuredClone(s); applyAdaptations(st3, p); ok(st3.routines[0].exercises[0].sets === 3, 'set added');
s.routines[0].exercises.forEach((e) => { e.sets = 4; }); ok(planAdaptations(s, NOW).changes.length === 0, 'never above 4 sets');
ok(planAdaptations(mk([sess(2, 'easy'), sess(4, 'easy')]), NOW).changes.length === 0, 'two easy days is not enough');
// a stale plan (she edited the move since) is not overwritten
s = mk([sess(2, 'easy'), sess(4, 'easy'), sess(6, 'easy')]); p = planAdaptations(s, NOW); s.routines[0].exercises[0].sets = 3;
ok(applyAdaptations(structuredClone(s), p) === null, 'a move she changed meanwhile is skipped');
// missed week: history in earlier weeks, none last week (Mon 30 Nov - Sun 6 Dec)
s = mk([sess(10, 'just-right'), sess(14, 'just-right'), sess(18, 'tough')]); ok(missedWeek(s, NOW), 'missed last week detected');
p = planAdaptations(s, NOW); ok(p.changes.length >= 1 && p.changes.every((c) => c.kind === 'backoff' && c.after >= 2), 'back off one set, never below 2: ' + JSON.stringify(p.changes.map((c) => [c.before, c.after])));
ok(/quiet one/.test(p.changes[0].line) && !/fail|lazy|behind/i.test(p.changes[0].line), 'kind wording');
ok(p.changes.length <= 2, 'at most 2 changes');
ok(!missedWeek(mk([sess(3, 'easy'), sess(10, 'easy'), sess(14, 'easy')]), NOW), 'a workout last week is not a missed week');
ok(!missedWeek(mk([sess(40, 'easy')]), NOW), 'a brand-new or long-gone user is not told she missed a week');
ok(planAdaptations(mk([]), NOW).changes.length === 0, 'no history: nothing');
console.log(bad ? bad + ' FAILED' : 'adapt ok'); process.exit(bad ? 1 : 0);
