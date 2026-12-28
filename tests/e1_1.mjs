// E1.1: the 15 barbell basics: counts, every field, a cartoon each, Gentle lists and suggestions unchanged, Lift sees them.
import { EXERCISES, byId, liftVisible, hasEquipment } from '../js/data/exercises.js';
import { DEMOS } from '../js/demo_poses.js';
import { swapOptions } from '../js/swap.js';
import { buildProgram } from '../js/programs.js';
import { readFileSync } from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const IDS = ['barbell-back-squat', 'front-squat', 'bench-press', 'incline-bench-press', 'deadlift', 'sumo-deadlift', 'overhead-press', 'barbell-row', 'pull-up', 'chin-up', 'parallel-bar-dips', 'barbell-hip-thrust', 'ez-bar-curl', 'skull-crushers', 'close-grip-bench-press'];
const lift = EXERCISES.filter((e) => e.lift && IDS.includes(e.id));
ok(lift.length === 15 && IDS.every((i) => byId[i] && byId[i].lift === true), '15 barbell basics present');
ok(new Set(EXERCISES.map((e) => e.id)).size === EXERCISES.length, 'no duplicate ids');
for (const e of lift) {
  const f = [e.about, e.easier, e.harder].every((t) => typeof t === 'string' && t.length > 8) && e.steps.length >= 3 && e.tips.length >= 2 && e.primary.length && e.equipment.length
    && ['beginner', 'intermediate', 'advanced'].every((l) => e.dose[l] && e.dose[l].sets > 0 && e.dose[l].reps > 0 && e.dose[l].rest > 0) && e.name && e.kind && e.unit;
  ok(f, e.id + ' has every field');
  const d = DEMOS[e.id];
  ok(d && d.frames.length >= 3 && d.name && d.cue && d.dur > 0, e.id + ' has a cartoon');
}
// Gentle: nothing lift-tagged shows for a person without the Lift track, whatever equipment she owns
const gentle = { equipment: ['gym'], track: 'gentle' }, noTrack = { equipment: ['gym', 'barbell'] };
ok(lift.every((e) => !liftVisible(e, gentle) && !liftVisible(e, noTrack) && !liftVisible(e, null)), 'hidden for gentle / lockin / no track');
ok(lift.every((e) => !liftVisible(e, { track: 'lockin', equipment: ['gym'] })), 'hidden for lockin');
ok(lift.every((e) => liftVisible(e, { track: 'lift', equipment: ['barbell'] })) && lift.every((e) => liftVisible(e, { track: 'lift', equipment: ['gym'] })), 'visible for lift with a barbell or gym');
ok(lift.every((e) => !liftVisible(e, { track: 'lift', equipment: ['dumbbells'] })), 'hidden for lift without a barbell or gym');
ok(EXERCISES.filter((e) => !e.lift).every((e) => liftVisible(e, gentle)), 'ordinary moves always visible');
for (const id of ['squat', 'db-chest-press', 'rdl', 'db-row', 'hip-thrust', 'shoulder-press', 'bicep-curl', 'tricep-extension']) {
  const s = swapOptions(id, gentle, [], 40).map((e) => e.id);
  ok(!s.some((i) => byId[i].lift), id + ' suggestions (gentle, gym) show no lift moves');
  const l = swapOptions(id, { track: 'lift', equipment: ['gym'] }, [], 40).map((e) => e.id);
  if (['squat', 'db-chest-press', 'hip-thrust'].includes(id)) ok(l.some((i) => IDS.includes(i)), id + ' suggestions (lift, gym) can include lift moves');
}
// Gentle plans unchanged: the saved snapshot still matches (the plan builder only picks its own list)
const snap = JSON.parse(readFileSync(new URL('./fixtures/gentle-programs.json', import.meta.url)));
ok(snap.profiles.every((p, i) => JSON.stringify(buildProgram(p)) === JSON.stringify(snap.out[i])), 'gentle plan snapshot unchanged');
ok(hasEquipment(byId['bench-press'], ['barbell', 'bench']) && !hasEquipment(byId['bench-press'], ['dumbbells']), 'equipment rules still apply');
process.exit(bad ? 1 : 0);
