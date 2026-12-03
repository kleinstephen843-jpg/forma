// Unit tests for js/library.js. Run: node tests/library.mjs
import { PROGRAMS, buildLibraryProgram } from '../js/library.js';
import { AVOID } from '../js/programs.js';
import { byId, hasEquipment } from '../js/data/exercises.js';
let bad = 0;
const t = (ok, m) => { if (!ok) { bad++; console.error('✗', m); } else console.log('✓', m); };
const all = (p) => p.weeks.flatMap((w) => w.workouts.flatMap((x) => x.exercises));
t(PROGRAMS.length === 7, 'seven programs');
const kits = [['none'], ['none', 'mat', 'chair'], ['dumbbells', 'bands', 'mat', 'bench', 'chair', 'step']];
for (const pr of PROGRAMS) for (const eq of kits) {
  const p = buildLibraryProgram(pr.id, { equipment: eq });
  const tag = `${pr.id} [${eq.length} kit]`;
  t(p.weeks.length === pr.weeks && pr.weeks >= 4 && pr.weeks <= 8, `${tag}: ${pr.weeks} weeks`);
  t(p.weeks.every((w) => w.workouts.length === pr.days), `${tag}: ${pr.days} workouts a week`);
  const minMoves = pr.moves === 3 ? 3 : 4;
  t(p.weeks.every((w) => w.workouts.every((x) => x.exercises.length >= minMoves && x.exercises.length <= pr.moves)), `${tag}: right number of moves`);
  t(all(p).every((x) => byId[x.exId] && x.sets >= 1 && x.reps >= 6 && x.rest >= 0), `${tag}: valid moves`);
  t(all(p).every((x) => hasEquipment(byId[x.exId], eq)), `${tag}: only equipment she has`);
  const ids = p.weeks[0].workouts.flatMap((w) => w.exercises.map((x) => x.exId));
  t(new Set(ids).size === ids.length, `${tag}: no repeats in a week`);
}
const j = buildLibraryProgram('joints', { equipment: ['none', 'mat', 'chair'] });
t(all(j).every((x) => !AVOID.knees.includes(x.exId) && !AVOID.wrists.includes(x.exId)), 'joints avoids knee and wrist moves');
const sh = buildLibraryProgram('strong50', { equipment: ['dumbbells'], trouble: ['shoulders'] });
t(all(sh).every((x) => !AVOID.shoulders.includes(x.exId)), 'respects her trouble spots');
const s = buildLibraryProgram('strong50', {});
t(s.weeks[7].workouts[0].exercises[0].sets > s.weeks[0].workouts[0].exercises[0].sets, 'progresses over 8 weeks');
t(JSON.stringify(buildLibraryProgram('tone', {})) === JSON.stringify(buildLibraryProgram('tone', {})), 'deterministic');
t(buildLibraryProgram('nope') === null, 'unknown id -> null');
process.exit(bad ? 1 : 0);
