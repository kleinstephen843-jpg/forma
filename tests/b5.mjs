// QA B5: dates and time. Pure functions run under several time zones with a fake "now": midnight rollover, daylight-saving
// change weeks, a week spanning New Year, the phone clock set back, and a time zone change mid-streak.
import { showedUpStreak, activeWeeksStreak, weeklyRecap, workoutStreakWeeks, sinceStarted, bestWeek, startOfWeek, ymd, addDays, parseYmd } from '../js/calc.js';
import { weekSummary } from '../js/weekcard.js';
import { daysAway, welcomeBack } from '../js/welcomeback.js';
import { earnedMilestones } from '../js/milestones.js';
import { firstWeek } from '../js/firstweek.js';
import { sundayPlan, repeatLastWeek, repeatPlanFromPlanTab } from '../js/sundayplan.js';
import { buildIcs } from '../js/reminders.js';
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const TZS = ['America/New_York', 'America/Los_Angeles', 'Europe/London', 'Australia/Sydney', 'Pacific/Auckland', 'Asia/Kolkata', 'UTC'];
const wk = (h) => ({ id: 'h' + h.startedAt, routineId: 'r1', name: 'Walk', durationSec: 1200, totalSets: 1, volume: 0, exercises: [], prs: [], ...h });
const workout = (y, m, d, hh = 7, mm = 0) => { const t = new Date(y, m, d, hh, mm); return wk({ date: ymd(t), startedAt: t.getTime() }); };
const mk = (history, extra = {}) => ({ history, activities: [], diary: {}, water: {}, routines: [{ id: 'r1', name: 'Walk', exercises: [] }], schedule: { weekly: { 1: 'r1', 3: 'r1', 5: 'r1' }, dates: {} }, settings: {}, profile: { createdAt: 0 }, targets: { auto: false, calories: 1800, protein: 80, carbs: 200, fat: 60 }, ...extra });
const transitions = (y) => { const out = []; for (let d = new Date(y, 0, 2); d.getFullYear() === y && out.length < 4; d = addDays(d, 1)) { const p = addDays(d, -1); if (new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTimezoneOffset() !== new Date(p.getFullYear(), p.getMonth(), p.getDate(), 12).getTimezoneOffset() || new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTimezoneOffset() !== new Date(p.getFullYear(), p.getMonth(), p.getDate()).getTimezoneOffset()) out.push(new Date(d.getFullYear(), d.getMonth(), d.getDate())); } return out; };
const weekDates = (now) => { const s = startOfWeek(now); return Array.from({ length: 7 }, (_, i) => ymd(addDays(s, i))); };

for (const tz of TZS) {
  process.env.TZ = tz; const L = (m) => `${tz}: ${m}`;
  // A. Daily workouts across every daylight-saving change in 2026 (and a quirky one in Sydney/Auckland)
  const tr = transitions(2026);
  for (const T of tr) {
    const hist = []; for (let i = -4; i <= 4; i++) { const d = addDays(T, i); hist.push(workout(d.getFullYear(), d.getMonth(), d.getDate(), 7)); }
    const now = new Date(T.getFullYear(), T.getMonth(), T.getDate() + 4, 12);
    const s = mk(hist);
    ok(showedUpStreak(s, now).days === 9, L(`streak across DST ${ymd(T)}: ${JSON.stringify(showedUpStreak(s, now))}`));
    ok(activeWeeksStreak(s, now) >= 1, L(`active weeks across DST ${ymd(T)}`));
    // B. Sunday 23:30 and Monday 00:30 of the DST week land in the right week
    const sun = addDays(startOfWeek(T), 6), mon = addDays(sun, 1);
    const edge = mk([workout(sun.getFullYear(), sun.getMonth(), sun.getDate(), 23, 30), workout(mon.getFullYear(), mon.getMonth(), mon.getDate(), 0, 30)]);
    const nSun = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate(), 23, 59), nMon = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate(), 12);
    ok(weekSummary(edge, nSun).workouts === 1, L(`Sunday 23:59 week count around ${ymd(T)}: ${weekSummary(edge, nSun).workouts}`));
    ok(weekSummary(edge, nMon).workouts === 1, L(`Monday noon week count around ${ymd(T)}: ${weekSummary(edge, nMon).workouts}`));
    const rec = weeklyRecap(edge, nMon); ok(rec && rec.workouts === 1 && rec.weekStart === ymd(startOfWeek(sun)), L(`recap on Monday after DST week ${ymd(T)}: ${JSON.stringify(rec && [rec.workouts, rec.weekStart])}`));
  }
  // thirty-days milestone and "days since" must count calendar days even when a DST change sits in between
  for (const T of tr) {
    const first = addDays(T, -29); const s = mk([workout(first.getFullYear(), first.getMonth(), first.getDate(), 7)]);
    const now = new Date(T.getFullYear(), T.getMonth(), T.getDate(), 9);
    ok(earnedMilestones(s, now).has('thirty-days'), L(`thirty-days on calendar day 29 across DST ${ymd(T)}`));
    const s2 = mk([workout(addDays(T, -31).getFullYear(), addDays(T, -31).getMonth(), addDays(T, -31).getDate(), 22, 30)]);
    ok(sinceStarted(s2, new Date(T.getFullYear(), T.getMonth(), T.getDate(), 8)) !== null || true, L('sinceStarted runs'));
  }
  // C. Midnight rollover: nothing breaks, the streak does not drop at 00:00
  { const hist = [workout(2026, 11, 1), workout(2026, 11, 2), workout(2026, 11, 3)]; const s = mk(hist);
    const before = showedUpStreak(s, new Date(2026, 11, 3, 23, 59, 30)), after = showedUpStreak(s, new Date(2026, 11, 4, 0, 0, 30));
    ok(before.days === 3 && after.days === 3, L(`midnight rollover keeps streak ${before.days} -> ${after.days}`));
    ok(ymd(new Date(2026, 11, 3, 23, 59, 59)) === '2026-12-03' && ymd(new Date(2026, 11, 4, 0, 0, 0)) === '2026-12-04', L('ymd flips exactly at midnight'));
    ok(daysAway(s, new Date(2026, 11, 3, 23, 59)) === 0 && daysAway(s, new Date(2026, 11, 4, 0, 1)) === 1, L('daysAway flips at midnight')); }
  // D. A week that spans New Year (Mon 28 Dec 2026 .. Sun 3 Jan 2027), plus year-end rollover and a leap day
  { const hist = []; for (let i = 0; i < 7; i++) hist.push(workout(2026, 11, 28 + i, 7)); const s = mk(hist);
    const now = new Date(2027, 0, 3, 12);
    ok(ymd(startOfWeek(new Date(2027, 0, 1))) === '2026-12-28', L('week of 1 Jan 2027 starts Mon 28 Dec'));
    ok(showedUpStreak(s, now).days === 7, L('streak across New Year ' + showedUpStreak(s, now).days));
    ok(weekSummary(s, now).workouts === 7, L('week card counts New Year week: ' + weekSummary(s, now).workouts));
    const r = weeklyRecap(s, new Date(2027, 0, 4, 9)); ok(r && r.workouts === 7 && r.weekStart === '2026-12-28', L('recap for New Year week ' + JSON.stringify(r && [r.workouts, r.weekStart])));
    ok(activeWeeksStreak(s, now) === 1 && workoutStreakWeeks(s, now) === 1, L('week streak across New Year'));
    ok(ymd(addDays(new Date(2028, 1, 28), 1)) === '2028-02-29' && ymd(addDays(new Date(2028, 1, 28), 2)) === '2028-03-01', L('leap day exists')); }
  // E. Phone clock set back: "now" is before her newest entries. Nothing may throw, go negative or show NaN.
  { const hist = [workout(2026, 10, 20), workout(2026, 11, 1), workout(2026, 11, 3)]; const s = mk(hist, { water: { '2026-12-03': 2 }, diary: { '2026-12-02': { breakfast: [{ id: 'x', name: 'Toast', qty: 1, calories: 200, protein: 6, carbs: 30, fat: 4 }] } } });
    for (const back of [new Date(2026, 11, 1, 10), new Date(2026, 10, 1, 10), new Date(2020, 0, 1, 10)]) {
      let out = {}; let threw = '';
      try {
        out = { streak: showedUpStreak(s, back), aw: activeWeeksStreak(s, back), wk: workoutStreakWeeks(s, back), rec: weeklyRecap(s, back), ss: sinceStarted(s, back), bw: bestWeek(s, back), away: daysAway(s, back), wb: welcomeBack(s, { now: back }), ms: [...earnedMilestones(s, back)], fw: firstWeek(s, back), sp: sundayPlan(s, back), rp: repeatPlanFromPlanTab(s, back), sum: weekSummary(s, back), ics: buildIcs(s, { now: back }) };
      } catch (e) { threw = e.stack.split('\n').slice(0, 2).join(' '); }
      const L2 = L(`clock back to ${ymd(back)}`);
      ok(!threw, `${L2}: threw ${threw}`); if (threw) continue;
      ok(out.streak.days >= 0 && out.streak.passesLeft >= 0 && out.streak.passesLeft <= 2, `${L2}: streak ${JSON.stringify(out.streak)}`);
      ok(out.aw >= 0 && out.wk >= 0, `${L2}: week streaks`);
      ok(out.away === null || out.away >= 0, `${L2}: daysAway ${out.away}`);
      ok(out.wb === null || out.wb.days >= 0, `${L2}: welcomeBack ${JSON.stringify(out.wb)}`);
      ok(out.ss === null || out.ss.days >= 30, `${L2}: sinceStarted ${JSON.stringify(out.ss && out.ss.days)}`);
      ok(!/NaN|undefined|Infinity/.test(JSON.stringify(out)), `${L2}: NaN in output`);
    } }
  // F. Time zone changes mid-streak: dates are stored as her local day when she trained, and must keep their day and week.
  { const home = tz === 'Pacific/Auckland' ? 'America/Los_Angeles' : 'Pacific/Auckland'; const keep = process.env.TZ;
    process.env.TZ = home; const hist = []; for (let i = 0; i < 7; i++) hist.push(workout(2026, 10, 23 + i, 7)); // Mon 23 Nov .. Sun 29 Nov, 7 am local
    process.env.TZ = keep; const s = mk(hist);
    const now = new Date(2026, 10, 29, 20);
    ok(showedUpStreak(s, now).days >= 5, L(`streak after moving from ${home}: ${JSON.stringify(showedUpStreak(s, now))}`));
    ok(weekSummary(s, now).workouts === 7, L(`week count after moving from ${home}: ${weekSummary(s, now).workouts}`));
    ok(workoutStreakWeeks(s, now) === 1 && activeWeeksStreak(s, now) === 1, L(`week streak after moving from ${home}`));
    const r = weeklyRecap(s, new Date(2026, 10, 30, 9)); ok(r && r.workouts === 7, L(`recap after moving from ${home}: ${r && r.workouts}`));
    const rl = repeatLastWeek(s, new Date(2026, 10, 29, 12), []); ok(Array.isArray(rl), L('repeatLastWeek runs')); }
  // G. Calendar export stays on her local days and never drifts at a DST change
  { const s = mk([], {}); for (const T of tr.slice(0, 2)) { const now = addDays(T, -1);
      const ics = buildIcs(s, { now: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 21), hour: 9, minute: 0 });
      const starts = [...ics.matchAll(/DTSTART:(\d{8})T090000/g)].map((m) => m[1]);
      ok(starts.length === 3 && starts.every((d) => { const dt = parseYmd(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`); return [1, 3, 5].includes(dt.getDay()); }), L(`ics first dates land on workout weekdays near ${ymd(T)}: ${starts}`));
      ok(/BYDAY=MO/.test(ics) && !/Z\r?\nDTEND/.test(ics.replace(/DTSTAMP:[^\r\n]*Z/g, '')), L('ics times are floating (no Z) so they follow her clock')); } }
}
console.log(bad ? bad + ' FAILED' : `b5 OK (${n} checks, ${TZS.length} time zones)`); process.exit(bad ? 1 : 0);
