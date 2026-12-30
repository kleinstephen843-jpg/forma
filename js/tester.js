// E9.2: tester mode. Switched on only by opening the app with ?tester=1 (saved on this phone, in its own key, never synced
// or sent anywhere). On day 7 and day 14 a short check-in sheet asks four questions. Answers stay on the phone; the person
// can press one button to share them as text through the phone's share sheet. Nothing is sent automatically.
export const TESTER_KEY = 'kindstart:tester';
export const DAYS = [7, 14];
export const LOVED = ['Very disappointed', 'Somewhat disappointed', 'Not disappointed'];
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const dn = (s) => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };

/** Pure: does this query string ask for tester mode? Only exactly tester=1. */
export const wantsTester = (search) => new URLSearchParams(search || '').get('tester') === '1';
/** Pure: the saved tester record, cleaned, or null when tester mode is off. */
export function clean(raw) {
  if (!raw || typeof raw !== 'object' || raw.on !== true || !DAY_RE.test(raw.since || '')) return null;
  const a = {};
  for (const d of DAYS) {
    const r = raw.answers && raw.answers[d];
    if (r && typeof r === 'object') a[d] = { rating: Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 10 ? r.rating : null, loved: String(r.loved || '').slice(0, 600), annoyed: String(r.annoyed || '').slice(0, 600), missed: LOVED.includes(r.missed) ? r.missed : '', at: DAY_RE.test(r.at || '') ? r.at : '' };
  }
  return { on: true, since: raw.since, answers: a, skipped: raw.skipped && typeof raw.skipped === 'object' ? raw.skipped : {} };
}
export function read(storage = globalThis.localStorage) { try { return clean(JSON.parse(storage.getItem(TESTER_KEY))); } catch { return null; } }
function write(rec, storage) { try { storage.setItem(TESTER_KEY, JSON.stringify(rec)); } catch {} return rec; }
/** Switch on from the link. Never switches on without ?tester=1; never resets a record that already exists. */
export function capture(search = globalThis.location && location.search, today, storage = globalThis.localStorage) {
  if (!wantsTester(search)) return read(storage);
  return read(storage) || write({ on: true, since: today, answers: {}, skipped: {} }, storage);
}
/** Which check-in is due today: 7 or 14 (the latest one reached and not yet answered or skipped), else null. */
export function due(rec, today) {
  if (!rec || !DAY_RE.test(today || '')) return null;
  const day = dn(today) - dn(rec.since) + 1;       // the day she switched it on is day 1
  for (const d of [...DAYS].reverse()) if (day >= d) return rec.answers[d] || rec.skipped[d] ? null : d;
  return null;
}
export function answer(rec, d, a, today, storage = globalThis.localStorage) {
  if (!rec || !DAYS.includes(d)) return rec;
  const next = clean({ ...rec, answers: { ...rec.answers, [d]: { ...a, at: today } } });
  return next ? write(next, storage) : rec;
}
export function skip(rec, d, storage = globalThis.localStorage) { return rec ? write({ ...rec, skipped: { ...rec.skipped, [d]: true } }, storage) : rec; }
/** Anonymous usage summary: counts only, no dates, no names, no food or weights. */
export function usage(s, today) {
  const days = new Set();
  for (const [k, v] of Object.entries((s && s.diary) || {})) if (v && Object.values(v).some((x) => Array.isArray(x) && x.length)) days.add(k);
  for (const h of (s && s.history) || []) if (h && DAY_RE.test(h.date || '')) days.add(h.date);
  for (const a of (s && s.activities) || []) if (a && DAY_RE.test(a.date || '')) days.add(a.date);
  const meals = Object.values((s && s.diary) || {}).reduce((n, v) => n + (v ? Object.values(v).reduce((m, x) => m + (Array.isArray(x) ? x.length : 0), 0) : 0), 0);
  return { daysActive: days.size, workouts: ((s && s.history) || []).length, mealsLogged: meals, track: (s && s.profile && s.profile.track) || 'gentle' };
}
/** The text the share sheet gets. Usage lines only when she ticked the box. */
export function shareText(rec, d, withUsage, s, today) {
  const a = (rec && rec.answers[d]) || {};
  const L = [`Kindstart tester check-in, day ${d}`, `Rating (1-10): ${a.rating == null ? 'not answered' : a.rating}`, `What I loved: ${a.loved || '-'}`, `What annoyed me: ${a.annoyed || '-'}`, `If Kindstart disappeared: ${a.missed || 'not answered'}`];
  if (withUsage) { const u = usage(s, today); L.push('', 'Usage (counts only):', `Days active: ${u.daysActive}`, `Workouts: ${u.workouts}`, `Meals logged: ${u.mealsLogged}`, `Track: ${u.track}`); }
  return L.join('\n');
}
