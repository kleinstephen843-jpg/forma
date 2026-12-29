// E5.4: "How capable do you feel this week?" Optional, once a week, one tap. Never nagged.
// Stored (optional) as `capable` = { weeks: { 'YYYY-MM-DD' (the Monday): 1-5 }, skipped: { 'YYYY-MM-DD': true }, off?: true }. Existing people have none.
export const FACES = ['Not very', 'A little', 'Getting there', 'Fairly', 'Very'];
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const C = (s) => (s && s.capable && typeof s.capable === 'object' && !Array.isArray(s.capable) ? s.capable : null);
export const startCapable = () => ({ weeks: {}, skipped: {} });
const weeksOf = (s) => { const c = C(s); return c && c.weeks && typeof c.weeks === 'object' ? c.weeks : {}; };
/** Answers in date order: [{week, v}] with only valid values. */
export const answers = (s) => Object.entries(weeksOf(s)).filter(([k, v]) => DAY_RE.test(k) && Number.isInteger(v) && v >= 1 && v <= 5).map(([week, v]) => ({ week, v })).sort((a, b) => a.week.localeCompare(b.week));
/** Show the Home card? Only for people who have the feature, once this week, not skipped, not switched off. */
export function due(s, weekStart) {
  const c = C(s); if (!c || c.off || !DAY_RE.test(weekStart || '')) return false;
  return weeksOf(s)[weekStart] == null && !(c.skipped && c.skipped[weekStart]);
}
export const answer = (s, weekStart, v) => { const c = C(s); if (!c || !DAY_RE.test(weekStart) || !(Number.isInteger(v) && v >= 1 && v <= 5)) return c; return { ...c, weeks: { ...weeksOf(s), [weekStart]: v } }; };
export const skip = (s, weekStart) => { const c = C(s); if (!c || !DAY_RE.test(weekStart)) return c; return { ...c, skipped: { ...(c.skipped || {}), [weekStart]: true } }; };
/** A plain sentence about the trend, or '' when there is not enough to say. Never negative. */
export function trendLine(s) {
  const a = answers(s); if (a.length < 2) return '';
  const d = a[a.length - 1].v - a[0].v;
  return d > 0 ? 'You feel more capable than when you began.' : d === 0 ? 'You feel about as capable as when you began, and that is steady.' : 'Some weeks feel harder than others. That is normal, and showing up still counts.';
}
