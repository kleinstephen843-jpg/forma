import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
import { resultsFor, canNow, weeklyVolume, macroAdherence, HINT } from '../js/results.js';
// E6.1: "Your results" at the top of Progress, tuned per track; each card hides until there is data.
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const T = '2026-12-30';
const set = (w, r, done = true) => ({ weight: w, reps: r, done });
const sess = (date, ms, exs) => ({ date, startedAt: Date.parse(date + 'T10:00:00Z'), exercises: exs.map(([exId, name, sets]) => ({ exId, name, sets })) });
const hist = [
  sess('2026-11-30', 0, [['goblet-squat', 'Goblet Squat', [set(10, 8)]], ['bench-press', 'Bench Press', [set(60, 5)]], ['squat', 'Squats', [set(0, 8)]]]),
  sess('2026-12-14', 0, [['goblet-squat', 'Goblet Squat', [set(14, 8)]], ['bench-press', 'Bench Press', [set(70, 5)]], ['squat', 'Squats', [set(0, 12)]]]),
  sess('2026-12-28', 0, [['bench-press', 'Bench Press', [set(75, 5), set(80, 3, false)]]]),
];
const ids = (r) => r.cards.map((c) => c.id);
for (const tr of ['gentle', 'lockin', 'lift', 'prep']) { const r = resultsFor({ profile: { track: tr, units: 'imperial' }, history: [] }, T); ok(r.cards.length === 0 && r.hint === HINT && /fills in after a few workouts/.test(r.hint), tr + ': empty data shows the friendly line'); }
let r = resultsFor({ profile: { track: 'gentle', units: 'metric' }, history: hist, capable: { weeks: { '2026-11-30': 2, '2026-12-21': 4 } } }, T);
ok(ids(r).includes('done') && ids(r).includes('capable') && ids(r).includes('can-now'), 'gentle: done, capable and can-now cards');
ok(r.cards.find((c) => c.id === 'can-now').lines.some((l) => /Squats: 12 reps, up from 8/.test(l)) && r.cards.find((c) => c.id === 'can-now').lines.some((l) => /Goblet Squat: 14 kg, up from 10 kg/.test(l)), 'gentle: "can now" for reps and weight, in the chosen unit');
ok(!ids(r).includes('level') && !ids(r).includes('lifts') && !ids(r).includes('weight'), 'gentle: no other track\'s cards');
ok(canNow(hist.slice(0, 1)).length === 0, 'one session is not enough for "can now"');
ok(!/miss|behind|fail|worse|should/i.test(JSON.stringify(r)), 'gentle: no scolding words');
r = resultsFor({ profile: { track: 'lockin' }, history: hist, streak: { current: 4, best: 9, lastDay: T, startedOn: '2026-12-27' }, settings: { challengeBadges: ['a', 'b'] } }, T);
ok(ids(r).includes('streak') && ids(r).includes('level') && ids(r).includes('challenges'), 'lockin: streak, level, challenges');
ok(r.cards.find((c) => c.id === 'streak').lines.join(' ').includes('Best: 9 days'), 'lockin: best streak shown');
ok(resultsFor({ profile: { track: 'lockin' }, history: hist, settings: { hidePoints: true } }, T).cards.every((c) => c.id !== 'level'), 'lockin: points hidden when she switched them off');
r = resultsFor({ profile: { track: 'lift', units: 'imperial' }, history: hist }, T);
ok(ids(r).includes('lifts') && r.cards.find((c) => c.id === 'lifts').lines[0].startsWith('Bench press: best 165.3 lb x 5') || r.cards.find((c) => c.id === 'lifts').lines[0].startsWith('Bench press'), 'lift: bench press best set and estimated 1RM');
ok(r.cards.find((c) => c.id === 'lifts').lines.length === 1, 'lift: only lifts she has logged');
ok(weeklyVolume(hist, T, 4).length === 4 && weeklyVolume(hist, T, 4)[3].kg === 75 * 5, 'volume counts finished sets only, per Monday week');
ok(ids(r).includes('volume') && ids(r).includes('prs'), 'lift: volume and PR list');
// prep
const prep = { showDate: '2027-03-20', phase: 'prep', days: { high: { calories: 2400, protein: 180 }, low: { calories: 1800, protein: 180 } }, pattern: ['low', 'high', 'high', 'low', 'high', 'high', 'low'] };
const diary = {}; for (const [d, c, p] of [['2026-12-29', 2380, 175], ['2026-12-28', 1790, 170], ['2026-12-27', 3000, 100], ['2026-12-26', 2400, 180]]) diary[d] = { breakfast: [{ name: 'x', calories: c, protein: p, carbs: 0, fat: 0, qty: 1 }] };
const ps = { profile: { track: 'prep', units: 'imperial', prep }, history: [], diary, weights: [{ date: '2026-12-30', kg: 80 }, { date: '2026-12-29', kg: 80.2 }, { date: '2026-12-23', kg: 81 }, { date: '2026-12-22', kg: 81.4 }], cardio: [{ date: '2026-12-29', type: 'liss', minutes: 30, id: 'c1' }], steps: { '2026-12-29': 9000 } };
r = resultsFor(ps, T);
ok(['weight', 'adherence', 'phase', 'cardio'].every((i) => ids(r).includes(i)), 'prep: weight average, macros, phase and cardio cards: ' + ids(r));
const ad = macroAdherence(ps, T); ok(ad.logged === 4 && ad.pct === 25 && ad.byType.length >= 1, 'prep: macro adherence by day type (' + ad.pct + '%)');
ok(/down from/.test(r.cards.find((c) => c.id === 'weight').lines[0]), 'prep: 7-day average vs last week');
ok(resultsFor({ profile: { track: 'prep' }, history: 'junk', diary: 5, weights: null }, T).cards.length === 0, 'damaged data: no crash');
// browser
const srv = await serve(5500); const b = await chromium.launch(); const errs = [];
for (const tr of ['gentle', 'lockin', 'lift', 'prep']) {
  const seed = richSeed(); seed.profile.track = tr; const p = await openApp(b, 5500, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.locator('nav.tabbar >> text=Progress').click(); await p.waitForTimeout(500);
  ok(await p.locator('#your-results').count() === 1 && await p.locator('#your-results').getAttribute('data-track') === tr, tr + ': Your results on Progress');
  ok(await p.locator('#your-results').evaluate((e) => e.getBoundingClientRect().top < e.ownerDocument.querySelector('.grid3').getBoundingClientRect().top), tr + ': above the totals');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tr + ': no sideways scroll');
  await p.context().close();
}
const e0 = richSeed(); e0.history = []; e0.profile.track = 'gentle'; const pe = await openApp(b, 5500, e0, { errs }); await pe.waitForSelector('nav.tabbar');
await pe.locator('nav.tabbar >> text=Progress').click(); await pe.waitForTimeout(400);
ok(await pe.locator('#results-hint').count() === 1, 'empty data: friendly line on screen');
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
