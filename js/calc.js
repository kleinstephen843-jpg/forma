// Calculations: dates, units, energy targets, totals. All pure functions.

// ---------- dates ----------
export const pad = (n) => String(n).padStart(2, '0');
export const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
/** The local day a workout belongs to: the date stored when she trained (stays right if the phone's time zone later changes), else from its start time. */
export const histDay = (h) => h.date || ymd(new Date(h.startedAt));
/** Whole calendar days from day a to day b (both Date objects), immune to 23- and 25-hour daylight-saving days. */
export const calDays = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
export const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const DOW_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDate = (s) => { const d = parseYmd(s); return `${DOW[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`; };
export const fmtShort = (s) => { const d = parseYmd(s); return `${MONTHS[d.getMonth()]} ${d.getDate()}`; };
export function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}
export function startOfWeek(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; } // Monday
export function fmtDuration(sec) {
  const m = Math.round((Number(sec) || 0) / 60); // old or imported workouts may have no duration
  if (m < 1) return '<1 min';
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}
export function fmtClock(sec) { sec = Math.max(0, Math.round(sec)); return `${Math.floor(sec / 60)}:${pad(sec % 60)}`; }

// ---------- units ----------
export const KG_PER_LB = 0.45359237;
export const CM_PER_IN = 2.54;
export const kgToLb = (kg) => kg / KG_PER_LB;
export const lbToKg = (lb) => lb * KG_PER_LB;
export const round1 = (n) => Math.round(n * 10) / 10;
export function weightOut(kg, units) { return units === 'metric' ? round1(kg) : round1(kgToLb(kg)); }
export function weightIn(v, units) { return units === 'metric' ? Number(v) : lbToKg(Number(v)); }
export const wUnit = (units) => (units === 'metric' ? 'kg' : 'lb');
export function lenOut(cm, units) { return units === 'metric' ? round1(cm) : round1(cm / CM_PER_IN); }
export function lenIn(v, units) { return units === 'metric' ? Number(v) : Number(v) * CM_PER_IN; }
export const lUnit = (units) => (units === 'metric' ? 'cm' : 'in');
export function heightLabel(cm, units) {
  if (units === 'metric') return `${Math.round(cm)} cm`;
  const inches = Math.round(cm / CM_PER_IN);
  return `${Math.floor(inches / 12)}′ ${inches % 12}″`;
}

// ---------- energy & macro targets ----------
export const ACTIVITY = [
  { id: 'sedentary', label: 'Mostly sitting', sub: 'Desk work, little walking', factor: 1.2 },
  { id: 'light', label: 'Lightly active', sub: 'On my feet some of the day', factor: 1.375 },
  { id: 'moderate', label: 'Moderately active', sub: 'On my feet most of the day', factor: 1.55 },
  { id: 'very', label: 'Very active', sub: 'Physical job or lots of activity', factor: 1.725 },
];
export const GOALS = [
  { id: 'health', label: 'Feel healthier', sub: 'Energy, mobility and general fitness', emoji: '🌿' },
  { id: 'maintain', label: 'Maintain my weight', sub: 'Stay where I am, get stronger', emoji: '⚖️' },
  { id: 'lose', label: 'Lose weight', sub: 'Gentle and steady, easy to keep up', emoji: '🍃' },
  { id: 'muscle', label: 'Build muscle & strength', sub: 'Tone up and get stronger', emoji: '💪' },
];

/** E0.4: people aged 13 to 17 get gentler rules. Pure. */
export const isMinor = (p) => { const a = Number(p?.age); return a >= 13 && a < 18; };
/** "Lose weight" is shown with a nudge to talk to a parent or doctor for 13 to 17. */
export const goalLabel = (g, p) => (g.id === 'lose' && isMinor(p) ? g.label + ' (talk to a parent or doctor first)' : g.label);
export const MINOR_FLOOR_NOTE = 'For under 18s, calories can’t go below your maintenance minus 10%.';
/** Lowest daily calories allowed: maintenance minus 10% for 13 to 17, else 0 (the usual floors apply elsewhere). */
export function calorieFloor(p) {
  if (!isMinor(p) || !p.weightKg || !p.heightCm) return 0;
  const act = ACTIVITY.find((a) => a.id === p.activity) || ACTIVITY[1];
  return Math.ceil((bmr(p) * act.factor * 0.9) / 10) * 10;
}

/** Mifflin–St Jeor resting energy, kcal/day. */
export function bmr({ sex, weightKg, heightCm, age }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

/**
 * Suggested daily targets. Deliberately moderate:
 *  - lose: ~15% below maintenance (never below 1200 kcal women / 1500 men)
 *  - muscle: ~8% above maintenance
 *  - protein g/kg: lose 1.6, muscle 1.8, otherwise 1.2
 *  - fat 30% of calories, carbs the rest
 */
export function suggestTargets(p) {
  if (!p) return { calories: 2000, protein: 100, carbs: 225, fat: 67, tdee: 2000, bmr: 1400 };
  const act = ACTIVITY.find((a) => a.id === p.activity) || ACTIVITY[1];
  const rest = bmr(p);
  const tdee = rest * act.factor;
  let cal = tdee;
  const minor = isMinor(p);
  if (p.goal === 'lose') cal = tdee * (minor ? 0.9 : 0.85);
  if (p.goal === 'muscle') cal = tdee * (minor ? 1.07 : 1.08);
  const floor = p.sex === 'male' ? 1500 : 1200;
  cal = Math.max(floor, Math.round(cal / 10) * 10);
  if (minor) cal = Math.max(cal, calorieFloor(p));
  const perKg = p.goal === 'lose' ? 1.6 : p.goal === 'muscle' ? 1.8 : 1.2;
  const protein = Math.round(p.weightKg * perKg);
  const fat = Math.round((cal * 0.3) / 9);
  const carbs = Math.max(50, Math.round((cal - protein * 4 - fat * 9) / 4));
  return { calories: cal, protein, carbs, fat, tdee: Math.round(tdee), bmr: Math.round(rest) };
}

export function currentTargets(state) {
  if (state.targets?.auto !== false) return suggestTargets(latestProfile(state));
  // E0.4: a custom or restored calorie goal can never sit below the under-18 floor
  const fl = calorieFloor(latestProfile(state));
  return fl && (+state.targets.calories || 0) < fl ? { ...state.targets, calories: fl } : state.targets;
}

/** Profile with the most recent logged weight, so targets follow her progress. */
export function latestProfile(state) {
  const p = state.profile;
  if (!p) return null;
  const w = [...(state.weights || [])].sort((a, b) => a.date.localeCompare(b.date)).pop();
  return w ? { ...p, weightKg: w.kg } : p;
}

// ---------- food totals ----------
export const MEALS = [
  { id: 'breakfast', label: 'Breakfast', icon: 'sunrise' },
  { id: 'lunch', label: 'Lunch', icon: 'sun' },
  { id: 'dinner', label: 'Dinner', icon: 'moon' },
  { id: 'snacks', label: 'Snacks', icon: 'apple' },
];
const z = () => ({ calories: 0, protein: 0, carbs: 0, fat: 0 });
export function sumItems(items = []) {
  return items.reduce((t, i) => ({
    calories: t.calories + (+i.calories || 0),
    protein: t.protein + (+i.protein || 0),
    carbs: t.carbs + (+i.carbs || 0),
    fat: t.fat + (+i.fat || 0),
  }), z());
}
export function dayTotals(day) {
  if (!day) return z();
  return sumItems([...(day.breakfast || []), ...(day.lunch || []), ...(day.dinner || []), ...(day.snacks || [])]);
}
export const r0 = (n) => Math.round(n || 0);

// ---------- workouts ----------
export function workoutForDate(state, dateStr) {
  const o = state.schedule.dates?.[dateStr];
  if (o === 'rest') return null;
  const id = o || state.schedule.weekly?.[parseYmd(dateStr).getDay()];
  return state.routines.find((r) => r.id === id) || null;
}
/** First day she has any data (YYYY-MM-DD), or '' when unknown: earliest of the sign-up day, the streak start and any logged day. Days before it are never "planned" or "missed". */
export function joinDay(state) {
  const c = [];
  const ca = state.profile?.createdAt;
  if (typeof ca === 'number' && ca > 0) c.push(ymd(new Date(ca)));
  if (/^\d{4}-\d{2}-\d{2}$/.test(state.streak?.startedOn || '')) c.push(state.streak.startedOn);
  for (const h of state.history || []) { const d = histDay(h); if (d) c.push(d); }
  for (const a of state.activities || []) if (a.date) c.push(a.date);
  for (const d of Object.keys(state.diary || {})) c.push(d);
  for (const d of Object.keys(state.water || {})) c.push(d);
  for (const w of state.weights || []) if (w.date) c.push(w.date);
  return c.sort()[0] || '';
}
export function completedOn(state, dateStr) {
  return state.history.filter((h) => h.date === dateStr);
}
export function workoutStreakWeeks(state, now = new Date()) {
  // consecutive weeks (ending this week or last) with at least one workout
  const weeks = new Set(state.history.map((h) => ymd(startOfWeek(parseYmd(histDay(h))))));
  for (const a of state.activities || []) if (a.date) weeks.add(ymd(startOfWeek(parseYmd(a.date))));
  let wk = startOfWeek(now);
  if (!weeks.has(ymd(wk))) wk = addDays(wk, -7);
  let n = 0;
  while (weeks.has(ymd(wk))) { n++; wk = addDays(wk, -7); }
  return n;
}
/** Best (heaviest) set per exercise → personal records. */
export function personalRecords(history) {
  const best = {};
  for (const h of history) {
    for (const ex of h.exercises || []) {
      for (const s of ex.sets || []) {
        if (!s.done) continue;
        const w = +s.weight || 0, reps = +s.reps || 0;
        const cur = best[ex.exId];
        const better = !cur || w > cur.weight || (w === cur.weight && reps > cur.reps);
        if (better) best[ex.exId] = { exId: ex.exId, name: ex.name, weight: w, reps, date: h.date };
      }
    }
  }
  return best;
}

// ---------- forgiving streaks ("days you showed up") ----------
/** Dates (YYYY-MM-DD) on which she did anything: a workout, a food log or a glass of water. */
export function showedUpDates(state) {
  const set = new Set();
  for (const h of state.history || []) if (h.date) set.add(h.date);
  for (const a of state.activities || []) if (a.date) set.add(a.date);
  for (const [d, day] of Object.entries(state.diary || {})) if (day && dayTotals(day).calories > 0) set.add(d);
  for (const [d, n] of Object.entries(state.water || {})) if (n > 0) set.add(d);
  return set;
}
export const REST_PASSES_PER_WEEK = 2;
/** Days in a row she showed up. Up to 2 missed days per week are free "rest passes";
 *  today never counts against her. Returns {days, passesLeft} (passesLeft is for this week). */
export function showedUpStreak(state, now = new Date()) {
  const set = showedUpDates(state);
  const todayStr = ymd(now);
  const used = {}; // weekStart -> passes used
  let days = 0, d = new Date(now);
  d.setHours(0, 0, 0, 0);
  const first = [...set].sort()[0];
  for (let guard = 0; guard < 800 && first; guard++) {
    const ds = ymd(d);
    if (ds < first) break;
    if (set.has(ds)) days++;
    else if (ds !== todayStr) {
      const wk = ymd(startOfWeek(d));
      used[wk] = (used[wk] || 0) + 1;
      if (used[wk] > REST_PASSES_PER_WEEK) break;
    }
    d = addDays(d, -1);
  }
  // passes left this week = 2 minus missed days so far this week (not counting today)
  let missed = 0;
  for (let w = startOfWeek(now); ymd(w) < todayStr; w = addDays(w, 1)) if (!set.has(ymd(w)) && ymd(w) >= (first || '9')) missed++;
  return { days, passesLeft: Math.max(0, REST_PASSES_PER_WEEK - missed) };
}
/** Consecutive weeks (ending this week or last) with 3+ days showed up, or any workout. */
export function activeWeeksStreak(state, now = new Date()) {
  const set = showedUpDates(state);
  const cnt = {};
  for (const ds of set) { const k = ymd(startOfWeek(parseYmd(ds))); cnt[k] = (cnt[k] || 0) + 1; }
  const wkW = new Set(state.history.map((h) => ymd(startOfWeek(parseYmd(histDay(h))))));
  for (const a of state.activities || []) if (a.date) wkW.add(ymd(startOfWeek(parseYmd(a.date))));
  const ok = (k) => (cnt[k] || 0) >= 3 || wkW.has(k);
  let wk = startOfWeek(now);
  if (!ok(ymd(wk))) wk = addDays(wk, -7);
  let n = 0;
  while (ok(ymd(wk))) { n++; wk = addDays(wk, -7); }
  return n;
}

import { healthDay, importedActivities } from './healthcalc.js';
// ---------- weekly recap (shown on Home early in the week) ----------
/** Recap of the Mon-Sun week before `now`. Returns null when she did nothing that week. */
export function weeklyRecap(state, now = new Date()) {
  const thisWk = startOfWeek(now), lastWk = addDays(thisWk, -7);
  const a = ymd(lastWk), b = ymd(addDays(thisWk, -1));
  const inWeek = (ds) => ds >= a && ds <= b;
  const hist = (state.history || []).filter((h) => inWeek(h.date));
  const days = [0, 1, 2, 3, 4, 5, 6].map((i) => ymd(addDays(lastWk, i)));
  const t = currentTargets(state);
  const proteinDays = days.filter((d) => state.diary?.[d] && dayTotals(state.diary[d]).protein >= (t.protein || 0) * 0.9 && t.protein > 0).length;
  const waterDays = days.filter((d) => (state.water?.[d] || 0) > 0).length;
  const upDays = showedUpDates(state);
  const showed = days.filter((d) => upDays.has(d)).length;
  if (!showed) return null;
  // strength wins: heaviest weight this week beats everything before it
  const before = {}, wk = {};
  for (const h of state.history || []) {
    if (h.date > b) continue;
    const bucket = inWeek(h.date) ? wk : before;
    for (const ex of h.exercises || []) for (const s of ex.sets || []) {
      if (!s.done || !(+s.weight > 0)) continue;
      const cur = bucket[ex.exId];
      if (!cur || +s.weight > cur.weight) bucket[ex.exId] = { weight: +s.weight, name: ex.name };
    }
  }
  const wins = Object.entries(wk).filter(([id, v]) => before[id] && v.weight > before[id].weight)
    .map(([id, v]) => ({ exId: id, name: v.name, gainKg: v.weight - before[id].weight }));
  const acts = (state.activities || []).filter((x) => inWeek(x.date));
  const minutes = Math.round(hist.reduce((n, h) => n + (h.durationSec || 0), 0) / 60);
  let tip;
  if (!hist.length && acts.length) tip = 'You kept moving with other activity. That counts. A short workout this week would be lovely too.';
  else if (!hist.length) tip = 'This week, how about one short workout? Ten easy minutes is plenty.';
  else if (proteinDays < 3 && days.some((d) => state.diary?.[d])) tip = 'A little protein at each meal helps. Eggs, yogurt or beans are easy ideas.';
  else if (hist.length >= 3) tip = 'Lovely rhythm. Keep this week just as friendly.';
  else tip = 'Keep it gentle this week. One more workout than last time is a great goal.';
  const steps = days.reduce((n, d) => n + healthDay(state, d).steps, 0);
  const imp = importedActivities(state).filter((w) => inWeek(w.date));
  const runs = imp.filter((w) => w.kind === 'run').length;
  return { weekStart: a, steps, runs, importedWorkouts: imp.length, workouts: hist.length, minutes, activities: acts.length, activityMinutes: acts.reduce((n, x) => n + x.minutes, 0), proteinDays, waterDays, showed, wins, tip };
}

// ---------- "Look how far you've come" ----------
/** Exercises where her best weight now beats her first logged weight. Biggest gains first. Weights in kg. */
export function strengthHighlights(history, limit = 5) {
  const rows = {};
  const sorted = [...(history || [])].sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0));
  for (const h of sorted) {
    for (const ex of h.exercises || []) {
      let top = 0;
      for (const s of ex.sets || []) if (s.done && +s.weight > top) top = +s.weight;
      if (!(top > 0)) continue;
      const r = rows[ex.exId] || (rows[ex.exId] = { exId: ex.exId, name: ex.name, firstKg: top, firstDate: h.date, bestKg: top, bestDate: h.date });
      if (top > r.bestKg) { r.bestKg = top; r.bestDate = h.date; }
    }
  }
  return Object.values(rows).filter((r) => r.bestKg > r.firstKg)
    .map((r) => ({ ...r, gainKg: r.bestKg - r.firstKg }))
    .sort((a, b) => b.gainKg / b.firstKg - a.gainKg / a.firstKg).slice(0, limit);
}
/** First and latest photo by date (needs two on different entries), else null. */
export function photoPair(photos) {
  const list = [...(photos || [])].map((p, i) => ({ p, i })).sort((a, b) => a.p.date.localeCompare(b.p.date) || a.i - b.i).map((x) => x.p);
  return list.length >= 2 ? { first: list[0], latest: list[list.length - 1] } : null;
}
/** Poses for same-pose progress photos. Old photos have no pose and are never dropped. */
export const POSES = ['front', 'side', 'back'];
export const poseName = (k) => ({ front: 'Front', side: 'Side', back: 'Back' }[k] || '');
/** The newest photo tagged with this pose (ties go to the later entry), else null. Pure. */
export function lastOfPose(photos, pose) {
  if (!POSES.includes(pose)) return null;
  let best = null, bi = -1;
  (photos || []).forEach((p, i) => { if (p && p.pose === pose && (!best || p.date >= best.date)) { best = p; bi = i; } });
  return best;
}
/** Photos of one pose, oldest first (ties keep entry order). Pure. */
export function posePhotos(photos, pose) {
  return (photos || []).map((p, i) => ({ p, i })).filter((x) => x.p && x.p.pose === pose && x.p.date)
    .sort((a, b) => a.p.date.localeCompare(b.p.date) || a.i - b.i).map((x) => x.p);
}
/** "4 weeks ago vs today" for one pose: the newest photo, and the earlier one closest to 28 days before it (at least 21 days earlier), else null. Pure. */
export function fourWeekPair(photos, pose) {
  const list = posePhotos(photos, pose);
  if (list.length < 2) return null;
  const now = list[list.length - 1], target = addDays(parseYmd(now.date), -28).getTime();
  let then = null, bd = Infinity;
  for (const p of list.slice(0, -1)) {
    const t = parseYmd(p.date).getTime();
    if (t > addDays(parseYmd(now.date), -21).getTime()) continue;
    const d = Math.abs(t - target);
    if (d <= bd) { bd = d; then = p; }
  }
  return then ? { then, now } : null;
}
/** "Since you started": shown once her first workout is 30+ days old. Pure. Returns null before that. */
export function sinceStarted(state, now = new Date()) {
  const hist = (state.history || []).filter((h) => h.startedAt);
  if (!hist.length) return null;
  const first = hist.reduce((a, b) => (b.startedAt < a.startedAt ? b : a));
  const days = calDays(new Date(first.startedAt), now);
  if (days < 30) return null;
  const best = strengthHighlights(state.history, 1)[0] || null;
  const d = new Date(first.startedAt);
  const firstDate = first.date || `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { firstDate, days, workouts: state.history.length, best };
}

// ---------- "What stays on your phone" (privacy made visible) ----------
/** Counts of what is stored on this phone. Pure; never leaves the device. */
export function storedCounts(state) {
  const days = Object.values(state.diary || {});
  const foods = days.reduce((n, d) => n + ['breakfast', 'lunch', 'dinner', 'snacks'].reduce((m, k) => m + ((d && d[k]) || []).length, 0), 0);
  return { foods, workouts: (state.history || []).length, photos: (state.photos || []).length, weighIns: (state.weights || []).length };
}

/** Most workouts in any Mon-Sun week, from her logs. null until 3 weeks of use or under 2 workouts in a week. */
export function bestWeek(state, now = new Date()) {
  const hist = (state.history || []).filter((h) => h.startedAt);
  if (!hist.length) return null;
  const first = Math.min(...hist.map((h) => h.startedAt));
  if (calDays(new Date(first), now) < 21) return null;
  const cnt = {};
  for (const h of hist) { const k = ymd(startOfWeek(parseYmd(histDay(h)))); cnt[k] = (cnt[k] || 0) + 1; }
  const [weekStart, workouts] = Object.entries(cnt).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1))[0];
  return workouts >= 2 ? { workouts, weekStart } : null;
}

// Person emoji follow the person: the neutral form unless she chose Female.
export function pe(emoji, sex) {
  if (sex === 'female' || typeof emoji !== 'string') return emoji;
  return emoji.replace(/\u200d\u2640\ufe0f?/g, '');
}
