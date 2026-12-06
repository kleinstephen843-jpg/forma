// Apple Health helpers that only read saved data (no plugin, no store), so calc, recap and milestones can use them.
export const STEP_GOALS = [3000, 4000, 5000, 6000, 7000, 8000, 10000, 12000];
export const DEFAULT_STEP_GOAL = 5000;
export const stepGoal = (s) => { const g = +s.health?.goal; return g >= 3000 && g <= 12000 ? Math.round(g) : DEFAULT_STEP_GOAL; };
export const healthDay = (s, date) => { const d = s.health?.days?.[date]; return { steps: Math.max(0, Math.round(+d?.steps || 0)), kcal: Math.max(0, Math.round(+d?.kcal || 0)) }; };

const KINDS = [[/run|jog/i, 'run', 'Run'], [/walk|hik/i, 'walk', 'Walk'], [/cycl|bik/i, 'bike', 'Bike'], [/swim/i, 'swim', 'Swim'],
  [/yoga|pilates|stretch|flexib|mind/i, 'yoga', 'Yoga or stretch class'], [/danc/i, 'dance', 'Dance']];
/** Apple's workout name to one of our kinds. Anything unknown becomes "other" (never dropped). */
export const kindOf = (name) => { const k = KINDS.find((x) => x[0].test(String(name || ''))); return k ? { id: k[1], label: k[2] } : { id: 'other', label: 'Workout' }; };

/** Imported workouts that she has not already logged by hand (same day, same kind, within 30 minutes of when she logged it). */
export function importedActivities(s) {
  const mine = s.activities || [];
  return (s.health?.workouts || []).filter((w) => !mine.some((a) => a.date === w.date && (a.type === w.kind) && Math.abs((a.startedAt || 0) - w.startedAt) <= 30 * 60 * 1000));
}
/** "Run · 3.1 miles · 32 min · 290 cal" in her units. */
export function workoutLine(w, units) {
  const parts = [(KINDS.find((x) => x[1] === w.kind) || [0, 0, 'Workout'])[2]];
  if (w.meters) parts.push(units === 'metric' ? (w.meters / 1000).toFixed(1) + ' km' : (w.meters / 1609.344).toFixed(1) + ' miles');
  parts.push(w.minutes + ' min'); if (w.kcal) parts.push(w.kcal + ' cal');
  return parts.join(' · ');
}
