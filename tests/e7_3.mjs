import { programName, badgeTitle, levelName, jargonNote, PROGRAM_NAMES, BADGE_NAMES, LEVEL_NAMES, JARGON } from '../js/names.js';
import { PROGRAMS } from '../js/library.js';
import { LIFT_PROGRAMS } from '../js/data/liftprograms.js';
import { MILESTONES } from '../js/milestones.js';
import { LEVELS } from '../js/points.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const T = ['gentle', 'lockin', 'lift', 'prep'];
// Gentle and missing/unknown tracks always keep today's names
for (const p of [...PROGRAMS, ...LIFT_PROGRAMS]) { ok(programName(p, 'gentle') === p.name && programName(p) === p.name && programName(p, 'zzz') === p.name, 'gentle program ' + p.id); }
for (const m of MILESTONES) ok(badgeTitle(m, 'gentle') === m.title && badgeTitle(m) === m.title, 'gentle badge ' + m.id);
for (const l of LEVELS) ok(levelName(l.name, 'gentle') === l.name && levelName(l.name, 'lockin') === l.name, 'level kept ' + l.name);
// Lift: no "Strong at 50"; every override targets a real id, is non-empty
ok(programName(PROGRAMS.find((p) => p.id === 'strong50'), 'lift') !== 'Strong at 50', 'no Strong at 50 on Lift');
for (const [id, o] of Object.entries(PROGRAM_NAMES)) { ok(PROGRAMS.some((p) => p.id === id), 'real program ' + id); for (const [t, n] of Object.entries(o)) ok(T.includes(t) && n.length > 2, 'program name ' + id + t); }
for (const [id, o] of Object.entries(BADGE_NAMES)) { ok(MILESTONES.some((m) => m.id === id), 'real badge ' + id); for (const [t, n] of Object.entries(o)) ok(T.includes(t) && n.length > 2, 'badge name ' + id + t); }
for (const [nm, o] of Object.entries(LEVEL_NAMES)) { ok(LEVELS.some((l) => l.name === nm), 'real level ' + nm); for (const n of Object.values(o)) ok(n.length > 2, 'level name'); }
ok(new Set(LEVELS.map((l) => levelName(l.name, 'lift'))).size === LEVELS.length, 'lift level names distinct');
// Jargon: Gentle and Lock In get a plain note, Lift and Prep do not
const ppl = LIFT_PROGRAMS.find((p) => p.id === 'lift-phul4'), lin = LIFT_PROGRAMS.find((p) => p.id === 'lift-linear');
ok(/Power Hypertension/.test(jargonNote(ppl.name, 'gentle')) && /Power Hypertension/.test(jargonNote(ppl.name, 'lockin')), 'PHUL note');
ok(jargonNote(ppl.name, 'lift') === '' && jargonNote(ppl.name, 'prep') === '', 'no note on Lift/Prep');
ok(/Five sets/.test(jargonNote(lin.name, 'gentle')), '5x5 note');
ok(jargonNote('Tone at home', 'gentle') === '', 'no note without jargon');
for (const [k, v] of Object.entries(JARGON)) ok(v.length > 10 && !/[—–]/.test(v), 'jargon text ' + k);
console.log(bad ? 'E7.3 FAIL' : 'E7.3 PASS'); process.exit(bad ? 1 : 0);
