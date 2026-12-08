// The daily streak: every calendar day she opens Kindstart adds 1; if a whole day is missed it restarts at 1.
// Separate from the kind "days you showed up" card in calc.js. Pure functions plus one small installer.
// Stored (optional) as state.streak = { current, best, lastDay, startedOn }. Days are the phone's LOCAL
// date as 'YYYY-MM-DD'. All day maths uses UTC calendar numbers, so daylight-saving days are always 24h.

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const dayNum = (s) => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
const fromNum = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
export const addDay = (s, n) => fromNum(dayNum(s) + n);
export function localDay(now = new Date()) {
  const d = new Date(now);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
const int = (x) => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

/** Make any stored value safe to read. Never throws. */
export function cleanStreak(s) {
  if (!s || typeof s !== 'object' || !DAY_RE.test(s.lastDay || '')) return null;
  const current = Math.max(1, int(s.current));
  return {
    current, best: Math.max(current, int(s.best)), lastDay: s.lastDay,
    startedOn: DAY_RE.test(s.startedOn || '') ? s.startedOn : addDay(s.lastDay, -(current - 1)),
  };
}

/** Record that she opened Kindstart on `today` (local day). Returns the new streak, and `changed`.
 *  - same day again: nothing happens (counts once per day)
 *  - the next day: +1
 *  - a whole day or more missed: restarts at 1 (best is kept)
 *  - `today` earlier than the last day (phone clock set back, or travelling west): unchanged, no growth */
export function touch(streak, today) {
  if (!DAY_RE.test(today || '')) return { streak: cleanStreak(streak), changed: false };
  const s = cleanStreak(streak);
  if (!s) return { streak: { current: 1, best: 1, lastDay: today, startedOn: today }, changed: true, event: 'start' };
  const gap = dayNum(today) - dayNum(s.lastDay);
  if (gap <= 0) return { streak: s, changed: false };
  if (gap === 1) {
    const current = s.current + 1;
    return { streak: { current, best: Math.max(s.best, current), lastDay: today, startedOn: s.startedOn }, changed: true, event: 'grow' };
  }
  return { streak: { current: 1, best: s.best, lastDay: today, startedOn: today }, changed: true, event: 'restart', previous: s.current };
}

/** What to show today: `current` is 0 only if she has not opened Kindstart yet today AND yesterday was missed.
 *  Before she opens today the number still shows (yesterday counts). `ended` = the streak has already lapsed. */
export function view(streak, today) {
  const s = cleanStreak(streak);
  if (!s) return { current: 0, best: 0, ended: false, dots: dots(null, today) };
  const gap = dayNum(today) - dayNum(s.lastDay);
  const ended = gap > 1;
  return { current: ended ? 0 : s.current, best: s.best, ended, today: gap <= 0, lastDay: s.lastDay, dots: dots(ended ? null : s, today) };
}

/** The last 14 days, oldest first: [{ day, on }]. Days inside the current run are lit. */
export function dots(s, today, n = 14) {
  const out = [];
  const last = s ? dayNum(s.lastDay) : null;
  for (let i = n - 1; i >= 0; i--) {
    const day = addDay(today, -i);
    const k = dayNum(day);
    out.push({ day, on: !!s && k <= last && k > last - s.current });
  }
  return out;
}

/** Two phones (or the phone and the account) each hold a streak: combine them without losing a day.
 *  The one that was opened last wins; if the other one's run touches or overlaps it, the two runs join
 *  into one (phone A opened Monday, phone B opened Tuesday = a two-day streak). `best` is the highest of all.
 *  Pure and symmetric: mergeStreak(a, b) equals mergeStreak(b, a). Never throws. */
export function mergeStreak(a, b) {
  const x = cleanStreak(a), y = cleanStreak(b);
  if (!x || !y) return x || y || null;
  const [L, E] = dayNum(x.lastDay) > dayNum(y.lastDay) || (x.lastDay === y.lastDay && x.current >= y.current) ? [x, y] : [y, x];
  const best = Math.max(x.best, y.best);
  let current = L.current, startedOn = L.startedOn;
  if (dayNum(L.startedOn) <= dayNum(E.lastDay) + 1) {          // the runs touch or overlap: one run
    startedOn = dayNum(E.startedOn) < dayNum(L.startedOn) ? E.startedOn : L.startedOn;
    current = Math.max(L.current, dayNum(L.lastDay) - dayNum(startedOn) + 1);
  }
  return { current, best: Math.max(best, current), lastDay: L.lastDay, startedOn };
}

export const MILESTONES = [3, 7, 14, 30, 60, 100, 365];
export const milestoneFor = (n) => (MILESTONES.includes(n) ? n : null);

let lastEvent = null;
/** What happened at this open ('start' | 'grow' | 'restart'), once, for the little moment on Home. */
export const takeEvent = () => { const e = lastEvent; lastEvent = null; return e; };
export const peekEvent = () => lastEvent;

/** Open the app: count today. Safe to call as often as you like. */
export function recordOpen(store, now = new Date()) {
  const st = store.get();
  if (!st.profile) return null; // only after setup is done
  const r = touch(st.streak, localDay(now));
  if (r.changed) { lastEvent = { event: r.event, current: r.streak.current, best: r.streak.best, previous: r.previous || 0 }; store.update((d) => { d.streak = r.streak; }); }
  return r;
}

/** Count on start, when the app comes back to the front (this covers midnight) and when setup finishes. */
export function installStreak(store, win = window) {
  const go = () => { try { return recordOpen(store); } catch { return null; } };
  go();
  win.document.addEventListener('visibilitychange', () => { if (win.document.visibilityState === 'visible') go(); });
  let had = !!store.get().profile;
  store.subscribe((s) => { const has = !!s.profile; if (has && !had) go(); had = has; });
}
