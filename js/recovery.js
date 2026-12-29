// E3.6 sleep and recovery check-in (Lift and Lock In). Optional, once a day: hours slept and soreness 1-5.
// Stored as s.recovery['YYYY-MM-DD'] = { sleep?: hours, sore?: 1-5 }. Pure helpers, no DOM.
import { trackOf } from './track.js';
import { isMinor, ymd, addDays, parseYmd } from './calc.js';

export const POOR_SLEEP = 6;   // under this many hours counts as a poor night
export const recoveryOn = (s) => { const t = trackOf(s && s.profile); return t === 'lift' || t === 'lockin'; };
export const entryFor = (s, day) => { const e = s && s.recovery && s.recovery[day]; return e && typeof e === 'object' ? e : null; };
export const cleanSleep = (h) => { const n = Number(h); return n > 0 && n <= 16 ? Math.round(n * 2) / 2 : null; };
export const cleanSore = (n) => { n = Math.round(Number(n)); return n >= 1 && n <= 5 ? n : null; };

/** Two poor nights in a row (today and yesterday, or the two newest logged days up to today). */
export function twoPoorNights(s, today) {
  const y = ymd(addDays(parseYmd(today), -1));
  const a = entryFor(s, today), b = entryFor(s, y);
  return !!(a && b && a.sleep > 0 && b.sleep > 0 && a.sleep < POOR_SLEEP && b.sleep < POOR_SLEEP);
}
/** Offer a lighter day: two poor nights, or soreness 4-5 today. Never forced. */
export function needsLighter(s, today) {
  const e = entryFor(s, today);
  return recoveryOn(s) && (twoPoorNights(s, today) || !!(e && e.sore >= 4));
}
/** The gentle "sleep helps you grow" note for growing teens. */
export const teenNote = (p) => isMinor(p) ? 'Sleep helps you grow and get stronger.' : '';
/** Logged days, oldest first, last `n` calendar days up to today. */
export function trend(s, today, n = 14) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) { const d = ymd(addDays(parseYmd(today), -i)); const e = entryFor(s, d); if (e && (e.sleep > 0 || e.sore > 0)) out.push({ date: d, sleep: e.sleep || null, sore: e.sore || null }); }
  return out;
}
