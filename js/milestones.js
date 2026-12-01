// Milestones and badges: pure functions of the saved state. Nothing is stored except which badges she has already celebrated.
import { showedUpDates, dayTotals, parseYmd } from './calc.js';

export const MILESTONES = [
  { id: 'first-workout', title: 'First workout', hint: 'Finish any workout.', color: '#4F7F6E' },
  { id: 'ten-workouts', title: '10 workouts', hint: 'Finish 10 workouts.', color: '#E39A78' },
  { id: 'first-pr', title: 'First personal best', hint: 'Lift a little more than before.', color: '#E2B357' },
  { id: 'food-week', title: '7 days of food logging', hint: 'Log food on 7 different days.', color: '#8C86C9' },
  { id: 'thirty-days', title: '30 days with FORMA', hint: 'Be here for 30 days.', color: '#5E9C88' },
];

/** True once any exercise was lifted heavier than an earlier workout's best for that exercise. */
export function hasFirstPR(history = []) {
  const best = {};
  const sorted = [...history].sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0));
  for (const h of sorted) {
    const today = {};
    for (const ex of h.exercises || []) for (const s of ex.sets || []) {
      const w = s.done ? +s.weight || 0 : 0;
      if (w > (today[ex.exId] || 0)) today[ex.exId] = w;
    }
    for (const [id, w] of Object.entries(today)) {
      if (best[id] && w > best[id]) return true;
      best[id] = Math.max(best[id] || 0, w);
    }
  }
  return false;
}

/** Ids of the milestones she has earned. */
export function earnedMilestones(state, now = new Date()) {
  const out = new Set();
  const hist = state.history || [];
  if (hist.length >= 1) out.add('first-workout');
  if (hist.length >= 10) out.add('ten-workouts');
  if (hasFirstPR(hist)) out.add('first-pr');
  const foodDays = Object.values(state.diary || {}).filter((d) => d && dayTotals(d).calories > 0).length;
  if (foodDays >= 7) out.add('food-week');
  const first = [...showedUpDates(state)].sort()[0];
  if (first) {
    const days = Math.floor((new Date(now).setHours(0, 0, 0, 0) - parseYmd(first).getTime()) / 86400000);
    if (days >= 29) out.add('thirty-days');
  }
  return out;
}
