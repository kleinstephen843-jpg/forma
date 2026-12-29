import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
import { buildCheckin, toCsv, toHtml, dayHit } from '../js/checkin.js';
// E4.7 Prep: weekly coach check-in (PDF page + CSV). Photos only when ticked.
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const S = { profile: { units: 'imperial', sex: 'male', age: 30, heightCm: 180, weightKg: 80, goal: 'maintain', activity: 'light', track: 'prep' },
  targets: { auto: false, calories: 2000, protein: 150, carbs: 200, fat: 60 },
  weights: [{ date: '2026-12-21', kg: 82 }, { date: '2026-12-23', kg: 82 }, { date: '2026-12-28', kg: 80 }, { date: '2026-12-29', kg: 80 }],
  diary: { '2026-12-28': { breakfast: [{ calories: 2000, protein: 150 }], lunch: [], dinner: [], snacks: [] }, '2026-12-29': { breakfast: [{ calories: 900, protein: 40 }], lunch: [], dinner: [], snacks: [] } },
  history: [{ date: '2026-12-28', totalSets: 12, volume: 5000, prs: [{ name: 'Bench press', weight: 100, reps: 5 }], note: 'felt strong' }, { date: '2026-12-20', totalSets: 99, volume: 9999, prs: [] }],
  cardio: [{ id: 'c1', date: '2026-12-28', type: 'hiit', minutes: 20 }], steps: { '2026-12-28': 9000 },
  checklist: [{ id: 'a', name: 'Water', amount: '5 L' }], checklog: { '2026-12-28': ['a'] }, photos: [] };
const c = buildCheckin(S, '2026-12-29', { note: 'tired' });
ok(c.from === '2026-12-28' && c.to === '2026-12-29', 'week runs Monday to today: ' + c.from + ' ' + c.to);
ok(c.weight.weighIns === 2 && Math.abs(c.weight.avgKg - 242 / 3) < 1e-9 && Math.abs(c.weight.diffKg - (242 / 3 - 82)) < 1e-9, 'weight average and change');
ok(c.macros.length === 1 && c.macros[0].logged === 2 && c.macros[0].hit === 1, 'macros hit 1 of 2 days');
ok(c.training.sessions === 1 && c.training.sets === 12 && c.training.prs.length === 1, 'training this week only, with PR');
ok(c.cardio.minutes === 20 && c.cardio.steps === 9000, 'cardio and steps');
ok(c.checklist[0].ticked === 1 && c.checklist[0].of === 2, 'checklist 1 of 2 days');
ok(c.notes.length === 1 && c.note === 'tired', 'notes');
ok(dayHit({ calories: 2100, protein: 140 }, { calories: 2000, protein: 150 }) && !dayHit({ calories: 2300, protein: 150 }, { calories: 2000, protein: 150 }), 'hit rule');
const csv = toCsv(c); ok(/Weight,Weigh-ins,2/.test(csv) && /Personal best,Bench press/.test(csv) && /Checklist,Water \(5 L\),1 of 2 days/.test(csv), 'csv contents');
ok(!/data:image/.test(csv), 'csv never holds photos');
ok(toCsv({ ...c, note: '=HYPERLINK("x")' }).includes("'=HYPERLINK"), 'csv formula guard');
ok(!/<img/.test(toHtml(c)) && /Weekly check-in/.test(toHtml(c)), 'page has no photos by default');
const cp = buildCheckin(S, '2026-12-29', { photos: [{ date: '2026-12-01', dataUrl: 'data:image/png;base64,AAAA' }] });
ok(/<img src="data:image\/png/.test(toHtml(cp)) && !/data:image/.test(toCsv(cp)), 'photos only in page when passed');
ok(/&lt;b&gt;/.test(toHtml({ ...c, note: '<b>' })), 'html escaped');
const srv = await serve(5507); const b = await chromium.launch(); const errs = [];
const mk = (track) => { const s = emptySeed(); s.profile.track = track; s.profile.age = 30; return s; };
const p1 = await openApp(b, 5507, mk('prep'), { errs });
ok(await p1.locator('#checkin-card').count() === 1, 'prep sees check-in card');
await p1.locator('#checkin-open').click(); await p1.waitForTimeout(300);
ok(await p1.locator('#ci-pdf').count() === 1 && await p1.locator('#ci-csv').count() === 1, 'sheet has both buttons');
await p1.fill('#ci-note', 'hello');
const dl = p1.waitForEvent('download', { timeout: 5000 }).catch(() => null);
await p1.locator('#ci-csv').click(); const d = await dl; ok(!d || /\.csv$/.test(d.suggestedFilename()), 'csv saved');
await p1.context().close();
const s2 = mk('prep'); s2.photos = [{ id: 'p1', date: '2026-12-01' }];
const p2 = await openApp(b, 5507, s2, { errs }); await p2.locator('#checkin-open').click(); await p2.waitForTimeout(300);
ok(await p2.locator('#ci-photos').count() === 1 && !(await p2.locator('#ci-photos').isChecked()), 'photo box unticked by default');
await p2.context().close();
const p3 = await openApp(b, 5507, mk('gentle'), { errs });
ok(await p3.locator('#checkin-card').count() === 0, 'gentle sees none');
await p3.context().close();
ok(!errs.length, 'no page errors ' + errs.join('|'));
await b.close(); srv.close?.();
console.log(bad ? bad + ' FAILED' : 'ALL OK'); process.exit(bad ? 1 : 0);
