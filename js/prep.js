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
