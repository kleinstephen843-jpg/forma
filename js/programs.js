// 4-week program generator. Pure functions: no DOM, no storage.
// buildProgram(profile) -> { weeks: [{ week, workouts: [{ name, exercises: [{exId, sets, reps, rest}] }] }], daysPerWeek, ... }
import { EXERCISES, byId, hasEquipment } from './data/exercises.js';
import { trackOf } from './track.js';
import { buildLiftProgram, liftProgramForDays, canLift } from './liftprograms.js';

// Moves to leave out when a trouble spot is chosen (gentler picks fill in).
export const AVOID = {
  knees: ['lunge', 'side-lunge', 'step-up', 'wall-sit', 'kb-swing', 'mountain-climber', 'leg-extension'],
  back: ['rdl', 'kb-swing', 'back-extension', 'russian-twist', 'superman', 'bicycle-crunch'],
  shoulders: ['shoulder-press', 'arnold-press', 'lateral-raise', 'front-raise', 'pushup', 'bench-dip', 'incline-press', 'face-pull', 'chair-dip', 'counter-pushup', 'knee-pushup', 'wall-pushup', 'standing-y-raise'],
  hips: ['side-lunge', 'sumo-squat', 'lunge', 'clamshell', 'kb-swing'],
  wrists: ['pushup', 'plank', 'side-plank', 'mountain-climber', 'bench-dip', 'wrist-curl', 'bird-dog', 'db-chest-press', 'incline-press', 'chair-dip', 'counter-pushup', 'knee-pushup', 'prone-y-lift'],
};

// Each slot lists good choices, best first. The first one she can do is used.
const SLOTS = {
  squat: ['leg-press', 'goblet-squat', 'squat', 'wall-sit'],
  hinge: ['rdl', 'hip-thrust', 'glute-bridge', 'donkey-kick'],
  push: ['machine-chest-press', 'db-chest-press', 'pushup', 'wall-pushup', 'counter-pushup', 'knee-pushup', 'shoulder-press', 'lateral-raise'],
  pull: ['seated-row', 'db-row', 'lat-pulldown', 'band-pull-apart', 'reverse-fly', 'superman', 'prone-y-lift'],
  core: ['dead-bug', 'plank', 'bird-dog', 'reverse-crunch', 'crunch'],
  arms: ['bicep-curl', 'tricep-extension', 'hammer-curl', 'kickback', 'chair-dip', 'towel-curl'],
  single: ['step-up', 'lunge', 'side-lunge', 'calf-raise', 'clamshell'],
  glute: ['glute-bridge', 'hip-thrust', 'donkey-kick', 'clamshell'],
  shoulder: ['shoulder-press', 'lateral-raise', 'reverse-fly', 'band-pull-apart', 'standing-y-raise', 'arm-circles'],
  carry: ['farmer-carry', 'calf-raise', 'wall-sit'],
};

// Slots to borrow from, in order, when a slot has no unused move she can do.
const FALLBACK = ['core', 'glute', 'single', 'carry', 'hinge', 'squat', 'arms', 'shoulder', 'pull', 'push'];

const TEMPLATES = {
  2: [['Full Body A', ['squat', 'push', 'pull', 'hinge', 'core']], ['Full Body B', ['hinge', 'shoulder', 'pull', 'single', 'core']]],
  3: [['Full Body A', ['squat', 'push', 'pull', 'core']], ['Full Body B', ['hinge', 'shoulder', 'pull', 'single', 'core']], ['Full Body C', ['squat', 'push', 'glute', 'arms', 'core']]],
  4: [['Lower Body', ['squat', 'hinge', 'single', 'glute', 'core']], ['Upper Body', ['push', 'pull', 'shoulder', 'arms', 'core']],
      ['Lower + Core', ['hinge', 'squat', 'glute', 'carry', 'core']], ['Upper + Balance', ['pull', 'push', 'arms', 'single', 'core']]],
};
const LETTERS = ['A', 'B', 'C', 'D'];

// Week-by-week progression: change in sets and in reps (seconds for holds).
const PROGRESSION = [{ sets: 0, reps: -2, note: 'Easy start: learn the moves' }, { sets: 0, reps: 0, note: 'Settle in' },
  { sets: 1, reps: -2, note: 'One more round' }, { sets: 1, reps: 0, note: 'Strongest week' }];

export function clampDays(n) { return Math.max(2, Math.min(4, Number(n) || 3)); }

export function avoidSet(profile) {
  const s = new Set();
  for (const t of profile.trouble || []) for (const id of AVOID[t] || []) s.add(id);
  return s;
}

/** A new or nervous starter gets the gentlest version of a slot first (Wall Push-ups before floor Push-ups). */
export function easyStart(profile = {}) { return (profile.experience || 'beginner') === 'beginner' || profile.feeling === 'nervous' || (profile.feelings || []).includes('nervous'); }

export function pickFor(slot, owned, avoid, used, focus, easyFirst = false) {
  let ids = Array.isArray(slot) ? slot : SLOTS[slot];
  if (easyFirst) ids = [...ids].sort((a, b) => ((byId[a] || {}).level !== 'beginner') - ((byId[b] || {}).level !== 'beginner'));
  if (focus === 'joints' && slot === 'single') ids = [...ids].sort((a, b) => (b === 'calf-raise') - (a === 'calf-raise'));
  const ok = (id) => { const e = EXERCISES.find((x) => x.id === id); return e && !avoid.has(id) && hasEquipment(e, owned); };
  const fresh = ids.find((id) => ok(id) && !used.has(id));
  if (fresh) return fresh;
  // Nothing new fits this slot: borrow a new move from a neighbouring slot before repeating one.
  for (const alt of FALLBACK) {
    if (alt === slot) continue;
    const alts = easyFirst ? [...SLOTS[alt]].sort((a, b) => ((byId[a] || {}).level !== 'beginner') - ((byId[b] || {}).level !== 'beginner')) : SLOTS[alt];
    const f = alts.find((id) => ok(id) && !used.has(id));
    if (f) return f;
  }
  return ids.find(ok) || null;
}

/** How many moves fit in her minutes: roughly one every 6 minutes, 3-7. */
export function movesFor(minutes, track = 'gentle') {
  const m = Number(minutes) || 30;
  // E1.4: Lift sessions run up to 90 minutes and 8 moves; up to 45 minutes it is unchanged (cap 6).
  if (track === 'lift') return Math.max(3, Math.min(8, Math.round(m / (m >= 45 ? 7.5 : 6))));
  return Math.max(3, Math.min(7, Math.round(m / 6)));
}

/** E0.2: the plan heading for each track. Gentle keeps today's words exactly. */
export function planHeading(track = 'gentle') {
  if (track === 'lift') return 'Your 4-week plan: build strength';
  if (track === 'lockin') return 'Your 4-week plan: show up and build the habit';
  return 'Your 4-week plan';
}

export function buildProgram(profile = {}) {
  const track = trackOf(profile);
  let level = ['beginner', 'intermediate', 'advanced'].includes(profile.experience) ? profile.experience : 'beginner';
  if (track === 'lockin' && level === 'beginner') level = 'intermediate';   // Lock In: intermediate dose
  const owned = profile.equipment && profile.equipment.length ? profile.equipment : ['none'];
  if (track === 'lift' && canLift(profile)) return liftPlan(profile);   // E1.3: the first four weeks of a real Lift program
  const days = clampDays((profile.workoutDays || []).length || 3);
  const avoid = avoidSet(profile);
  const count = movesFor(profile.minutes, track);
  const easy = easyStart(profile);
  const used = new Set();
  const plan = TEMPLATES[days].map(([name, slots], i) => {
    const picks = [];
    for (const s of slots) { const id = pickFor(s, owned, avoid, used, profile.focus, easy); if (id && !picks.includes(id)) { picks.push(id); used.add(id); } }
    return { name, letter: LETTERS[i], ids: picks.slice(0, count) };
  });
  const weeks = PROGRESSION.map((p, w) => ({
    week: w + 1, note: p.note,
    workouts: plan.map((wk) => ({
      name: wk.name, letter: wk.letter,
      exercises: wk.ids.map((id) => {
        const e = EXERCISES.find((x) => x.id === id);
        const d = e.dose[level];
        const isHold = e.unit === 'sec';
        const reps = Math.max(isHold ? 15 : 6, d.reps + (isHold ? p.reps * 2.5 : p.reps));
        const rest = track === 'lift' && e.kind === 'compound' ? Math.max(90, Math.min(120, d.rest)) : d.rest;   // Lift: 90-120 s on compound moves
        return { exId: id, sets: Math.min(4, d.sets + p.sets), reps: Math.round(reps), rest };
      }),
    })),
  }));
  return { version: 1, ...(track !== 'gentle' ? { track } : {}), level, daysPerWeek: days, minutes: Number(profile.minutes) || 30, focus: profile.focus || '', weeks };
}

/** E1.3: Lift track with a barbell or gym: the first four weeks (three loading weeks and a deload) of the program that fits her days. */
function liftPlan(profile) {
  const n = (profile.workoutDays || []).length || 3;
  const full = buildLiftProgram(liftProgramForDays(n), profile);
  const count = movesFor(profile.minutes, 'lift');
  const weeks = full.weeks.slice(0, 4).map((w) => ({ ...w, workouts: w.workouts.map((x) => ({ ...x, exercises: x.exercises.slice(0, count) })) }));
  return { version: 1, track: 'lift', program: full.id, level: full.level, daysPerWeek: full.daysPerWeek, minutes: Number(profile.minutes) || 30, focus: profile.focus || '', weeks };
}

/** Routines for week 1 of a plan being started. If an earlier plan already saved the very same workout (same name, same moves and amounts),
 *  that one is reused, so switching plans back and forth never piles up copies in My workouts. Nothing is ever removed. */
export function planRoutines(st, workouts, uid) {
  const key = (name, ex) => name + '|' + JSON.stringify(ex.map(({ uid: _u, ...x }) => x));
  const made = [];
  const mk = workouts.map((w) => {
    const k = key(`Plan: ${w.name}`, w.exercises);
    const old = st.routines.find((r) => r.note === 'From your 4-week plan' && key(r.name, r.exercises || []) === k) || made.find((r) => key(r.name, r.exercises) === k);
    if (old) return old;
    const r = { id: uid(), name: `Plan: ${w.name}`, note: 'From your 4-week plan', exercises: w.exercises.map((x) => ({ uid: uid(), ...x })), createdAt: Date.now(), updatedAt: Date.now() };
    made.push(r); return r;
  });
  st.routines = [...st.routines, ...made];
  return mk;
}
