// E1.2: library of about 150, the asked machine/cable moves present, every field and a cartoon each, Gentle unchanged.
import { EXERCISES, byId, liftVisible } from '../js/data/exercises.js';
import { DEMOS } from '../js/demo_poses.js';
import { swapOptions } from '../js/swap.js';
import { buildProgram } from '../js/programs.js';
import { readFileSync } from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const ASKED = ['cable-fly', 'cable-lateral-raise', 'pec-deck', 'hack-squat', 'bulgarian-split-squat', 'walking-lunge', 'seated-calf-raise', 't-bar-row', 'chest-supported-row', 'single-arm-cable-row', 'straight-arm-pulldown', 'preacher-curl', 'cable-curl', 'overhead-cable-triceps-extension', 'hanging-leg-raise', 'ab-wheel', 'cable-crunch', 'landmine-press', 'good-morning', 'glute-kickback-machine', 'hip-abduction-machine', 'incline-db-press', 'db-bench-press', 'lying-leg-curl'];
ok(EXERCISES.length >= 145 && EXERCISES.length <= 160, 'library is about 150 (' + EXERCISES.length + ')');
ok(new Set(EXERCISES.map((e) => e.id)).size === EXERCISES.length, 'no duplicate ids');
ok(new Set(EXERCISES.map((e) => e.name.toLowerCase())).size === EXERCISES.length, 'no duplicate names');
ok(ASKED.every((i) => byId[i] && byId[i].lift), 'every asked move is there and tagged lift');
ok(!byId['rope-face-pull'] && byId['face-pull'], 'face pull not duplicated');
const lift = EXERCISES.filter((e) => e.lift);
ok(lift.length >= 15 + ASKED.length, 'lift moves: ' + lift.length);
for (const e of lift) {
  const f = [e.about, e.easier, e.harder].every((t) => typeof t === 'string' && t.length > 8) && e.steps.length >= 3 && e.tips.length >= 2 && e.primary.length && e.equipment.length
    && ['beginner', 'intermediate', 'advanced'].every((l) => e.dose[l] && e.dose[l].sets > 0 && e.dose[l].reps > 0 && e.dose[l].rest > 0) && e.name && e.kind && e.unit && e.gentle && e.gentle.how && e.gentle.cue;
  const d = DEMOS[e.id];
  if (!f || !(d && d.frames.length >= 3 && d.name && d.cue && d.dur > 0)) { bad++; console.log('FAIL', e.id, 'fields or cartoon'); }
}
ok(true, 'every lift move has every field and a cartoon');
const gentle = { equipment: ['gym'], track: 'gentle' };
ok(lift.every((e) => !liftVisible(e, gentle) && !liftVisible(e, { track: 'lockin', equipment: ['gym'] }) && liftVisible(e, { track: 'lift', equipment: ['gym'] })), 'lift moves hidden for gentle/lockin, shown for lift with a gym');
for (const id of ['squat', 'db-chest-press', 'leg-curl', 'seated-row', 'bicep-curl', 'calf-raise', 'crunch']) {
  ok(!swapOptions(id, gentle, [], 60).some((e) => e.lift), id + ' suggestions for gentle show no lift moves');
}
const snap = JSON.parse(readFileSync(new URL('./fixtures/gentle-programs.json', import.meta.url)));
ok(snap.profiles.every((p, i) => JSON.stringify(buildProgram(p)) === JSON.stringify(snap.out[i])), 'gentle plan snapshot unchanged');
process.exit(bad ? 1 : 0);
