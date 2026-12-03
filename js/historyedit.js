// Fixing a finished workout: edit sets/date or delete, then re-derive everything stored on history entries
// (totalSets, volume, personal-best markers). Pure; the UI calls these inside store.update.
import { personalRecords } from './calc.js';

const num = (v) => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };

/** Re-derive totalSets, volume and prs for every workout, oldest first (same rule as the finish screen: a pb beats every earlier weight). */
export function recomputeHistory(history) {
  const order = history.map((h, i) => [h, i]).sort((a, b) => (a[0].date || '').localeCompare(b[0].date || '') || (a[0].startedAt || 0) - (b[0].startedAt || 0) || a[1] - b[1]);
  const seen = [];
  for (const [h] of order) {
    const before = personalRecords(seen);
    h.totalSets = (h.exercises || []).reduce((t, e) => t + (e.sets || []).filter((x) => x.done).length, 0);
    h.volume = (h.exercises || []).reduce((t, e) => t + (e.sets || []).filter((x) => x.done).reduce((u, x) => u + num(x.weight) * num(x.reps), 0), 0);
    const after = personalRecords([{ date: h.date, exercises: h.exercises || [] }]);
    h.prs = Object.values(after).filter((p) => p.weight > 0 && (!before[p.exId] || p.weight > before[p.exId].weight))
      .map((p) => ({ exId: p.exId, name: p.name, weight: p.weight, reps: p.reps }));
    seen.push(h);
  }
  return history;
}

/** Apply an edit. edit = { date?, sets?: [[{weight,reps,done}] per exercise] }. Returns false if the workout is missing. */
export function editWorkout(state, id, edit) {
  const h = state.history.find((x) => x.id === id);
  if (!h) return false;
  if (edit.date && /^\d{4}-\d{2}-\d{2}$/.test(edit.date)) {
    h.date = edit.date;
    const [y, m, d] = edit.date.split('-').map(Number);
    const old = new Date(h.startedAt || Date.now());
    const moved = new Date(y, m - 1, d, old.getHours(), old.getMinutes()).getTime();
    const shift = moved - (h.startedAt || moved);
    h.startedAt = moved; if (h.endedAt) h.endedAt += shift;
  }
  if (edit.sets) h.exercises.forEach((e, i) => {
    const src = edit.sets[i]; if (!src) return;
    e.sets = e.sets.map((s, j) => src[j] ? { ...s, weight: num(src[j].weight), reps: Math.min(999, Math.round(num(src[j].reps))), done: src[j].done !== false } : s);
  });
  recomputeHistory(state.history);
  return true;
}

/** Remove a workout. Returns the removed entry (for Undo) or null. */
export function deleteWorkout(state, id) {
  const i = state.history.findIndex((x) => x.id === id);
  if (i < 0) return null;
  const [h] = state.history.splice(i, 1);
  recomputeHistory(state.history);
  return { h, index: i };
}
/** Put a deleted workout back where it was. */
export function restoreWorkout(state, removed) {
  if (!removed || state.history.some((x) => x.id === removed.h.id)) return;
  state.history.splice(Math.min(removed.index, state.history.length), 0, removed.h);
  recomputeHistory(state.history);
}
