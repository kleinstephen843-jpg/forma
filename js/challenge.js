// E2.5: the weekly challenge (Lock In and Lift). The pick is stored once a week; progress is always worked out from what is logged,
// so editing or deleting an entry changes it honestly. No penalty for missing one: an old challenge just stays as it was.
import { dayTotals, startOfWeek, ymd, addDays, parseYmd, histDay } from './calc.js';
import { trackOf } from './track.js';
import { e1rmHistory } from './lifts.js';

export const CHALLENGES = {
  workouts: { title: (n) => `${n} workouts this week`, unit: 'workouts' },
  protein: { title: (n) => `Protein goal on ${n} days`, unit: 'days' },
  logall: { title: (n) => `Log food on ${n} days`, unit: 'days' },
  beatlift: { title: () => 'Beat one lift from last week', unit: 'lift' },
};
export const challengeOn = (state) => ['lockin', 'lift'].includes(trackOf(state.profile));
export const weekStartOf = (d) => ymd(startOfWeek(d));

const hasFood = (day) => !!day && typeof day === 'object' && (dayTotals(day).calories > 0 || ['breakfast', 'lunch', 'dinner', 'snacks'].some((k) => (day[k] || []).length));
const weekDays = (ws) => { const m = parseYmd(ws); return [0, 1, 2, 3, 4, 5, 6].map((i) => ymd(addDays(m, i))); };

/** Which challenges fit her: protein needs a goal, "beat a lift" is Lift only. The workout count follows her plan (2 to 4, usually 3). */
export function eligible(state) {
  const ids = ['workouts'];
  if (+(state.targets && state.targets.protein) > 0) ids.push('protein');
  ids.push('logall');
  if (trackOf(state.profile) === 'lift') ids.push('beatlift');
  return ids;
}
export function targetFor(state, id) {
  if (id === 'workouts') { const n = Object.keys((state.schedule && state.schedule.weekly) || {}).length || 3; return Math.min(4, Math.max(2, n)); }
  if (id === 'protein') return 4;
  if (id === 'logall') return 5;
  return 1;
}
/** The pick for a week: the same week always gives the same answer; weeks rotate through what fits. */
export function pickFor(state, ws) {
  const ids = eligible(state);
  const n = Math.floor(parseYmd(ws).getTime() / 604800000);
  const id = ids[((n % ids.length) + ids.length) % ids.length];
  return { week: ws, id, target: targetFor(state, id) };
}
/** { have, target, done } for a pick, from logged data only. */
export function progressFor(state, pick) {
  const days = weekDays(pick.week), set = new Set(days);
  const hist = Array.isArray(state.history) ? state.history.filter((h) => h && typeof h === 'object') : [];
  let have = 0;
  if (pick.id === 'workouts') have = hist.filter((h) => set.has(histDay(h))).length;
  else if (pick.id === 'logall') have = days.filter((d) => hasFood((state.diary || {})[d])).length;
  else if (pick.id === 'protein') { const g = +(state.targets && state.targets.protein) || 0; have = g > 0 ? days.filter((d) => hasFood((state.diary || {})[d]) && dayTotals(state.diary[d]).protein >= g).length : 0; }
  else if (pick.id === 'beatlift') {
    const ids = new Set(); hist.forEach((h) => (h.exercises || []).forEach((e) => e && e.exId && ids.add(e.exId)));
    for (const ex of ids) {
      const rows = e1rmHistory(hist, ex), before = rows.filter((r) => r.date < pick.week), now = rows.filter((r) => set.has(r.date));
      if (before.length && now.length && Math.max(...now.map((r) => r.kg)) > Math.max(...before.map((r) => r.kg)) + 1e-9) { have = 1; break; }
    }
  }
  return { have: Math.min(have, pick.target), target: pick.target, done: have >= pick.target };
}
export const badgeCount = (state) => (state.settings && Array.isArray(state.settings.challengeBadges) ? state.settings.challengeBadges.length : 0);
