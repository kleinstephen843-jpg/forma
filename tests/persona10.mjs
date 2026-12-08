// KK5 persona 10 (wrist injury, "Just my body"): no plan, library program or restart routine hands her a move that loads the wrists.
import { PROGRAMS, buildLibraryProgram } from '../js/library.js';
import { buildProgram, AVOID } from '../js/programs.js';
import { easyRestartRoutine } from '../js/welcomeback.js';
import { byId } from '../js/data/exercises.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
for (const experience of ['beginner', 'intermediate']) for (const focus of [undefined, 'muscle', 'stronger']) {
  const prof = { experience, equipment: ['none'], trouble: ['wrists'], focus, minutes: 20, workoutDays: [1, 3, 5] };
  const all = { built: buildProgram(prof), ...Object.fromEntries(PROGRAMS.map((p) => [p.id, buildLibraryProgram(p.id, prof)])) };
  for (const [k, pr] of Object.entries(all)) for (const w of pr.weeks) for (const wo of w.workouts) {
    ok(wo.exercises.length >= 3, k + ' has a full workout');
    for (const e of wo.exercises) ok(!AVOID.wrists.includes(e.exId), k + ' (' + experience + '/' + focus + ') has ' + e.exId);
  }
}
const r = easyRestartRoutine(() => 'u', { trouble: ['wrists'] });
ok(r.exercises.length === 5 && r.exercises.every((x) => byId[x.exId] && !AVOID.wrists.includes(x.exId)), 'restart routine skips wrist moves');
ok(new Set(r.exercises.map((x) => x.exId)).size === 5, 'no repeated move');
ok(easyRestartRoutine(() => 'u', {}).exercises.some((x) => x.exId === 'bird-dog'), 'no trouble spot: unchanged');
console.log(bad ? 'FAILED ' + bad : 'persona10 OK'); process.exit(bad ? 1 : 0);
