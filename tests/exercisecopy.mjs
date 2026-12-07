// LB8: every exercise's written text stays plain. Pure data check (no browser), so it runs in every fast check.
// Guards the jargon and slips fixed on 2026-12-07 and the basic shape of each exercise's words.
import { EXERCISES, MUSCLES } from '../js/data/exercises.js';
import { GENTLE } from '../js/data/gentle.js';
import { WHY } from '../js/data/why.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// Gym or anatomy words a first-timer would not know, a British spelling, and "x = y" shorthand.
const JARGON = /\b(pectorals?|deltoids?|rectus|rhomboids?|erectors?|adductors|hip flexors|hip-hinge|isolat\w+|pike|braced?|cardio-core|high plank|split squat|practis\w+|assistance weight|range of motion|ROM|eccentric|concentric|unilateral|posterior|anterior|scapula\w*|momentarily)\b| = /i;
const MEDICAL = /\b(cures?|prevents?|treats?|heals?|osteoporosis|arthritis|disease|injur(y|ies)|pain relief|relieves?)\b/i;
const check = (where, t) => {
  ok(typeof t === 'string' && t.trim() === t && t.length >= 8, where + ' is real text');
  if (typeof t !== 'string') return;
  ok(!JARGON.test(t), where + ' has jargon: ' + t);
  ok(!MEDICAL.test(t), where + ' reads like a medical claim: ' + t);
  ok(!/ {2}|\s[,.;]|,,|\.\.(?!\.)/.test(t), where + ' has a spacing or punctuation slip: ' + t);
  ok(!/\b(\w+) \1\b/i.test(t), where + ' repeats a word: ' + t);
  ok(/^[A-Z“0-9]/.test(t), where + ' starts with a capital: ' + t);
};
ok(EXERCISES.length >= 71, 'all exercises present (' + EXERCISES.length + ')');
for (const e of EXERCISES) {
  check(e.id + ' about', e.about);
  ok(/[.!?]$/.test(e.about), e.id + ' about ends with a full stop');
  ok(e.steps.length >= 3 && e.steps.length <= 4, e.id + ' has 3 or 4 steps');
  e.steps.forEach((s, i) => { check(e.id + ' step ' + (i + 1), s); ok(/[.!?]$/.test(s), e.id + ' step ' + (i + 1) + ' ends with a full stop'); });
  ok(e.tips.length >= 2, e.id + ' has at least 2 tips');
  e.tips.forEach((s, i) => { check(e.id + ' tip ' + (i + 1), s); ok(/[.!?”]$/.test(s), e.id + ' tip ' + (i + 1) + ' ends with a full stop'); });
  check(e.id + ' easier', e.easier); check(e.id + ' harder', e.harder);
  ok(e.gentle && GENTLE[e.id], e.id + ' has a gentle version');
  if (e.gentle) { check(e.id + ' gentle how', e.gentle.how); check(e.id + ' gentle cue', e.gentle.cue); }
  // A move that needs a weight says so in its steps, so nobody starts empty-handed.
  if (e.equipment.includes('dumbbells')) ok(/dumbbell|weight/i.test(e.steps.join(' ')), e.id + ' steps mention the weight');
}
for (const [id, m] of Object.entries(MUSCLES)) check('muscle ' + id, m.about);
for (const [id, t] of Object.entries(WHY)) check('why ' + id, t);
console.log(bad ? 'FAILED' : 'exercisecopy ok (' + EXERCISES.length + ' exercises)'); process.exit(bad ? 1 : 0);
