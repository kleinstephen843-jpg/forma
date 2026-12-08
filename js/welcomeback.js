// Gentle re-engagement: if she has been away 4+ days, offer an easy 10-minute restart.
// Pure functions. Never guilt: no counts of missed days, no streak talk.
import { avoidSet } from './programs.js';
import { showedUpDates, ymd, parseYmd, calDays } from './calc.js';

export const AWAY_DAYS = 4;

/** Whole days since she last showed up (workout, food or water). null if she never has. */
export function daysAway(state, now = new Date()) {
  const dates = [...showedUpDates(state)].sort();
  if (!dates.length) return null;
  const last = parseYmd(dates[dates.length - 1]);
  return Math.max(0, calDays(last, new Date(now))); // a phone clock set back never gives a negative count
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
const SOFT = { 'bird-dog': 'reverse-crunch' };
export function easyRestartRoutine(uid, profile = {}) {
  const avoid = avoidSet(profile); // a move that bothers her spot is swapped for a kind one
  const mk = (exId, sets, reps) => ({ uid: uid(), exId: avoid.has(exId) ? (SOFT[exId] || 'standing-march') : exId, sets, reps, rest: 30 });
  return {
    id: 'restart-easy', name: 'Easy 10-minute restart',
    exercises: [mk('squat', 2, 8), mk('glute-bridge', 2, 10), mk('bird-dog', 2, 6), mk('calf-raise', 2, 10), mk('dead-bug', 2, 6)],
  };
}

/** A gentle 5-minute stretch for rest days: existing mobility moves only, mostly standing or on a chair. */
export function restDayStretchRoutine(uid) {
  const mk = (exId, sets, reps) => ({ uid: uid(), exId, sets, reps, rest: 15 });
  return {
    id: 'rest-stretch', name: '5-minute gentle stretch',
    exercises: [mk('chest-opener', 1, 8), mk('hamstring-stretch', 1, 25), mk('wall-angels', 1, 8), mk('ankle-circles', 1, 10), mk('childs-pose', 1, 30)],
  };
}
