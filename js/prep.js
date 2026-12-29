// E4.1 Prep: show date, division and phase. Stored in profile.prep = { showDate?: 'YYYY-MM-DD', division?: string, phase?: id, history: [{ phase, from }] }.
// Pure helpers, no DOM. Prep is for adults only; the phase log keeps every change with its date.
import { trackOf } from './track.js';
import { ymd, parseYmd } from './calc.js';

export const PHASES = [
  { id: 'off', label: 'Off-season' },
  { id: 'prep', label: 'Prep' },
  { id: 'peak', label: 'Peak week' },
  { id: 'show', label: 'Show day' },
  { id: 'reverse', label: 'Reverse' },
];
export const phaseLabel = (id) => (PHASES.find((p) => p.id === id) || {}).label || '';
export const prepOn = (s) => trackOf(s && s.profile) === 'prep';
export const prepOf = (p) => { const x = p && p.prep; return x && typeof x === 'object' ? x : {}; };
export const validDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(parseYmd(d).getTime()) && ymd(parseYmd(d)) === d;
export const cleanDivision = (t) => String(t == null ? '' : t).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 60);

/** Calendar days from `today` to the show (negative once it has passed), or null with no valid date. */
export function daysToShow(prep, today) {
  if (!prep || !validDay(prep.showDate) || !validDay(today)) return null;
  const a = parseYmd(today), b = parseYmd(prep.showDate);
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
}
/** "12 weeks 3 days to show", "Show day is today", or '' when there is no date or it has passed. */
export function countdown(prep, today) {
  const n = daysToShow(prep, today);
  if (n === null || n < 0) return '';
  if (n === 0) return 'Show day is today';
  const w = Math.floor(n / 7), d = n % 7;
  const parts = [];
  if (w) parts.push(`${w} week${w === 1 ? '' : 's'}`);
  if (d) parts.push(`${d} day${d === 1 ? '' : 's'}`);
  return parts.join(' ') + ' to show';
}
/** Returns a new prep object with the phase changed and logged with its start date. Same phase again changes nothing. */
export function withPhase(prep, phase, today) {
  const cur = prepOf({ prep });
  if (!PHASES.some((p) => p.id === phase) || cur.phase === phase) return cur;
  const history = Array.isArray(cur.history) ? cur.history.slice() : [];
  history.push({ phase, from: today });
  return { ...cur, phase, history };
}
/** Phase history, newest first, each with the day it ended (the next one's start) or null if current. */
export function phaseLog(prep) {
  const h = (prepOf({ prep }).history || []).filter((x) => x && PHASES.some((p) => p.id === x.phase) && validDay(x.from));
  return h.map((x, i) => ({ phase: x.phase, label: phaseLabel(x.phase), from: x.from, to: h[i + 1] ? h[i + 1].from : null })).reverse();
}

// ---------- E4.2 Macros by day type ----------
// profile.prep.days = { high|low|refeed: { calories, protein, carbs, fat } }, profile.prep.pattern = 7 entries Sun..Sat ('high'|'low'|'refeed'|''),
// profile.prep.override = { date, type } for a one-tap switch of one day. Nothing here blocks an adult: low targets only get a plain warning.
export const DAY_TYPES = [
  { id: 'high', label: 'High day' },
  { id: 'low', label: 'Low day' },
  { id: 'refeed', label: 'Refeed day' },
];
export const dayTypeLabel = (id) => (DAY_TYPES.find((d) => d.id === id) || {}).label || '';
export const MACRO_KEYS = ['calories', 'protein', 'carbs', 'fat'];
const num = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n > 0 && n <= 20000 ? n : 0; };
/** Clean one day type's targets: whole positive numbers only; a missing calories makes the whole type unset. */
export function cleanDayTargets(t) {
  const o = {}; MACRO_KEYS.forEach((k) => { const n = num(t && t[k]); if (n) o[k] = n; });
  return o.calories ? o : null;
}
/** The day type for a date: today's one-tap switch first, then the weekly pattern, else '' (use the usual targets). */
export function dayTypeOf(prep, date) {
  const p = prepOf({ prep });
  if (p.override && p.override.date === date && DAY_TYPES.some((d) => d.id === p.override.type)) return p.override.type;
  if (!validDay(date)) return '';
  const t = Array.isArray(p.pattern) ? p.pattern[parseYmd(date).getDay()] : '';
  return DAY_TYPES.some((d) => d.id === t) ? t : '';
}
/** Targets to show for a date: the day type's numbers laid over the usual ones (only for Prep, only when that type is filled in). */
export function targetsForDay(state, date, base) {
  if (!prepOn(state)) return base;
  const p = prepOf(state.profile), type = dayTypeOf(p, date), d = type && cleanDayTargets(p.days && p.days[type]);
  return d ? { ...base, ...d, dayType: type } : base;
}
/** Next type in High, Low, Refeed order, for the one-tap switch. */
export const nextDayType = (cur) => DAY_TYPES[(DAY_TYPES.findIndex((d) => d.id === cur) + 1) % DAY_TYPES.length].id;
export const SAFE_MIN_KCAL = 1200;
export const SAFE_MIN_FAT = 20;
/** A kind warning (never a block) when a target is very low, or '' when fine. */
export function lowWarning(t) {
  const c = num(t && t.calories), f = num(t && t.fat);
  if ((c && c < SAFE_MIN_KCAL) || (f && f < SAFE_MIN_FAT)) return 'That is lower than is usually safe to eat day after day. Please check it with your coach or a doctor.';
  return '';
}

/** E4.9: plain safety notes shown once when Prep is chosen and in Prep's help. */
export const PREP_SAFETY = [
  'Never cut water or salt on your own. Skipping fluids can be dangerous.',
  'Eating very little for a long time is dangerous. Kindstart never tells you to go lower.',
  'Work with a coach or a doctor, especially in the last weeks before a show.',
];
