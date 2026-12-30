import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
import { prevMonth, recapFor, recapDue, shareModel } from '../js/recap.js';
// E6.2: monthly recap. Month maths, what the recap says, what the share picture may hold, and the screens.
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const set = (w, r) => ({ weight: w, reps: r, done: true });
const sess = (date, exs) => ({ date, startedAt: Date.parse(date + 'T12:00:00Z'), exercises: exs.map(([exId, name, sets]) => ({ exId, name, sets })) });
// month maths
ok(prevMonth('2027-01-03').key === '2026-12' && prevMonth('2027-01-03').to === '2026-12-31', 'January looks back to December of last year');
ok(prevMonth('2028-03-01').to === '2028-02-29' && prevMonth('2027-03-01').to === '2027-02-28', 'short months: February 29 in a leap year, 28 otherwise');
ok(prevMonth('2026-12-30').days === 30 && prevMonth('2026-12-30').label === 'November', 'November has 30 days');
// time zones: the stored day string decides, not the clock time (a workout at 23:50 UTC-8 stays in its own month)
const edge = { profile: { track: 'lift' }, history: [{ date: '2026-11-30', startedAt: Date.parse('2026-12-01T07:50:00Z'), exercises: [] }, { date: '2026-12-01', startedAt: Date.parse('2026-12-01T09:00:00Z'), exercises: [] }] };
ok(recapFor(edge, '2026-12-30').cards.find((c) => c.id === 'workouts').big === '1', 'a workout belongs to the local day it was done, not the UTC day');
ok(recapFor({ profile: {}, history: [sess('2026-10-05', [])] }, '2026-12-30') === null, 'a quiet last month makes no recap');
ok(recapFor({ profile: {}, history: 'junk' }, '2026-12-30') === null && recapFor(null, '2026-12-30') === null, 'damaged or empty data: no recap, no crash');
// content
const hist = [sess('2026-10-20', [['bench-press', 'Bench Press', [set(60, 5)]]]), sess('2026-11-03', [['bench-press', 'Bench Press', [set(65, 5)]]]), sess('2026-11-04', []), sess('2026-11-05', []), sess('2026-11-20', [])];
let r = recapFor({ profile: { track: 'lift' }, history: hist }, '2026-12-02');
ok(r.cards.length >= 4 && r.cards.length <= 6, 'five or six cards at most (' + r.cards.length + ')');
ok(/personal best on Bench Press/.test(r.cards[0].lines[0]), 'biggest win: a new personal best');
ok(r.cards.find((c) => c.id === 'workouts').big === '4', 'workouts counted in the month only');
r = recapFor({ profile: { track: 'gentle' }, history: hist.slice(1, 2), capable: { weeks: { '2026-11-02': 4 } } }, '2026-12-02');
ok(r.cards.some((c) => c.id === 'trend' && /Fairly/.test(c.lines[0])), 'gentle: capable trend card');
ok(!/miss|behind|fail|worse|should/i.test(JSON.stringify(r)), 'gentle: kind words only');
// due / dismissed
const st = { profile: { track: 'gentle' }, history: hist, settings: {} };
ok(recapDue(st, '2026-12-02') && !recapDue({ ...st, settings: { recapSeen: '2026-11' } }, '2026-12-02'), 'due until that month is dismissed');
// share rules
const sm = shareModel({ label: 'November', workouts: 4, days: 4, run: 3, win: 'Bench Press up to 65 kg.' }, { profile: { age: 16 } });
ok(sm.photos === false && sm.minor === true && sm.win === '', 'share: no photos ever, and no weight text');
const flat = JSON.stringify(recapFor({ profile: { track: 'prep', age: 30 }, history: hist, weights: [{ date: '2026-11-03', kg: 80 }], diary: { '2026-11-03': { b: [{ name: 'Oats' }] } }, photos: [{ id: 'p' }] }, '2026-12-02').share);
ok(!/kg|lb|Oats|photo\b|"p"/.test(flat.replace('"photos":false', '')), 'share: no weight, food or photo data');
// screens
const srv = await serve(5500); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.profile.track = 'gentle'; seed.settings = seed.settings || {};
const p = await openApp(b, 5500, seed, { errs, now: '2026-12-02T10:00:00' }); await p.waitForSelector('nav.tabbar');
const had = await p.locator('#recap-card').count();
ok(had === 1, 'Home shows the recap card on the first open of a new month');
if (had) {
  await p.locator('#recap-open').click(); await p.waitForSelector('#recap-cards');
  ok(await p.locator('[data-recap]').count() >= 4, 'sheet has the story cards');
  ok(await p.locator('#recap-cards').evaluate((e) => e.scrollWidth > e.clientWidth), 'cards swipe sideways inside the sheet');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways page scroll');
  await p.locator('#recap-done').click(); await p.waitForTimeout(400);
  ok(await p.locator('#recap-card').count() === 0, 'dismissed: the card is gone');
  await p.locator('nav.tabbar >> text=Progress').click(); await p.waitForTimeout(500);
  ok(await p.locator('#recap-row').count() === 1, 'Progress can open it again');
  await p.locator('#recap-reopen').click(); ok(await p.locator('#recap-cards').count() === 1, 're-opened from Progress');
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
