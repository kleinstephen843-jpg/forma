// H1b: the pure Apple Health numbers: duplicates, units, recap line, badges. No browser.
import { importedActivities, workoutLine, stepGoal, healthDay } from '../js/healthcalc.js';
import { weeklyRecap, ymd, addDays, startOfWeek } from '../js/calc.js';
import { earnedMilestones, milestonesFor, MILESTONES } from '../js/milestones.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const now = new Date(); const lastMon = addDays(startOfWeek(now), -7); const mon0 = new Date(lastMon); mon0.setHours(9, 0, 0, 0);
const base = () => ({ profile: { units: 'imperial' }, targets: { auto: false, calories: 2000, protein: 100, carbs: 200, fat: 60 }, diary: {}, water: {}, history: [], activities: [], streak: {}, health: { on: true, days: {}, workouts: [] } });
// workout lines, miles and km
const w = { id: 'h1', date: ymd(mon0), kind: 'run', minutes: 32, meters: 5000, kcal: 290, startedAt: mon0.getTime() };
ok(workoutLine(w, 'imperial') === 'Run · 3.1 miles · 32 min · 290 cal', 'imperial line: ' + workoutLine(w, 'imperial'));
ok(workoutLine(w, 'metric') === 'Run · 5.0 km · 32 min · 290 cal', 'metric line');
ok(workoutLine({ kind: 'other', minutes: 20 }, 'metric') === 'Workout · 20 min', 'other has no distance or calories');
// duplicates: same day, same kind, within 30 minutes: keep one (hers)
let s = base(); s.health.workouts = [w];
ok(importedActivities(s).length === 1, 'imported kept when nothing logged by hand');
s.activities = [{ id: 'a', date: w.date, type: 'run', minutes: 30, startedAt: w.startedAt + 20 * 60000 }];
ok(importedActivities(s).length === 0, 'duplicate dropped (20 min apart)');
s.activities[0].startedAt = w.startedAt + 45 * 60000; ok(importedActivities(s).length === 1, 'not a duplicate at 45 min');
s.activities[0] = { ...s.activities[0], startedAt: w.startedAt, type: 'walk' }; ok(importedActivities(s).length === 1, 'not a duplicate for a different kind');
s.activities[0] = { ...s.activities[0], startedAt: w.startedAt, type: 'run', date: ymd(addDays(mon0, 1)) }; ok(importedActivities(s).length === 1, 'not a duplicate on a different day');
// goal clamp
ok(stepGoal({}) === 5000 && stepGoal({ health: { goal: 9999999 } }) === 5000 && stepGoal({ health: { goal: 8000 } }) === 8000, 'goal default and clamp');
ok(healthDay({}, '2026-01-01').steps === 0, 'no health data = zeros');
// recap line numbers
s = base(); s.history = [{ date: ymd(mon0), startedAt: mon0.getTime(), durationSec: 1200, exercises: [] }];
for (let i = 0; i < 7; i++) s.health.days[ymd(addDays(lastMon, i))] = { steps: 4500, kcal: 200 };
s.health.workouts = [w, { ...w, id: 'h2', startedAt: w.startedAt + 864e5 * 2, date: ymd(addDays(mon0, 2)) }];
const r = weeklyRecap(s, now); ok(r && r.steps === 31500 && r.runs === 2, 'recap: 31,500 steps and 2 runs: ' + JSON.stringify([r?.steps, r?.runs]));
const web = base(); delete web.health; web.history = s.history; const rw = weeklyRecap(web, now); ok(rw && rw.steps === 0 && rw.runs === 0, 'web recap has no steps');
// badges
ok(milestonesFor(web).length === MILESTONES.length, 'web: badge list unchanged');
ok(milestonesFor(s).length === MILESTONES.length + 3, 'connected: three more badges');
let e = earnedMilestones(s, now); ok(!e.has('steps-5000') && !e.has('steps-goal-week'), 'no step badges under 5,000 (goal 5,000, 4,500 a day)');
s.health.days[ymd(addDays(lastMon, 2))].steps = 5200; e = earnedMilestones(s, now); ok(e.has('steps-5000') && !e.has('steps-10000'), 'first 5,000 day');
s.health.days[ymd(addDays(lastMon, 3))].steps = 10400; e = earnedMilestones(s, now); ok(e.has('steps-10000'), 'first 10,000 day');
s.health.goal = 3000; e = earnedMilestones(s, now); ok(e.has('steps-goal-week'), 'a week at goal (3,000, seven days in a row)');
delete s.health.days[ymd(addDays(lastMon, 3))]; e = earnedMilestones(s, now); ok(!e.has('steps-goal-week'), 'a missing day breaks the week');
s.health.on = false; e = earnedMilestones(s, now); ok(!e.has('steps-5000'), 'disconnected: no step badges');
console.log(bad ? bad + ' FAILED' : 'healthcalc: all ok'); process.exit(bad ? 1 : 0);
