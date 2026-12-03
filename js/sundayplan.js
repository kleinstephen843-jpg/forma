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
  return { openDays, week, repeat: repeatLastWeek(state, now, openDays) };
}

/** Last week's finished workouts (the 7 days ending today) placed on the same weekday next week, only on open days and only for routines that still exist. -> [{date, routineId, name}] one per day. */
export function repeatLastWeek(state, now, openDays) {
  const open = new Set(openDays);
  const out = new Map();
  for (const h of state.history || []) {
    const r = (state.routines || []).find((x) => x.id === h.routineId);
    if (!r) continue;
    const hd = new Date(h.startedAt);
    const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(hd.getFullYear(), hd.getMonth(), hd.getDate())) / 86400000);
    if (days < 0 || days > 6) continue;
    const to = ymdOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7 - days));
    if (open.has(to) && !out.has(to)) out.set(to, { date: to, routineId: r.id, name: r.name });
  }
  return [...out.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Same idea from the Plan tab on any day: next 7 days' open days, filled from the last 7 days. -> [{date, routineId, name}] */
export function repeatPlanFromPlanTab(state, now = new Date()) {
  if (!state.profile) return [];
  const week = Array.from({ length: 7 }, (_, i) => ymdOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 + i)));
  const openDays = week.filter((d) => !workoutForDate(state, d) && state.schedule?.dates?.[d] !== 'rest');
  return openDays.length ? repeatLastWeek(state, now, openDays) : [];
}
