import { workoutForDate, completedOn, addDays, ymd, parseYmd } from './calc.js';
// Plan follow-through: which workout of her 4-week plan is next. Pure functions.
// Progress is counted by workouts finished (history entries tagged planIdx), not by calendar days,
// so a missed day just means the same workout is still waiting. No failure state.
export function planSequence(plan) {
  const out = [];
  for (const w of plan?.weeks || []) for (const wk of w.workouts) out.push({ week: w.week, name: wk.name, letter: wk.letter, workout: wk });
  return out;
}

/** -> { idx, total, week, weeks, item, finished } or null when she has no plan. */
export function nextPlanStep(state) {
  const plan = state.plan;
  const seq = planSequence(plan);
  if (!seq.length) return null;
  let done = -1;
  for (const h of state.history || []) if (typeof h.planIdx === 'number' && h.startedAt >= (plan.startedAt || 0) - 1000) done = Math.max(done, h.planIdx);
  const idx = done + 1;
  if (idx >= seq.length) return { idx, total: seq.length, week: plan.weeks.length, weeks: plan.weeks.length, item: null, finished: true };
  return { idx, total: seq.length, week: seq[idx].week, weeks: plan.weeks.length, item: seq[idx], finished: false };
}

/** A routine-shaped object the player can start. */
export function routineFor(step, uid) {
  const w = step.item.workout;
  return { id: 'plan-' + step.idx, name: `Week ${step.item.week} · ${w.name}`, exercises: w.exercises.map((x) => ({ uid: uid(), ...x })) };
}

/** Her own edit (a set added, a move swapped) of the saved "Plan: ..." workout wins over the plan's copy, so Home starts what she changed. */
export function routineForEdited(state, step, uid) {
  const r = routineFor(step, uid);
  const mine = (state.routines || []).find((x) => x.edited && x.note === 'From your 4-week plan' && x.name === 'Plan: ' + step.item.name);
  if (mine && mine.exercises?.length) r.exercises = mine.exercises.map((x) => ({ ...x, uid: uid() }));
  return r;
}

/** While a 4-week plan is active, the day's scheduled starter routine is really "the plan's next workout".
 *  Returns "Week 1 · Full Body B" for a planned, not-yet-done day (dateStr >= todayStr), else null.
 *  Counts the planned, unfinished days from today up to dateStr so each gets the right workout. Pure; saved data is never changed. */
export function planNameForDate(state, dateStr, todayStr) {
  const step = nextPlanStep(state);
  if (!step || step.finished || dateStr < todayStr) return null;
  const r = workoutForDate(state, dateStr);
  if (!r || (r.note !== 'From your 4-week plan' && r.note !== 'Made for you from your answers')) return null;
  if (completedOn(state, dateStr).length) return null;
  let k = 0;
  for (let d = parseYmd(todayStr); ymd(d) < dateStr; d = addDays(d, 1)) {
    const ds = ymd(d), w = workoutForDate(state, ds);
    if (w && !completedOn(state, ds).length) k++;
  }
  const item = planSequence(state.plan)[step.idx + k];
  return item ? `Week ${item.week} · ${item.name}` : null;
}
