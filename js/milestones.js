// Milestones and badges: pure functions of the saved state. Nothing is stored except which badges she has already celebrated.
import { MILESTONES as STREAK_DAYS } from './streak.js';
import { healthDay, stepGoal } from './healthcalc.js';
import { showedUpDates, dayTotals, parseYmd, calDays } from './calc.js';

export const MILESTONES = [
  { id: 'first-workout', title: 'First workout', hint: 'Finish any workout.', color: '#4F7F6E' },
  { id: 'ten-workouts', title: '10 workouts', hint: 'Finish 10 workouts.', color: '#E39A78' },
  { id: 'first-pr', title: 'First personal best', hint: 'Lift a little more than before.', color: '#E2B357' },
  { id: 'food-week', title: '7 days of food logging', hint: 'Log food on 7 different days.', color: '#8C86C9' },
  { id: 'thirty-days', title: '30 days with Kindstart', hint: 'Be here for 30 days.', color: '#5E9C88' },
  ...STREAK_DAYS.map((n, i) => ({ id: 'streak-' + n, title: n + '-day streak', hint: 'Open Kindstart ' + n + ' days in a row.', color: ['#E3865E', '#E39A78', '#E2B357', '#D9884A', '#C9703E', '#B85F36', '#9E4F2E'][i] })),
];

// Only shown once she has connected Apple Health (iPhone app), so the web app's "x of y" is unchanged.
export const HEALTH_MILESTONES = [
  { id: 'steps-5000', title: 'A 5,000-step day', hint: 'Walk 5,000 steps in a day.', color: '#5E9C88' },
  { id: 'steps-10000', title: 'A 10,000-step day', hint: 'Walk 10,000 steps in a day.', color: '#4F7F6E' },
  { id: 'steps-goal-week', title: 'A week at your step goal', hint: 'Reach your step goal 7 days in a row.', color: '#E2B357' },
];
export const milestonesFor = (state) => (state.health?.on ? [...MILESTONES, ...HEALTH_MILESTONES] : MILESTONES);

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
    const days = calDays(parseYmd(first), new Date(now));
    if (days >= 29) out.add('thirty-days');
  }
  const best = Math.max(0, +state.streak?.best || 0);
  for (const n of STREAK_DAYS) if (best >= n) out.add('streak-' + n);
  if (state.health?.on) {
    const days = Object.keys(state.health.days || {}).sort(); const goal = stepGoal(state);
    const steps = (d) => healthDay(state, d).steps;
    if (days.some((d) => steps(d) >= 5000)) out.add('steps-5000');
    if (days.some((d) => steps(d) >= 10000)) out.add('steps-10000');
    let run = 0, prev = null;
    for (const d of days) { const ok = steps(d) >= goal; run = ok ? (prev && calDays(parseYmd(prev), parseYmd(d)) === 1 ? run + 1 : 1) : 0; prev = d; if (run >= 7) { out.add('steps-goal-week'); break; } }
  }
  return out;
}
