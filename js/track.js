// E0.1: a track for each person. profile.track is 'gentle' | 'lockin' | 'lift' | 'prep'; missing means 'gentle',
// so every old profile and backup keeps loading exactly as before. Switching a track never touches anything logged.
export const TRACKS = [
  { id: 'gentle', label: 'Gentle', sub: 'Easy, steady steps. Short sessions that build a habit.' },
  { id: 'lockin', label: 'Lock In', sub: 'Show up and build the habit with a bit more push.' },
  { id: 'lift', label: 'Lift', sub: 'Strength training: heavier work, longer sessions and a proper warm-up.' },
  { id: 'prep', label: 'Prep', sub: 'Getting ready for an event or a goal date.' },
];
const IDS = TRACKS.map((t) => t.id);
export function trackOf(profile) { const t = profile && profile.track; return IDS.includes(t) ? t : 'gentle'; }
export function trackLabel(id) { return (TRACKS.find((t) => t.id === id) || TRACKS[0]).label; }

/** The track setup suggests from answers already asked. Prep is never auto-picked. */
export function suggestTrack(a = {}) {
  const feelings = a.feelings || (a.feeling ? [a.feeling] : []);
  const ready = feelings.includes('ready'), curious = feelings.includes('curious');
  const goal = a.goal || (a.goals && a.goals[0]) || '';
  if (goal === 'muscle' && (a.experience === 'advanced' || ready)) return 'lift';
  if (a.experience === 'intermediate' && (ready || curious) && goal !== 'health') return 'lockin';
  return 'gentle';
}

/** E0.2: the time choices for a track. Lift adds 60, 75 and 90 (E1.4); the others keep the usual list. */
export function minutesForTrack(track, base = [10, 20, 30, 45]) { return track === 'lift' ? [...base, 60, 75, 90] : base; }
