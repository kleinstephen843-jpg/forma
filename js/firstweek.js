// "Your first week": a small self-ticking checklist for new profiles. Pure functions, no sales copy.
import { dayTotals } from './calc.js';

export const FIRST_WEEK_DAYS = 7;

/** -> {items:[{id,label,done}], allDone} while the card should show, else null. */
export function firstWeek(state, now = new Date()) {
  const created = state.profile?.createdAt;
  if (!created || state.settings?.firstWeekHidden) return null;
  if (now.getTime() - created >= FIRST_WEEK_DAYS * 86400000) return null;
  const meal = Object.values(state.diary || {}).some((d) => d && dayTotals(d).calories > 0);
  const workout = (state.history || []).length > 0;
  const water = Object.values(state.water || {}).some((n) => n > 0);
  const items = [
    { id: 'meal', label: 'Log a meal', done: meal },
    { id: 'workout', label: 'Try a workout', done: workout },
    { id: 'water', label: 'Add a glass of water', done: water },
  ];
  return { items, allDone: items.every((i) => i.done) };
}
