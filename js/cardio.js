// E4.5 Prep: cardio minutes by type, typed-in daily steps, weekly targets. Pure helpers, no DOM.
// Stored in optional `cardio` ([{ id, date, type, minutes }]), `steps` ({ 'YYYY-MM-DD': n }) and profile.prep.cardioTarget { minutes?, steps? } (weekly).
import { ymd, parseYmd, startOfWeek } from './calc.js';
export const CARDIO_TYPES = [
  { id: 'liss', label: 'LISS (steady, easy)' }, { id: 'hiit', label: 'HIIT' }, { id: 'stairs', label: 'Stairs' },
  { id: 'incline', label: 'Incline walk' }, { id: 'bike', label: 'Bike' }, { id: 'row', label: 'Rowing' },
  { id: 'swim', label: 'Swim' }, { id: 'run', label: 'Run' }, { id: 'other', label: 'Other' },
];
export const cardioLabel = (id) => (CARDIO_TYPES.find((t) => t.id === id) || CARDIO_TYPES[CARDIO_TYPES.length - 1]).label;
const okDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const num = (v) => Math.round(Number(String(v == null ? '' : v).replace(/[, ]/g, '')));

/** A safe cardio entry, or null. */
export function cleanCardio(a, now = Date.now()) {
  const minutes = num(a && a.minutes);
  if (!(minutes >= 1) || !okDay(a && a.date)) return null;
  return { id: a.id || 'c' + now.toString(36) + Math.random().toString(36).slice(2, 5), date: a.date, type: CARDIO_TYPES.some((t) => t.id === a.type) ? a.type : 'other', minutes: Math.min(minutes, 600) };
}
/** Steps for one day: a whole number 0..100000, or null. */
export const cleanSteps = (v) => { const n = num(v); return Number.isFinite(n) && n >= 0 && n <= 100000 && String(v).trim() !== '' ? n : null; };
/** Weekly targets: only sensible positive numbers are kept. */
export function cleanTarget(t) {
  const out = {}, m = num(t && t.minutes), st = num(t && t.steps);
  if (m >= 1 && m <= 3000) out.minutes = m;
  if (st >= 1 && st <= 700000) out.steps = st;
  return out;
}
export const targetOf = (s) => cleanTarget(s && s.profile && s.profile.prep && s.profile.prep.cardioTarget);
/** Monday-to-Sunday week containing `today`: { from, to }. */
export function weekRange(today) { const a = startOfWeek(parseYmd(today)), b = new Date(a); b.setDate(b.getDate() + 6); return { from: ymd(a), to: ymd(b) }; }
/** Cardio minutes by type, total minutes and steps for the week containing `today`. */
export function weekTotals(s, today) {
  const { from, to } = weekRange(today), byType = {};
  let minutes = 0, steps = 0;
  for (const c of Array.isArray(s.cardio) ? s.cardio : []) if (c && okDay(c.date) && c.date >= from && c.date <= to && c.minutes > 0) { minutes += c.minutes; byType[c.type] = (byType[c.type] || 0) + c.minutes; }
  const sm = s.steps && typeof s.steps === 'object' ? s.steps : {};
  for (const d of Object.keys(sm)) if (okDay(d) && d >= from && d <= to && sm[d] >= 0) steps += Math.round(sm[d]);
  return { minutes, steps, byType, from, to };
}
/** Progress toward each target as whole percent (capped at 100), or null when no target is set. */
export function progress(s, today) {
  const t = targetOf(s), w = weekTotals(s, today);
  return { minutes: t.minutes ? Math.min(100, Math.round(w.minutes / t.minutes * 100)) : null, steps: t.steps ? Math.min(100, Math.round(w.steps / t.steps * 100)) : null, target: t, week: w };
}
