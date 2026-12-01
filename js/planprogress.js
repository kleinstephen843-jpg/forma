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
