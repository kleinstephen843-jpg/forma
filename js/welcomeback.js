// Gentle re-engagement: if she has been away 4+ days, offer an easy 10-minute restart.
// Pure functions. Never guilt: no counts of missed days, no streak talk.
import { showedUpDates, ymd, parseYmd } from './calc.js';

export const AWAY_DAYS = 4;

/** Whole days since she last showed up (workout, food or water). null if she never has. */
export function daysAway(state, now = new Date()) {
  const dates = [...showedUpDates(state)].sort();
  if (!dates.length) return null;
  const last = parseYmd(dates[dates.length - 1]);
  const t = new Date(now); t.setHours(0, 0, 0, 0);
  return Math.round((t - last) / 86400000);
}

/** -> {days} when the welcome-back card should show, else null. */
export function welcomeBack(state, { now = new Date(), doneToday = false } = {}) {
  if (doneToday) return null;
  if (state.settings?.welcomeSeen === ymd(now)) return null;
  const d = daysAway(state, now);
  if (d === null || d < AWAY_DAYS) return null;
  return { days: d };
}

/** An easy, no-equipment, floor-and-standing routine of about 10 minutes. */
export function easyRestartRoutine(uid) {
  const mk = (exId, sets, reps) => ({ uid: uid(), exId, sets, reps, rest: 30 });
  return {
    id: 'restart-easy', name: 'Easy 10-minute restart',
    exercises: [mk('squat', 2, 8), mk('glute-bridge', 2, 10), mk('bird-dog', 2, 6), mk('calf-raise', 2, 10), mk('dead-bug', 2, 6)],
  };
}
