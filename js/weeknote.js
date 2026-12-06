// "Your week, written for you" (Premium): the Monday recap gains a few kind sentences and, maybe, one tweak she can accept with one tap.
// The app builds the list of possible tweaks from HER OWN plan; the server can only pick one by id, so it can never invent an action.
import { ymd, addDays, workoutForDate } from './calc.js';

/** Up to 3 safe tweaks for the rest of this week: days with nothing planned. Ids look like rest:2026-12-09 or routine:<id>:2026-12-10. */
export function tweakOptions(s, now = new Date()) {
  const out = [], free = [];
  for (let i = 0; i < 7 && free.length < 3; i++) {
    const d = addDays(now, i), key = ymd(d);
    if (s.schedule?.dates?.[key] || workoutForDate(s, key)) continue;
    if ((s.history || []).some((h) => h.date === key)) continue;
    free.push({ key, name: d.toLocaleDateString('en-US', { weekday: 'long' }) });
  }
  if (free[0]) out.push({ id: 'rest:' + free[0].key, label: `Make ${free[0].name} a rest day` });
  const r = (s.routines || []).find((x) => x && x.id && x.name);
  if (r && free[1]) out.push({ id: `routine:${r.id}:${free[1].key}`, label: `Put "${String(r.name).slice(0, 40)}" on ${free[1].name}` });
  return out.filter((o) => /^[\w:-]{1,40}$/.test(o.id));
}
/** What the server sees: only counts and short names, never food, weights or notes. */
export function weekPayload(r, s) {
  const p = s.profile || {};
  return { weekStart: r.weekStart, workouts: r.workouts, minutes: r.minutes, activities: r.activities, activityMinutes: r.activityMinutes, proteinDays: r.proteinDays, waterDays: r.waterDays, showed: r.showed,
    streak: s.streak?.current || 0, goal: p.focus || '', goEasy: p.trouble || [], wins: (r.wins || []).slice(0, 3).map((w) => ({ name: w.name })) };
}
/** Apply one accepted tweak to the schedule. Returns what it did in plain words, or null if it no longer applies. */
export function applyTweak(st, id) {
  const m = /^rest:(\d{4}-\d{2}-\d{2})$/.exec(id) || /^routine:([\w-]+):(\d{4}-\d{2}-\d{2})$/.exec(id);
  if (!m) return null;
  const date = m[m.length - 1], what = m.length === 3 ? m[1] : 'rest';
  if (what !== 'rest' && !(st.routines || []).some((x) => x.id === what)) return null;
  if (st.schedule.dates[date]) return null;       // she planned that day herself since: leave it alone
  st.schedule.dates[date] = what;
  return { date, what };
}
