// E1.3: Lift programs: structure, deload placement, equipment fallbacks, no Gentle exposure, the 4-week plan builder.
import { LIFT_PROGRAMS, buildLiftProgram, isDeload } from '../js/liftprograms.js';
import { orderedPrograms, buildLibraryProgram, PROGRAMS } from '../js/library.js';
import { buildProgram } from '../js/programs.js';
import { byId } from '../js/data/exercises.js';
import { readFileSync } from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const gym = { equipment: ['gym'], track: 'lift', experience: 'intermediate' };
const names = ['Full Body 3×', 'Upper / Lower 4×', 'Push / Pull / Legs 6×', 'PHUL 4×', 'Classic 5-day split', 'Beginner Linear (5×5)', 'Glute-focused 4×'];
ok(LIFT_PROGRAMS.length === 7 && names.every((n, i) => LIFT_PROGRAMS[i].name === n), 'seven programs, named as asked');
for (const meta of LIFT_PROGRAMS) {
  const p = buildLiftProgram(meta.id, gym);
  ok(p.weeks.length >= 8 && p.weeks.length <= 12, meta.id + ' runs ' + p.weeks.length + ' weeks');
  ok(p.weeks.every((w) => w.deload === isDeload(w.week)) && p.weeks.filter((w) => w.deload).length >= 2 && p.weeks[p.weeks.length - 1].deload, meta.id + ' deload every 4th week, last week included');
  ok(p.weeks.every((w) => w.workouts.length === meta.days), meta.id + ' has ' + meta.days + ' workouts a week');
  const real = p.weeks.every((w) => w.workouts.every((x) => x.exercises.length >= 3 && x.exercises.every((e) => byId[e.exId] && e.sets > 0 && e.reps > 0 && e.rest > 0)));
  ok(real, meta.id + ' every slot is a real move with sets, reps and rest');
  const w1 = p.weeks[0].workouts, dl = p.weeks[3].workouts;
  ok(w1.every((x, i) => dl[i].exercises.every((e, j) => e.exId === x.exercises[j].exId && e.sets <= x.exercises[j].sets && e.sets < x.exercises[j].sets || x.exercises[j].sets === 1)), meta.id + ' deload keeps the moves, cuts the sets');
}
const ul = buildLiftProgram('lift-upperlower4', gym);
ok(ul.weeks[0].workouts[2].exercises.some((e) => e.repsHi > e.reps), 'hypertrophy days carry a rep range');
ok(ul.weeks[1].workouts[2].exercises[0].reps > ul.weeks[0].workouts[2].exercises[0].reps, 'reps climb inside a block');
const lin = buildLiftProgram('lift-linear', gym);
ok(lin.weeks[0].workouts[0].exercises.every((e) => e.sets === 5 && e.reps === 5) && /Add 5 lb/.test(lin.weeks[0].note), '5x5 with add-weight note');
ok(buildLiftProgram('lift-fullbody3', { equipment: ['dumbbells'] }).weeks[0].workouts.every((w) => w.exercises.every((e) => !byId[e.exId].equipment.includes('barbell'))), 'dumbbell-only person gets no barbell moves');
ok(!buildLiftProgram('lift-fullbody3', { equipment: ['gym'], trouble: ['knees'] }).weeks[0].workouts.some((w) => w.exercises.some((e) => ['lunge', 'step-up'].includes(e.exId))), 'trouble spots respected');
// who sees them
const ids = (p) => orderedPrograms(p).map((x) => x.id);
ok(LIFT_PROGRAMS.every((l) => ids(gym).includes(l.id)), 'Lift track with a gym sees them');
for (const t of ['gentle', 'lockin', 'prep', undefined]) ok(!ids({ equipment: ['gym'], track: t }).some((i) => i.startsWith('lift-')), 'track ' + t + ' sees none');
ok(!ids({ equipment: ['dumbbells'], track: 'lift' }).some((i) => i.startsWith('lift-')), 'Lift without barbell/gym sees none');
ok(PROGRAMS.every((p) => !p.id.startsWith('lift-')) && ids({}).length === PROGRAMS.length, 'gentle list unchanged');
ok(buildLibraryProgram('lift-ppl6', gym).weeks.length === 12, 'library builds a Lift program by id');
// plan builder
const mk = (n, extra = {}) => buildProgram({ ...gym, minutes: 60, workoutDays: Array.from({ length: n }, (_, i) => i), ...extra });
ok(mk(3).program === 'lift-fullbody3' && mk(4).program === 'lift-upperlower4' && mk(5).program === 'lift-split5' && mk(6).program === 'lift-ppl6', 'plan builder picks by days');
ok(mk(4).weeks.length === 4 && mk(4).weeks[3].deload && mk(4).weeks.every((w) => w.workouts.every((x) => x.exercises.length <= 6)), 'four weeks ending in a deload, up to 6 moves');
ok(!buildProgram({ ...gym, equipment: ['dumbbells'], workoutDays: [1, 3, 5] }).program, 'Lift without barbell/gym keeps the old builder');
const snap = JSON.parse(readFileSync(new URL('./fixtures/gentle-programs.json', import.meta.url)));
ok(snap.profiles.every((p, i) => JSON.stringify(buildProgram(p)) === JSON.stringify(snap.out[i])), 'gentle plan snapshot unchanged');
process.exit(bad ? 1 : 0);
