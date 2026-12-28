// E1.3: build a Lift program for a person. Same shape as buildLibraryProgram():
// { id, name, level, daysPerWeek, minutes, weeks: [{ week, note, deload, workouts: [{ name, letter, exercises: [{ exId, sets, reps, repsHi?, rest }] }] }] }.
// Every 4th week (and so the last week) is a deload: half the sets, same moves, lighter weight. Pure functions: no DOM, no storage.
import { EXERCISES, byId, hasEquipment } from './data/exercises.js';
import { LIFT_PROGRAMS } from './data/liftprograms.js';
import { avoidSet } from './programs.js';

export { LIFT_PROGRAMS };
export const liftProgramById = Object.fromEntries(LIFT_PROGRAMS.map((p) => [p.id, p]));
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const isDeload = (week) => week % 4 === 0;   // 1-based: weeks 4, 8, 12

/** Can she run Lift programs? Same rule as the lift moves: a barbell or a full gym. */
export function canLift(profile = {}) { const own = profile.equipment || []; return own.includes('gym') || own.includes('barbell'); }

/** The program that suits the number of days she picked (used by the 4-week plan builder). */
export function liftProgramForDays(n) { return n >= 6 ? 'lift-ppl6' : n === 5 ? 'lift-split5' : n === 4 ? 'lift-upperlower4' : 'lift-fullbody3'; }

function weekNote(prog, w, n, deload) {
  if (deload) return 'Deload week: lighter weights, fewer sets';
  if (prog.linear) return 'Add 5 lb (2.5 kg) every session when all sets felt solid';
  return w === 1 ? 'Learn the moves, leave a rep or two in the tank' : w % 4 === 3 ? 'Push the last sets' : 'Add a rep or a little weight';
}

export function buildLiftProgram(id, profile = {}) {
  const prog = liftProgramById[id];
  if (!prog) return null;
  const owned = profile.equipment && profile.equipment.length ? profile.equipment : ['none'];
  const avoid = avoidSet(profile);
  const used = new Set();
  const plan = prog.workouts.map(([name, moves], i) => ({
    name, letter: LETTERS[i],
    moves: moves.map(([alts, sets, lo, hi]) => {
      const exId = alts.find((a) => byId[a] && !avoid.has(a) && hasEquipment(byId[a], owned) && (!used.has(a) || prog.linear)) || alts.find((a) => byId[a] && !avoid.has(a) && hasEquipment(byId[a], owned));
      if (exId) used.add(exId);
      return exId && { exId, sets, lo, hi };
    }).filter(Boolean),
  }));
  const n = prog.weeks;
  const weeks = Array.from({ length: n }, (_, k) => {
    const week = k + 1, deload = isDeload(week), step = Math.max(0, (week - 1) % 4);   // 0,1,2 loading, 3 deload
    return {
      week, deload, note: weekNote(prog, week, n, deload),
      workouts: plan.map((wk) => ({
        name: wk.name, letter: wk.letter,
        exercises: wk.moves.map(({ exId, sets, lo, hi }) => {
          const e = byId[exId], compound = e.kind === 'compound';
          const reps = deload ? lo : lo + Math.round((hi - lo) * Math.min(step, 2) / 2);
          const x = { exId, sets: deload ? Math.max(1, Math.ceil(sets / 2)) : sets, reps, rest: compound ? prog.rest[0] : prog.rest[1] };
          if (hi > lo) x.repsHi = hi;   // hypertrophy range, e.g. 8 to 12
          return x;
        }),
      })),
    };
  });
  return { version: 1, id: prog.id, name: prog.name, track: 'lift', level: ['beginner', 'intermediate', 'advanced'].includes(profile.experience) ? profile.experience : 'intermediate', daysPerWeek: prog.days, minutes: Number(profile.minutes) || 60, focus: profile.focus || '', weeks };
}
