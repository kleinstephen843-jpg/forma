// Unit tests for js/programs.js. Run: node tests/programs.mjs
import { buildProgram, AVOID, movesFor } from '../js/programs.js';
import { byId } from '../js/data/exercises.js';
let bad = 0;
const t = (ok, m) => { if (!ok) { bad++; console.error('✗', m); } else console.log('✓', m); };
const all = (p) => p.weeks.flatMap((w) => w.workouts.flatMap((x) => x.exercises));

let p = buildProgram({ equipment: ['none'], workoutDays: [1, 3, 5], minutes: 30 });
t(p.weeks.length === 4 && p.daysPerWeek === 3, '4 weeks, 3 days');
t(p.weeks.every((w) => w.workouts.length === 3), '3 workouts each week');
t(all(p).every((x) => byId[x.exId] && byId[x.exId].equipment.every((q) => ['none', 'mat', 'step', 'chair'].includes(q))), 'bodyweight only when no equipment');
t(p.weeks.every((w) => w.workouts.every((x) => x.exercises.length >= 3)), 'at least 3 moves per workout');
const w1 = p.weeks[0].workouts[0].exercises[0], w4 = p.weeks[3].workouts[0].exercises[0];
t(w4.sets > w1.sets || w4.reps > w1.reps, 'progresses from week 1 to 4');

for (const trouble of Object.keys(AVOID)) {
  p = buildProgram({ equipment: ['dumbbells', 'bench', 'bands', 'machine', 'cable', 'kettlebell'], workoutDays: [1, 2, 4, 5], trouble: [trouble], minutes: 45 });
  t(all(p).every((x) => !AVOID[trouble].includes(x.exId)), `avoids ${trouble} moves`);
  t(p.weeks[0].workouts.every((x) => x.exercises.length >= 3), `${trouble}: still full workouts`);
}
p = buildProgram({ equipment: ['none'], trouble: ['knees', 'back', 'shoulders', 'hips', 'wrists'], workoutDays: [1, 3], minutes: 15 });
t(p.weeks.every((w) => w.workouts.every((x) => x.exercises.length >= 1)), 'all trouble spots: never an empty workout');
t(buildProgram({ workoutDays: [0, 1, 2, 3, 4, 5, 6] }).daysPerWeek === 4, 'days capped at 4');
t(buildProgram({ workoutDays: [1] }).daysPerWeek === 2, 'days floor at 2');
t(movesFor(15) === 3 && movesFor(60) === 7, 'minutes -> move count');
t(JSON.stringify(buildProgram({})) === JSON.stringify(buildProgram({})), 'deterministic, works with empty profile');
// Variety: no repeated move within a week when another allowed move exists.
for (const prof of [{ equipment: ['none'], workoutDays: [1, 4] }, { equipment: ['none'], workoutDays: [1, 3, 5] }, { equipment: ['none'], trouble: ['wrists', 'shoulders'], workoutDays: [1, 4], minutes: 30 }]) {
  p = buildProgram(prof);
  const ids = p.weeks[0].workouts.flatMap((x) => x.exercises.map((e) => e.exId));
  t(new Set(ids).size === ids.length, `no repeats in a week (${prof.workoutDays.length} days${prof.trouble ? ', ' + prof.trouble.join('+') : ''})`);
  t(new Set(ids).size >= 3, 'at least 3 different moves');
}
process.exit(bad ? 1 : 0);
