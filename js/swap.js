// "Swap this move": alternatives that train the same main muscle, fit her equipment and avoid her go-easy spots.
// Pure helpers: no DOM, no storage.
import { EXERCISES, byId, hasEquipment, liftVisible } from './data/exercises.js';
import { avoidSet } from './programs.js';

/** Up to `limit` alternatives for exId. `taken` = move ids already in this workout. */
export function swapOptions(exId, profile = {}, taken = [], limit = 4) {
  const e = byId[exId];
  if (!e) return [];
  const owned = profile.equipment && profile.equipment.length ? profile.equipment : ['none'];
  const avoid = avoidSet(profile);
  const skip = new Set([exId, ...taken]);
  const main = e.primary[0];
  const score = (c) => {
    let n = 0;
    if (c.primary[0] === main) n += 4;
    n += c.primary.filter((m) => e.primary.includes(m)).length * 2;
    if (c.unit === e.unit) n += 1;
    if (c.kind === e.kind) n += 1;
    if (c.level === e.level) n += 0.5;
    return n;
  };
  return EXERCISES
    .filter((c) => !skip.has(c.id) && !c.mobility && c.primary.includes(main) && !avoid.has(c.id) && hasEquipment(c, owned) && liftVisible(c, profile))
    .map((c) => ({ c, s: score(c) })).sort((a, b) => b.s - a.s || a.c.name.localeCompare(b.c.name))
    .slice(0, limit).map((x) => x.c);
}

export function levelOf(profile = {}) { return ['beginner', 'intermediate', 'advanced'].includes(profile.experience) ? profile.experience : 'beginner'; }

/** A routine row for `newId`, keeping the old sets count but using the new move's own reps and rest. */
export function swappedRow(row, newId, profile) {
  const d = byId[newId].dose[levelOf(profile)];
  return { ...row, exId: newId, reps: d.reps, rest: d.rest };
}

/** Change one move inside a saved routine (first match). Returns true if something changed. */
export function swapInRoutine(routine, oldId, newId, profile) {
  const i = routine.exercises.findIndex((x) => x.exId === oldId);
  if (i < 0 || !byId[newId]) return false;
  routine.exercises[i] = swappedRow(routine.exercises[i], newId, profile);
  return true;
}

/** Swap the move at active.idx (no sets done yet). */
export function swapInActive(active, newId, profile) {
  const cur = active.exercises[active.idx];
  const meta = byId[newId];
  if (!cur || !meta || cur.sets.some((s) => s.done)) return false;
  const d = meta.dose[levelOf(profile)];
  active.exercises[active.idx] = { exId: newId, origId: cur.origId || cur.exId, name: meta.name, rest: d.rest, unit: meta.unit, sets: cur.sets.map(() => ({ reps: d.reps, weight: '', done: false })) };
  active.restUntil = null;
  return true;
}
