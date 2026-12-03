// Gentle Sunday "Plan your week" card. Pure: which days of the coming week (Mon-Sun) have nothing planned yet.
import { workoutForDate } from './calc.js';

const pad = (n) => String(n).padStart(2, '0');
const ymdOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** -> {openDays:[ymd...], week:[ymd x7]} on a Sunday when the card is wanted, else null. */
export function sundayPlan(state, now = new Date()) {
  if (now.getDay() !== 0 || !state.profile) return null;
  const todayStr = ymdOf(now);
  if (state.settings?.sundayPlanDismissed === todayStr) return null;
  const week = Array.from({ length: 7 }, (_, i) => ymdOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 + i)));
  const openDays = week.filter((d) => !workoutForDate(state, d) && state.schedule?.dates?.[d] !== 'rest');
  if (!openDays.length) return null;
  return { openDays, week };
}
