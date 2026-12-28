// E2.4: levels and points (Lock In and Lift). Points are worked out from what is logged, never stored,
// so nothing can count twice and editing or deleting an entry takes its points back on its own.
import { dayTotals } from './calc.js';
import { trackOf } from './track.js';

export const POINTS = { workout: 10, short: 5, food: 3, protein: 2, pb: 5 };
export const LEVELS = [
  { name: 'Starter', at: 0 }, { name: 'Regular', at: 30 }, { name: 'Committed', at: 100 },
  { name: 'Locked In', at: 250 }, { name: 'Unstoppable', at: 500 }, { name: 'Legend', at: 1000 },
];
/** Only Lock In and Lift see points and levels, unless she switched them off in Profile. */
export const pointsOn = (state) => ['lockin', 'lift'].includes(trackOf(state.profile)) && !(state.settings && state.settings.hidePoints);

/** Total points and a breakdown for everything logged so far. Never throws on odd data. */
export function pointsFor(state) {
  const b = { workouts: 0, short: 0, food: 0, protein: 0, pbs: 0 };
  for (const h of Array.isArray(state.history) ? state.history : []) {
    if (!h || typeof h !== 'object') continue;
    if (h.short) b.short++; else b.workouts++;
    if (Array.isArray(h.prs)) b.pbs += h.prs.length;
  }
  const goal = +(state.targets && state.targets.protein) || 0;
  for (const day of Object.values(state.diary || {})) {
    if (!day || typeof day !== 'object') continue;
    const t = dayTotals(day);
    if (!t.calories && !t.protein && !t.carbs && !t.fat && ![...(day.breakfast || []), ...(day.lunch || []), ...(day.dinner || []), ...(day.snacks || [])].length) continue;
    b.food++;
    if (goal > 0 && t.protein >= goal) b.protein++;
  }
  const total = b.workouts * POINTS.workout + b.short * POINTS.short + b.food * POINTS.food + b.protein * POINTS.protein + b.pbs * POINTS.pb;
  return { total, ...b };
}

/** Level for a points total: { index, name, at, next, toNext, pct }. */
export function levelFor(total) {
  const t = Math.max(0, Math.floor(+total || 0));
  let index = 0;
  LEVELS.forEach((l, i) => { if (t >= l.at) index = i; });
  const cur = LEVELS[index], nxt = LEVELS[index + 1] || null;
  return { index, name: cur.name, at: cur.at, next: nxt ? nxt.name : null, toNext: nxt ? nxt.at - t : 0, pct: nxt ? Math.round(((t - cur.at) / (nxt.at - cur.at)) * 100) : 100 };
}
