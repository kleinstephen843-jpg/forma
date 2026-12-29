// E2.6: friend codes (Lock In and Lift, signed-in accounts only). A friend sees only: first name, streak, level, workouts this week.
import { trackOf } from './track.js';
import { pointsFor, levelFor, pointsOn } from './points.js';
import { progressFor, weekStartOf } from './challenge.js';
import { view, localDay } from './streak.js';
import { isMinor } from './calc.js';

export const friendsOn = (state) => ['lockin', 'lift'].includes(trackOf(state.profile));
export const under18 = (state) => isMinor(state.profile);
/** The only things that ever leave the phone for friends. Nothing about food, weight or photos. */
export function myCard(state, now = new Date()) {
  const name = String((state.profile && state.profile.name) || '').trim();
  return {
    name: !name || name === 'Friend' ? '' : name.split(/\s+/)[0].slice(0, 20),
    streak: view(state.streak, localDay(now)).current,
    level: pointsOn(state) ? levelFor(pointsFor(state).total).index : null,
    week: progressFor(state, { week: weekStartOf(now), id: 'workouts', target: 0 }).have,
    u18: under18(state),
  };
}
/** Codes are 6 letters or digits; spaces, dashes and case are forgiven. */
export const cleanFriendCode = (t) => { const c = String(t || '').toUpperCase().replace(/[\s-]/g, ''); return /^[A-HJ-NP-Z2-9]{6}$/.test(c) ? c : null; };
export const AGE_NOTE = 'Friends can only be people in the same age group. If you are under 18, only add friends who are also under 18, and talk with a parent or guardian about who you add.';
