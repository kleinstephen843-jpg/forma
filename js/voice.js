// E7.2: one voice per track. Every line the screens show in the track's voice lives here (see COPY.md, "Voice per track").
// Gentle keeps today's words exactly. A line is a string, or a function of a number (streak days).
import { trackOf } from './track.js';

export const VOICE = {
  greetingMorning: { gentle: 'Good morning', lockin: 'Morning. Let’s go', lift: 'Morning. Train today', prep: 'Morning. Today’s plan' },
  greetingAfternoon: { gentle: 'Good afternoon', lockin: 'Afternoon. Keep showing up', lift: 'Afternoon. Time to lift', prep: 'Afternoon. On target' },
  greetingEvening: { gentle: 'Good evening', lockin: 'Evening. You showed up', lift: 'Evening. Log your session', prep: 'Evening. Close out the day' },
  planHeading: { gentle: 'Your 4-week plan', lift: 'Your 4-week plan: build strength', lockin: 'Your 4-week plan: show up and build the habit', prep: 'Your 4-week plan: on target' },
  workoutDone: { gentle: 'Workout complete!', lockin: 'Done. You showed up.', lift: 'Session logged.', prep: 'Session logged.' },
  restDay: { gentle: 'Rest day', lockin: 'Rest day. Back at it next time.', lift: 'Rest day. Recover.', prep: 'Rest day' },
  welcomeBack: { gentle: 'Welcome back!', lockin: 'Good to see you. Start small today.', lift: 'Back in. Start light.', prep: 'Back on plan.' },
  paywallTitle: { gentle: 'What Premium adds', lockin: 'What Premium adds: help to keep showing up', lift: 'What Premium adds: log faster', prep: 'What Premium adds: precise logging' },
  streak: {
    gentle: (n) => `${n}-day streak going`,
    lockin: (n) => `${n} days in a row. Show up today.`,
    lift: (n) => `${n}-day streak`,
    prep: (n) => `Streak: ${n} days`,
  },
};

/** The line for a key in a track's voice; a missing track means Gentle. */
export function say(key, track, n) {
  const t = trackOf({ track });
  const v = VOICE[key] && VOICE[key][t];
  return typeof v === 'function' ? v(n) : v;
}

export function greetingFor(track, hour = new Date().getHours()) {
  return say(hour < 12 ? 'greetingMorning' : hour < 18 ? 'greetingAfternoon' : 'greetingEvening', track);
}

/** Home headline split: "Evening" + "You showed up", so the big line stays short ("Evening, Mom") on small phones.
 *  Gentle has no second part and reads exactly as before ("Good evening"). */
export function greetingParts(track, hour = new Date().getHours()) {
  const g = greetingFor(track, hour); const k = g.indexOf('. ');
  return k < 0 ? { head: g, tail: '' } : { head: g.slice(0, k), tail: g.slice(k + 2) };
}
