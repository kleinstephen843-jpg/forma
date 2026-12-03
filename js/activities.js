// Other activity (walks, swims, classes...). Pure helpers. Stored in the optional `activities` list:
// { id, date:'YYYY-MM-DD', type, minutes, felt?:'easy'|'good'|'tough', startedAt }
export const ACTIVITY_TYPES = [
  { id: 'walk', emoji: '🚶', label: 'Walk' },
  { id: 'swim', emoji: '🏊', label: 'Swim' },
  { id: 'bike', emoji: '🚴', label: 'Bike' },
  { id: 'yoga', emoji: '🧘', label: 'Yoga or stretch class' },
  { id: 'dance', emoji: '💃', label: 'Dance' },
  { id: 'garden', emoji: '🌱', label: 'Gardening' },
  { id: 'other', emoji: '✨', label: 'Something else' },
];
export const FELT = [{ id: 'easy', label: 'Easy' }, { id: 'good', label: 'Just right' }, { id: 'tough', label: 'Tough' }];
export const typeOf = (id) => ACTIVITY_TYPES.find((t) => t.id === id) || ACTIVITY_TYPES[ACTIVITY_TYPES.length - 1];

/** Clean what she typed into a safe entry, or null if there is nothing sensible to save. */
export function cleanActivity(a, now = Date.now()) {
  const minutes = Math.round(Number(String(a?.minutes ?? '').replace(',', '.')));
  if (!Number.isFinite(minutes) || minutes < 1) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a?.date || '')) return null;
  const out = { id: a.id || 'a' + now.toString(36) + Math.random().toString(36).slice(2, 5), date: a.date, type: typeOf(a.type).id, minutes: Math.min(minutes, 600), startedAt: a.startedAt || now };
  if (FELT.some((f) => f.id === a.felt)) out.felt = a.felt;
  return out;
}
export const activitiesOn = (state, date) => (state.activities || []).filter((a) => a.date === date);
export const activitiesNewestFirst = (state) => [...(state.activities || [])].sort((a, b) => b.date.localeCompare(a.date) || (b.startedAt || 0) - (a.startedAt || 0));
/** Count and minutes for dates a..b inclusive (ymd strings). */
export function activityTotals(state, a, b) {
  const list = (state.activities || []).filter((x) => x.date >= a && x.date <= b);
  return { count: list.length, minutes: list.reduce((n, x) => n + x.minutes, 0) };
}
