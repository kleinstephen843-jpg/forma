// Optional goal weight: one calm sentence about the last 4 weeks. No deadlines, no red, no pressure, no medical advice.
// Stored as optional profile.goalKg. All weights are kg here.
export const GOAL_MIN_KG = 30, GOAL_MAX_KG = 300;
export const validGoalKg = (kg) => Number.isFinite(+kg) && +kg >= GOAL_MIN_KG && +kg <= GOAL_MAX_KG;

const DAY = 86400000;
const t = (ds) => new Date(ds + 'T12:00:00').getTime();

/** Change over her last 28 days of weigh-ins (needs 2+ entries at least 7 days apart). Returns null if there is not enough. */
export function fourWeekChange(weights = [], now = new Date()) {
  const from = new Date(now).getTime() - 28 * DAY;
  const w = [...weights].filter((x) => x.date && Number.isFinite(+x.kg) && t(x.date) >= from && t(x.date) <= new Date(now).getTime() + DAY).sort((a, b) => a.date.localeCompare(b.date));
  if (w.length < 2 || t(w[w.length - 1].date) - t(w[0].date) < 7 * DAY) return null;
  return { kg: +w[w.length - 1].kg - +w[0].kg, last: +w[w.length - 1].kg };
}

/** True when her weigh-ins started on one side of the goal and the latest one is clearly on the other side (more than 0.5 kg past it). */
export function passedGoal(goalKg, weights = []) {
  if (!validGoalKg(goalKg)) return false;
  const w = [...weights].filter((x) => x.date && Number.isFinite(+x.kg)).sort((a, b) => a.date.localeCompare(b.date));
  if (w.length < 2) return false;
  const a = +w[0].kg - +goalKg, z = +w[w.length - 1].kg - +goalKg;
  return Math.abs(z) > 0.5 && Math.abs(a) > 0.5 && (a < 0) !== (z < 0);
}

/**
 * One kind sentence, or null when she has no goal.
 * fmt(kg) turns kilograms into a short string such as "2.2 lb".
 */
export function goalSentence(goalKg, weights = [], fmt = (kg) => kg.toFixed(1) + ' kg', now = new Date()) {
  if (!validGoalKg(goalKg)) return null;
  const sorted = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const last = sorted[sorted.length - 1];
  if (!last) return 'Log your weight when you like. We will show a gentle picture here.';
  const toGoal = +goalKg - +last.kg; // negative = goal is lower
  if (Math.abs(toGoal) <= 0.5) return 'You are right around your goal. Lovely. Keep doing what feels good.';
  if (passedGoal(goalKg, weights)) return 'You have reached your goal and gone a little past it. Well done. There is no hurry to change anything; keeping your weight steady is a fine next step.';
  const c = fourWeekChange(weights, now);
  if (!c) return 'Log your weight about once a week and we will show a gentle 4-week picture here.';
  if (Math.abs(c.kg) < 0.3) return 'Your weight has been steady over the last 4 weeks. Steady is a fine place to be.';
  const toward = (c.kg < 0) === (toGoal < 0);
  if (toward) return `Over the last 4 weeks you have moved about ${fmt(Math.abs(c.kg))} toward your goal. Slow and steady is a lovely pace.`;
  return 'Over the last 4 weeks your weight moved a little the other way. Day-to-day changes are normal, and there is no hurry.';
}
