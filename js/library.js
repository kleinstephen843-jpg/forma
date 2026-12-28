// Program library: twelve friendly multi-week programs built from the same moves as the plan generator.
// Pure functions (no DOM, no storage). buildLibraryProgram(id, profile) returns the same shape as
// buildProgram() ({weeks:[{week,note,workouts:[{name,letter,exercises}]}], ...}) so the plan follow-through works unchanged.
import { EXERCISES } from './data/exercises.js';
import { pickFor, avoidSet, easyStart } from './programs.js';
import { trackOf } from './track.js';
import { LIFT_PROGRAMS, liftProgramById, buildLiftProgram, canLift } from './liftprograms.js';

const L = (...ids) => ids; // a slot written as a list of move ids, best first

export const PROGRAMS = [
  { id: 'strong50', emoji: '💪', name: 'Strong at 50', tag: 'Beginner', weeks: 8, days: 3, moves: 5, level: 'beginner',
    intro: 'Eight weeks to build the strength that makes daily life easier: stairs, groceries, getting up off the floor. Start light, move well, add a little each week.',
    note: 'Needs no special equipment to start.',
    workouts: [['Full Body A', ['squat', 'push', 'pull', 'core']], ['Full Body B', ['hinge', 'shoulder', 'pull', 'single', 'core']], ['Full Body C', ['squat', 'push', 'glute', 'arms', 'core']]] },
  { id: 'joints', emoji: '🌿', name: 'Kind to your joints', tag: 'Gentle', weeks: 6, days: 3, moves: 5, level: 'beginner', maxSets: 3, avoid: ['knees', 'wrists'],
    intro: 'Six weeks of smooth, low-impact moves that keep muscles strong around your knees, hips and shoulders. Everything is slow and controlled, and there is nothing that jars.',
    note: 'Skips moves that are hard on knees and wrists.',
    workouts: [
      ['Lower, gently', [L('sit-to-stand', 'glute-bridge'), L('hip-thrust', 'glute-bridge', 'donkey-kick'), L('clamshell', 'calf-raise'), L('dead-bug', 'bird-dog'), L('hip-flexor-stretch', 'childs-pose')]],
      ['Upper, gently', [L('seated-row', 'db-row', 'band-pull-apart'), L('machine-chest-press', 'chest-opener'), L('wall-angels', 'reverse-fly'), L('bicep-curl', 'hammer-curl'), L('dead-bug', 'reverse-crunch')]],
      ['Whole body, easy', [L('goblet-squat', 'sit-to-stand'), L('rdl', 'glute-bridge'), L('seated-row', 'db-row', 'superman'), L('standing-march', 'calf-raise'), L('cat-cow', 'childs-pose')]]] },
  { id: 'balance', emoji: '🧘', name: 'Better balance', tag: 'Steady', weeks: 6, days: 3, moves: 5, level: 'beginner', maxSets: 3,
    intro: 'Six weeks to feel steadier on your feet. Short balance practice plus the leg and core strength that keeps you upright. Keep a counter or chair within reach.',
    note: 'A chair or counter nearby is a good idea.',
    workouts: [
      ['Steady A', [L('single-leg-balance'), L('sit-to-stand', 'squat'), L('heel-to-toe-walk'), L('calf-raise'), L('dead-bug', 'bird-dog')]],
      ['Steady B', [L('standing-march'), L('side-lunge', 'clamshell', 'glute-bridge'), L('single-leg-balance'), L('step-up', 'calf-raise'), L('bird-dog', 'plank')]],
      ['Steady C', [L('heel-to-toe-walk'), L('glute-bridge', 'hip-thrust'), L('single-leg-balance'), L('sit-to-stand', 'goblet-squat'), L('ankle-circles', 'cat-cow')]]] },
  { id: 'tone', emoji: '🏡', name: 'Tone at home', tag: 'Dumbbells and bands', weeks: 6, days: 3, moves: 5, level: 'beginner',
    intro: 'Six weeks of shaping and strengthening with a pair of dumbbells and a resistance band. Short, satisfying sessions you can do in the living room.',
    note: 'Best with light dumbbells and a band. Without them, you get bodyweight versions.',
    workouts: [
      ['Arms and shoulders', [L('shoulder-press', 'lateral-raise', 'pushup'), L('db-row', 'band-pull-apart'), L('bicep-curl', 'hammer-curl'), L('tricep-extension', 'kickback'), L('dead-bug', 'plank')]],
      ['Legs and glutes', [L('goblet-squat', 'squat'), L('rdl', 'glute-bridge'), L('hip-thrust', 'glute-bridge'), L('step-up', 'lunge', 'calf-raise'), L('clamshell', 'donkey-kick')]],
      ['Back and core', [L('db-row', 'band-pull-apart'), L('db-chest-press', 'pushup'), L('reverse-fly', 'band-pull-apart'), L('bird-dog', 'plank'), L('reverse-crunch', 'crunch')]]] },
  { id: 'walkstrength', emoji: '🚶‍♀️', name: 'Walk + strength', tag: 'Two days a week', weeks: 4, days: 2, moves: 5, level: 'beginner',
    intro: 'Four weeks that pair two short strength days with easy walking. Walk for 20 to 30 minutes on a few other days if you can, at a pace where you could still chat. Strength days are in your plan; the walks are up to you.',
    note: 'Two strength sessions a week, plus walks of your own.',
    workouts: [['Strength day 1', ['squat', 'push', 'pull', 'hinge', 'core']], ['Strength day 2', ['hinge', 'shoulder', 'pull', 'single', 'core']]] },
  { id: 'tenmin', emoji: '⏱️', name: '10-minute days', tag: 'Short and sweet', weeks: 4, days: 4, moves: 3, level: 'beginner',
    intro: 'Four weeks of workouts that take about ten minutes: three moves, done well. Perfect for busy days, and a great way to make showing up a habit.',
    note: 'Three moves a day, four days a week.',
    workouts: [['Legs and core', ['squat', 'core', 'glute']], ['Upper body', ['push', 'pull', 'arms']], ['Hips and back', ['hinge', 'core', 'single']], ['Shoulders and balance', ['shoulder', 'pull', L('single-leg-balance', 'standing-march', 'calf-raise')]]] },
  { id: 'posture', emoji: '🪷', name: 'Stronger back and posture', tag: 'Standing tall', weeks: 6, days: 3, moves: 5, level: 'beginner', maxSets: 3,
    intro: 'Six weeks of easy back, shoulder and core work to help you stand and sit a little taller. Short sessions, slow and controlled, with no heavy lifting.',
    note: 'Gentle on knees and wrists; a chair or wall is all you need.',
    workouts: [
      ['Back and shoulders', [L('seated-row', 'db-row', 'band-pull-apart'), L('wall-angels', 'reverse-fly'), L('chin-tuck'), L('superman', 'bird-dog'), L('chest-opener', 'cat-cow')]],
      ['Core and hips', [L('dead-bug', 'bird-dog'), L('glute-bridge', 'hip-thrust'), L('pelvic-tilt'), L('hip-flexor-stretch', 'childs-pose'), L('wall-stand', 'cat-cow')]],
      ['Whole body, tall', [L('sit-to-stand', 'goblet-squat'), L('standing-march', 'calf-raise'), L('single-leg-balance'), L('wall-angels', 'chest-opener', 'cat-cow'), L('childs-pose', 'cat-cow')]]] },
  { id: 'desk', emoji: '🪑', name: 'Desk-worker reset', tag: 'Chair friendly', weeks: 4, days: 3, moves: 3, level: 'beginner', maxSets: 3,
    intro: 'Four weeks of short sessions to undo a day of sitting: open your chest, ease your neck and hips, and wake up your legs. Mostly slow stretches and posture moves, and a chair is all you need.',
    note: 'Three moves, three days a week. A chair or a wall is plenty.',
    workouts: [
      ['Open up', [L('chest-opener'), L('chin-tuck'), L('hip-flexor-stretch', 'calf-raise')]],
      ['Neck, back and hips', [L('wall-angels'), L('cat-cow', 'heel-to-toe-walk'), L('hamstring-stretch', 'ankle-circles', 'standing-march')]],
      ['Stand tall', [L('sit-to-stand', 'squat'), L('wall-stand', 'single-leg-balance'), L('thread-the-needle', 'glute-bridge', 'pelvic-tilt')]]] },
  { id: 'core', emoji: '🌸', name: 'Pelvic floor and core, gently', tag: 'Gentle', weeks: 4, days: 3, moves: 4, level: 'beginner', maxSets: 3,
    intro: 'Four weeks of quiet, gentle moves to support your pelvic floor and deep core: slow breathing, small lifts and steady posture. About ten minutes each, and a chair or wall always works.',
    note: 'Slow and gentle. Stop if anything feels uncomfortable, and ask your doctor if you have concerns.',
    workouts: [
      ['Breathe and lift', [L('pelvic-floor-lift', 'pelvic-tilt', 'wall-stand'), L('pelvic-tilt', 'standing-march'), L('glute-bridge', 'sit-to-stand'), L('cat-cow', 'childs-pose', 'ankle-circles')]],
      ['Steady core', [L('dead-bug', 'bird-dog', 'standing-march'), L('pelvic-floor-lift', 'wall-stand', 'chest-opener'), L('clamshell', 'calf-raise', 'sit-to-stand'), L('childs-pose', 'cat-cow', 'ankle-circles')]],
      ['Stand tall', [L('wall-stand', 'standing-march', 'chest-opener'), L('sit-to-stand', 'squat'), L('pelvic-tilt', 'pelvic-floor-lift', 'hamstring-stretch', 'chest-opener'), L('childs-pose', 'cat-cow', 'ankle-circles')]]] },
  { id: 'seated', emoji: '🪑', name: 'Seated strength', tag: 'Chair only', weeks: 4, days: 3, moves: 4, level: 'beginner', maxSets: 3, seated: true,
    only: ['sit-to-stand', 'calf-raise', 'cat-cow', 'chest-opener', 'pelvic-floor-lift', 'pelvic-tilt', 'hamstring-stretch', 'ankle-circles', 'shoulder-press', 'lateral-raise', 'bicep-curl', 'hammer-curl', 'reverse-fly', 'band-pull-apart'],
    intro: 'Four weeks of strength you can do from a sturdy chair: legs, arms, shoulders and posture. Light dumbbells or a band make it stronger, and without them you still get a good, steady workout.',
    note: 'Sit tall on a sturdy chair, feet flat. Everything here is seated or done holding the chair. Stop if anything feels uncomfortable.',
    workouts: [
      ['Legs and balance', [L('sit-to-stand', 'calf-raise'), L('calf-raise', 'ankle-circles'), L('hamstring-stretch', 'ankle-circles'), L('pelvic-tilt', 'cat-cow')]],
      ['Arms and shoulders', [L('shoulder-press', 'chest-opener'), L('bicep-curl', 'cat-cow'), L('reverse-fly', 'band-pull-apart', 'pelvic-floor-lift'), L('chest-opener', 'pelvic-tilt', 'ankle-circles')]],
      ['Whole body, seated', [L('sit-to-stand', 'calf-raise'), L('hammer-curl', 'pelvic-floor-lift', 'cat-cow'), L('lateral-raise', 'chest-opener', 'pelvic-tilt'), L('hamstring-stretch', 'ankle-circles')]]] },
  { id: 'short', emoji: '⏱️', name: 'Short on time', tag: '5 minutes', weeks: 4, days: 3, moves: 4, level: 'beginner', maxSets: 1, maxRest: 15,
    intro: 'Four weeks of three little workouts, about five minutes each. One set of each move, no equipment needed. Short and regular beats long and rare.',
    note: 'Five minutes is enough to count. Stop if anything feels uncomfortable.',
    workouts: [
      ['Legs and core', [L('sit-to-stand', 'squat'), L('glute-bridge', 'pelvic-tilt'), L('dead-bug', 'bird-dog', 'standing-march'), L('cat-cow', 'childs-pose')]],
      ['Posture and core', [L('wall-angels', 'chest-opener', 'band-pull-apart'), L('push', 'chest-opener'), L('superman', 'reverse-fly', 'pelvic-tilt'), L('chest-opener', 'cat-cow')]],
      ['Whole body', [L('squat', 'sit-to-stand'), L('glute-bridge', 'clamshell'), L('standing-march', 'calf-raise'), L('childs-pose', 'cat-cow', 'ankle-circles')]]] },
  { id: 'dbstrength', emoji: '🏋️', name: 'Dumbbell strength', tag: 'Dumbbells, build muscle', weeks: 8, days: 3, moves: 5, level: 'beginner', maxSets: 4, keepOrder: true,
    intro: 'Eight weeks of steady strength work with a pair of dumbbells. Three days a week: legs and glutes, push, then pull. Each week asks for a little more, so your muscles have a reason to grow.',
    note: 'Needs a pair of dumbbells. A sturdy bench or chair helps.',
    workouts: [
      ['Legs and glutes', [L('goblet-squat', 'squat'), L('rdl', 'glute-bridge'), L('hip-thrust', 'glute-bridge'), L('step-up', 'lunge'), L('calf-raise', 'plank')]],
      ['Push', [L('db-chest-press', 'pushup'), L('shoulder-press', 'arnold-press'), L('lateral-raise', 'front-raise'), L('tricep-extension', 'kickback'), L('plank', 'dead-bug')]],
      ['Pull', [L('db-row', 'band-pull-apart'), L('reverse-fly', 'band-pull-apart'), L('bicep-curl', 'hammer-curl'), L('farmer-carry', 'shrug'), L('dead-bug', 'bird-dog')]]] },
];

export const programById = Object.fromEntries(PROGRAMS.map((p) => [p.id, p]));
const LETTERS = ['A', 'B', 'C', 'D'];

function weekNote(w, n) {
  if (w === 0) return 'Easy start: learn the moves';
  if (w === n - 1) return 'Strongest week';
  if (w === Math.floor(n / 2)) return 'One more round';
  return w % 2 ? 'Settle in' : 'Keep building';
}

/** Build the whole program for her (equipment, trouble spots and experience respected). */
export function buildLibraryProgram(id, profile = {}) {
  if (liftProgramById[id]) return buildLiftProgram(id, profile);
  const prog = programById[id];
  if (!prog) return null;
  const owned = profile.equipment && profile.equipment.length ? profile.equipment : ['none'];
  const avoid = avoidSet({ trouble: [...new Set([...(profile.trouble || []), ...(prog.avoid || [])])] });
  if (prog.only) for (const e of EXERCISES) if (!prog.only.includes(e.id)) avoid.add(e.id);
  const level = prog.level;
  const used = new Set();
  const plan = prog.workouts.map(([name, slots], i) => {
    const picks = [];
    for (const s of slots) { const mid = pickFor(s, owned, avoid, used, profile.focus, prog.keepOrder ? false : easyStart(profile)); if (mid && !picks.includes(mid)) { picks.push(mid); used.add(mid); } }
    return { name, letter: LETTERS[i], ids: picks.slice(0, prog.moves) };
  });
  const n = prog.weeks;
  const weeks = Array.from({ length: n }, (_, w) => {
    const dReps = w % 2 === 0 ? -2 : 0, dSets = w >= n / 2 ? 1 : 0;
    return {
      week: w + 1, note: weekNote(w, n),
      workouts: plan.map((wk) => ({
        name: wk.name, letter: wk.letter,
        exercises: wk.ids.map((exId) => {
          const e = EXERCISES.find((x) => x.id === exId);
          const d = e.dose[level];
          const hold = e.unit === 'sec';
          const reps = Math.max(hold ? 15 : 6, d.reps + (hold ? dReps * 2.5 : dReps));
          return { exId, sets: Math.min(prog.maxSets || 4, d.sets + dSets), reps: Math.round(reps), rest: Math.min(prog.maxRest || 999, d.rest) };
        }),
      })),
    };
  });
  return { version: 1, id: prog.id, name: prog.name, level, daysPerWeek: prog.days, minutes: prog.moves * 3 + 2, focus: profile.focus || '', weeks };
}

/** Rough minutes for one workout of the program (for the picker). */
export function programMinutes(p) {
  const w = p.weeks[0].workouts[0];
  return Math.round(w.exercises.reduce((m, x) => m + x.sets * (x.reps * 3 + x.rest) / 60 + 0.3, 0) + 1);
}

/** Programs in the order to show them: the dumbbell program goes first for someone who wants muscle and owns dumbbells. */
export function orderedPrograms(profile = {}) {
  if (trackOf(profile) === 'lift' && canLift(profile)) return [...LIFT_PROGRAMS, ...orderedGentle(profile)];   // E1.3: Lift programs for the Lift track only
  return orderedGentle(profile);
}
function orderedGentle(profile) {
  const first = profile.goal === 'muscle' && (profile.equipment || []).includes('dumbbells');
  return first ? [...PROGRAMS].sort((a, b) => (b.id === 'dbstrength') - (a.id === 'dbstrength')) : PROGRAMS;
}

/** Any program (library or Lift) by id, for the picker. */
export const anyProgram = (id) => programById[id] || liftProgramById[id];
