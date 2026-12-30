// E7.3: names that fit the track. The same program, badge or level can carry two display names.
// Gentle and Lock In keep today's names. Lift gets direct, lifter-style names. Jargon is explained in plain English for everyone else.
import { trackOf } from './track.js';

// Program id -> { track: display name }. Anything missing keeps its own name.
export const PROGRAM_NAMES = {
  strong50: { lift: 'Strength foundations', prep: 'Strength foundations' },
  tone: { lift: 'Dumbbell strength at home' },
  tenmin: { lift: 'Short sessions, 3 lifts', lockin: '10-minute days' },
};
// Badge id -> { track: display title }
export const BADGE_NAMES = {
  'first-workout': { lift: 'First session logged' },
  'ten-workouts': { lift: '10 sessions' },
  'first-pr': { lift: 'First PR', prep: 'First personal best' },
};
// Level name -> { track: display name } (levels only show for Lock In and Lift)
export const LEVEL_NAMES = {
  Starter: { lift: 'Novice' }, Regular: { lift: 'Trained' }, Committed: { lift: 'Dedicated' },
  'Locked In': { lift: 'Heavy' }, Unstoppable: { lift: 'Elite' }, Legend: { lift: 'Legend' },
};
// Short plain-English notes behind an (i) for lifter jargon. Shown to Gentle and Lock In, not Lift or Prep.
export const JARGON = {
  PPL: 'Push, pull, legs: three kinds of session, rotated through the week.',
  PHUL: 'Power Hypertension Upper Lower: heavy days and lighter days, upper and lower body.',
  RIR: 'Reps in reserve: how many more reps you could have done.',
  RPE: 'How hard a set felt, from 1 (easy) to 10 (nothing left).',
  AMRAP: 'As many reps as you can do with good form.',
  '5×5': 'Five sets of five reps.',
  '1RM': 'The heaviest you could lift once.',
};

const pick = (map, key, track, fallback) => {
  const t = trackOf({ track });
  return (map[key] && map[key][t]) || fallback;
};
export const programName = (p, track) => pick(PROGRAM_NAMES, p.id, track, p.name);
export const badgeTitle = (m, track) => pick(BADGE_NAMES, m.id, track, m.title);
export const levelName = (name, track) => pick(LEVEL_NAMES, name, track, name);

/** Plain-English note for the first jargon term in a name, or '' when none applies or the track is used to it. */
export function jargonNote(name, track) {
  const t = trackOf({ track });
  if (t === 'lift' || t === 'prep') return '';
  const k = Object.keys(JARGON).find((j) => String(name).includes(j));
  return k ? `${k}: ${JARGON[k]}` : '';
}
