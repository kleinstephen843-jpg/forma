// E6.1: "Your results", the top of Progress. Pure: everything comes from what the person logged, nothing invented.
// resultsFor(state, today, units) -> { track, cards: [{ id, title, lines: [string], big?: string }], hint }
// A card is left out until there is enough data; if none is ready, `hint` says kindly that it fills in after a few workouts.
import { trackOf } from './track.js';
import { ymd, parseYmd, addDays, startOfWeek, histDay, weightOut, wUnit, lenOut, lUnit, dayTotals, activeWeeksStreak, bestWeek, strengthHighlights, personalRecords, round1, fourWeekPair, POSES } from './calc.js';
import { answers, trendLine, FACES } from './capable.js';
import { view as streakView } from './streak.js';
import { levelName } from './names.js';
import { pointsOn, pointsFor, levelFor } from './points.js';
import { badgeCount } from './challenge.js';
import { e1rmHistory } from './lifts.js';
import { avgEndingOn } from './weightavg.js';
import { prepOf, prepOn, daysToShow, phaseLabel, dayTypeOf, cleanDayTargets, dayTypeLabel, DAY_TYPES } from './prep.js';
import { weekTotals } from './cardio.js';
import { shownKeys, series, MEASURES } from './measures.js';

export const HINT = 'Keep going. This fills in after a few workouts.';
export const MAIN_LIFTS = [['barbell-back-squat', 'Back squat'], ['bench-press', 'Bench press'], ['deadlift', 'Deadlift'], ['overhead-press', 'Overhead press'], ['barbell-row', 'Barbell row']];
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const arr = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const sortedHist = (s) => arr(s.history).slice().sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0));

/** Moves she has repeated and can now do better: a heavier top weight, or more reps. [{ exId, name, from, to, kind }] with weights in kg. */
export function canNow(history, limit = 3) {
  const out = [], seen = {};
  const rows = {};
  for (const h of (history || []).slice().sort((a, b) => (a.startedAt || 0) - (b.startedAt || 0))) {
    for (const ex of arr(h.exercises)) {
      let topW = 0, topR = 0;
      for (const st of arr(ex.sets)) if (st.done) { if (+st.weight > topW) topW = +st.weight; if (+st.reps > topR) topR = +st.reps; }
      if (!topW && !topR) continue;
      const r = rows[ex.exId] || (rows[ex.exId] = { exId: ex.exId, name: ex.name, n: 0, w0: topW, r0: topR, w1: topW, r1: topR });
      r.n++; r.w1 = topW; r.r1 = topR;
    }
  }
  for (const r of Object.values(rows)) {
    if (r.n < 2 || seen[r.exId]) continue;
    if (r.w1 > r.w0 && r.w0 > 0) out.push({ exId: r.exId, name: r.name, kind: 'weight', from: r.w0, to: r.w1, gain: (r.w1 - r.w0) / r.w0 });
    else if (!(r.w0 > 0) && r.r1 > r.r0) out.push({ exId: r.exId, name: r.name, kind: 'reps', from: r.r0, to: r.r1, gain: (r.r1 - r.r0) / Math.max(1, r.r0) });
  }
  return out.sort((a, b) => b.gain - a.gain).slice(0, limit);
}

/** Total kilograms lifted (weight x reps, finished sets) in each of the last `n` Monday-to-Sunday weeks, oldest first. */
export function weeklyVolume(history, today, n = 4) {
  const mon = startOfWeek(parseYmd(today)), rows = [];
  for (let i = n - 1; i >= 0; i--) {
    const a = ymd(addDays(mon, -7 * i)), b = ymd(addDays(mon, -7 * i + 7));
    let kg = 0;
    for (const h of arr(history)) { const d = histDay(h); if (d >= a && d < b) for (const ex of arr(h.exercises)) for (const st of arr(ex.sets)) if (st.done && +st.weight > 0 && +st.reps > 0) kg += +st.weight * Math.round(+st.reps); }
    rows.push({ weekStart: a, kg: Math.round(kg) });
  }
  return rows;
}

/** Prep: percent of the last `days` logged days that landed near that day's targets (calories within 10%, protein at least 90%), by day type. */
export function macroAdherence(state, today, days = 14) {
  const p = prepOf(state.profile), byType = {};
  let hit = 0, all = 0;
  for (let i = 0; i < days; i++) {
    const d = ymd(addDays(parseYmd(today), -i)), day = state.diary && state.diary[d];
    if (!day) continue;
    const t = dayTotals(day); if (!t.calories) continue;
    const type = dayTypeOf(p, d), tg = (type && cleanDayTargets(p.days && p.days[type])) || null;
    if (!tg) continue;
    const ok = Math.abs(t.calories - tg.calories) <= tg.calories * 0.1 && (!tg.protein || t.protein >= tg.protein * 0.9);
    const b = byType[type] || (byType[type] = { logged: 0, hit: 0 }); b.logged++; all++; if (ok) { b.hit++; hit++; }
  }
  return { logged: all, pct: all ? Math.round(hit / all * 100) : null, byType: DAY_TYPES.filter((t) => byType[t.id]).map((t) => ({ id: t.id, label: t.label, logged: byType[t.id].logged, pct: Math.round(byType[t.id].hit / byType[t.id].logged * 100) })) };
}

export function resultsFor(state, today, units) {
  const s = state || {}, track = trackOf(s.profile), u = units || (s.profile && s.profile.units) || 'imperial', unit = wUnit(u);
  const done = arr(s.history).length, cards = [], W = (kg) => round1(weightOut(kg, u));
  const push = (id, title, lines, big) => { if (lines.length) cards.push({ id, title, lines, ...(big ? { big } : {}) }); };

  if (track === 'gentle') {
    if (done >= 1) { const wk = activeWeeksStreak(s, parseYmd(today)); push('done', 'Workouts done', [wk >= 2 ? `${plural(wk, 'week')} in a row.` : 'Every one counts.'], String(done)); }
    const a = answers(s);
    if (a.length >= 2) push('capable', 'How capable you feel', [`Latest: ${FACES[a[a.length - 1].v - 1]}.`, trendLine(s)].filter(Boolean));
    const cn = canNow(s.history);
    push('can-now', 'You can now', cn.map((c) => c.kind === 'weight' ? `${c.name}: ${W(c.to)} ${unit}, up from ${W(c.from)} ${unit}.` : `${c.name}: ${plural(c.to, 'rep')}, up from ${c.from}.`));
    const ms = arr(s.measurements), keys = shownKeys(ms, track).filter((k) => series(ms, k).length >= 2);
    push('measures', 'Your measurements', keys.slice(0, 3).map((k) => { const sr = series(ms, k); return `${MEASURES[k] || k}: ${lenOut(sr[sr.length - 1].cm, u)} ${lUnit(u)} now, ${lenOut(sr[0].cm, u)} ${lUnit(u)} when you began.`; }));
  } else if (track === 'lockin') {
    const sv = streakView(s.streak, today);
    if (sv.best >= 1) push('streak', 'Streak', [`Current: ${plural(sv.current, 'day')}.`, `Best: ${plural(sv.best, 'day')}.`], String(sv.current));
    if (pointsOn(s) && done >= 1) { const p = pointsFor(s), lv0 = levelFor(p.total), tk = trackOf(s.profile), lv = { ...lv0, name: levelName(lv0.name, tk), next: lv0.next && levelName(lv0.next, tk) }; push('level', 'Level', [`${lv.name}, ${p.total} points.`, lv.next ? `${lv.toNext} to ${lv.next}.` : 'Top level.'], lv.name); }
    const bc = badgeCount(s); if (bc > 0) push('challenges', 'Challenges won', [`${plural(bc, 'challenge')} won.`], String(bc));
    const bw = bestWeek(s, parseYmd(today)); if (bw) push('best-week', 'Best week', [`${plural(bw.workouts, 'workout')} in one week.`], String(bw.workouts));
  } else if (track === 'lift') {
    const lifts = MAIN_LIFTS.map(([id, name]) => ({ id, name, rows: e1rmHistory(s.history, id) })).filter((l) => l.rows.length >= 1);
    push('lifts', 'Main lifts', lifts.map((l) => { const best = l.rows.find((r) => r.best) || l.rows[l.rows.length - 1]; return `${l.name}: best ${W(best.weight)} ${unit} x ${best.reps}, estimated 1-rep max ${W(best.kg)} ${unit}.`; }));
    const vol = weeklyVolume(s.history, today, 4);
    if (vol.filter((v) => v.kg > 0).length >= 2) push('volume', 'Volume per week', vol.map((v) => `Week of ${v.weekStart}: ${W(v.kg).toLocaleString('en-US')} ${unit} lifted.`));
    const prs = Object.values(personalRecords(s.history || [])).filter((p) => p.weight > 0).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    push('prs', 'Personal bests', prs.map((p) => `${p.name}: ${W(p.weight)} ${unit}.`));
    if (POSES.some((p) => fourWeekPair(s.photos, p))) push('photos', 'Then and now', ['You have photos to compare. They are in "Look how far you have come" below.']);
  } else if (track === 'prep') {
    const ws = arr(s.weights), avg = avgEndingOn(ws, today, 7), prev = avgEndingOn(ws, ymd(addDays(parseYmd(today), -7)), 7);
    if (avg != null && prev != null) { const dd = round1(weightOut(avg, u) - weightOut(prev, u)); push('weight', '7-day average weight', [`${round1(weightOut(avg, u))} ${unit} now, ${dd === 0 ? 'the same as' : `${Math.abs(dd)} ${unit} ${dd < 0 ? 'down from' : 'up from'}`} a week ago.`]); }
    const ad = macroAdherence(s, today); if (ad.logged >= 3) push('adherence', 'Macros hit', [`${ad.pct}% of logged days near target.`, ...ad.byType.map((t) => `${t.label}: ${t.pct}% of ${plural(t.logged, 'day')}.`)], ad.pct + '%');
    const p = prepOf(s.profile), ph = phaseLabel(p.phase), dts = daysToShow(p, today), pl = [];
    if (ph) pl.push(`Phase: ${ph}.`); if (dts != null && dts >= 0) pl.push(dts === 0 ? 'Show day is today.' : `${plural(dts, 'day')} to show.`);
    push('phase', 'Phase progress', pl);
    const wt = weekTotals(s, today); if (wt.minutes > 0 || wt.steps > 0) push('cardio', 'Cardio and steps this week', [`${wt.minutes} minutes of cardio.`, `${wt.steps.toLocaleString('en-US')} steps.`]);
  }
  return { track, cards, hint: cards.length ? '' : HINT };
}
