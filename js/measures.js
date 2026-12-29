// E3.3 body measurements: every key is optional; old entries (waist, hips, chest, arm, thigh) still load.
export const MEASURES = {
  waist: 'Waist', hips: 'Hips', chest: 'Chest', shoulders: 'Shoulders',
  armL: 'Left arm', armR: 'Right arm', arm: 'Upper arm', thigh: 'Thigh', calf: 'Calf',
};
const DEFAULT_ORDER = ['waist', 'hips', 'chest', 'shoulders', 'armL', 'armR', 'thigh', 'calf'];
const LIFT_ORDER = ['chest', 'armL', 'armR', 'shoulders', 'waist', 'hips', 'thigh', 'calf'];
// Keys for the add sheet (legacy `arm` is not offered for new entries).
export function measureKeys(track) { return track === 'lift' ? LIFT_ORDER : DEFAULT_ORDER; }
// Keys to show: the track's order, plus the legacy `arm` only if some entry has it.
export function shownKeys(list, track) {
  const keys = measureKeys(track).slice();
  if ((list || []).some((m) => m && m.arm)) keys.splice(Math.min(keys.length, keys.indexOf('armR') + 1 || keys.length), 0, 'arm');
  return keys.filter((k) => (list || []).some((m) => m && m[k] > 0));
}
// Dated values for one key, oldest first.
export function series(list, key) {
  return (list || []).filter((m) => m && m[key] > 0 && m.date).sort((a, b) => a.date.localeCompare(b.date)).map((m) => ({ date: m.date, cm: m[key] }));
}
// Change since the first entry that has this key (cm), or null with fewer than 2 entries.
export function changeSince(list, key) {
  const s = series(list, key); if (s.length < 2) return null;
  return Math.round((s[s.length - 1].cm - s[0].cm) * 10) / 10;
}
