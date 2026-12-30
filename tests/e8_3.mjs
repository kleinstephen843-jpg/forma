// E8.3: every new field from E0-E7 survives backup/restore and two-device merge (pure data test, so Chromium = WebKit).
import { mergeData } from '../js/merge.js';
import { mergeStreak } from '../js/streak.js';
import { buildBackup, parseBackup } from '../js/backup.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const base = { version: 1, profile: { name: 'A', track: 'gentle' }, weights: [], diary: {}, history: [], settings: {}, streak: { current: 3, best: 3, lastDay: '2026-12-10', startedOn: '2026-12-08' }, measurements: [], photos: [], recovery: {}, cardio: [], steps: {}, checklist: [], checklog: {}, posing: {}, capable: {} };
const fresh = () => JSON.parse(JSON.stringify(base));
// each case: [name, edit on phone A, edit on phone B, check on merged]
const cases = [
  ['track', (d) => { d.profile.track = 'lift'; }, (d) => { d.weights.push({ date: '2026-12-11', kg: 70 }); }, (m) => m.profile.track === 'lift' && m.weights.length === 1],
  ['prep data', (d) => { d.profile.prep = { date: '2027-03-01', phase: 'cut' }; }, (d) => { d.profile.name = 'B'; }, (m) => m.profile.prep?.phase === 'cut' && m.profile.name === 'B'],
  ['challenge badges', (d) => { d.settings.challengeBadges = ['w1']; }, (d) => { d.settings.momentLog = [{ id: 'm1' }]; }, (m) => eq(m.settings.challengeBadges, ['w1']) && eq(m.settings.momentLog, [{ id: 'm1' }])],
  ['measurements', (d) => { d.measurements.push({ id: 'a', date: '2026-12-11', waist: 80 }); }, (d) => { d.measurements.push({ id: 'b', date: '2026-12-12', waist: 79 }); }, (m) => m.measurements.length === 2],
  ['photo pose tags', (d) => { d.photos.push({ id: 'p1', date: '2026-12-11', pose: 'front' }); }, (d) => { d.photos.push({ id: 'p2', date: '2026-12-12', pose: 'side' }); }, (m) => m.photos.length === 2 && m.photos.find((p) => p.id === 'p1').pose === 'front'],
  ['recovery', (d) => { d.recovery['2026-12-11'] = { sleep: 7 }; }, (d) => { d.recovery['2026-12-12'] = { sore: 2 }; }, (m) => m.recovery['2026-12-11'].sleep === 7 && m.recovery['2026-12-12'].sore === 2],
  ['cardio + steps', (d) => { d.cardio.push({ id: 'c1', date: '2026-12-11', type: 'run', minutes: 20 }); }, (d) => { d.steps['2026-12-11'] = 5000; }, (m) => m.cardio.length === 1 && m.steps['2026-12-11'] === 5000],
  ['checklist + checklog', (d) => { d.checklist.push({ id: 'i1', name: 'Creatine', amount: '5 g' }); }, (d) => { d.checklog['2026-12-11'] = ['i1']; }, (m) => m.checklist.length === 1 && eq(m.checklog['2026-12-11'], ['i1'])],
  ['posing', (d) => { d.posing.rounds = 3; }, (d) => { d.posing.hold = 20; }, (m) => m.posing.rounds === 3 && m.posing.hold === 20],
  ['capable check-ins', (d) => { d.capable = { '2026-12-11': 4 }; }, (d) => { d.capable = { '2026-12-11': 4, '2026-12-12': 5 }; }, (m) => m.capable['2026-12-12'] === 5 && m.capable['2026-12-11'] === 4],
];
for (const [name, ea, eb, chk] of cases) {
  const A = fresh(), B = fresh(); ea(A); eb(B);
  const m1 = mergeData(base, A, B, true), m2 = mergeData(base, B, A, false);
  ok(chk(m1) && chk(m2), `two-device merge keeps ${name} from both phones, either order`);
  const r = parseBackup(JSON.stringify(buildBackup(m1, null)));
  ok(chk(r.state), `${name} survives backup and restore`);
}
// streak freezes: the streak is merged as a whole and keeps freezes and the week counter
const sa = { current: 5, best: 5, lastDay: '2026-12-11', startedOn: '2026-12-07', freezes: 1, wk: { start: '2026-12-07', n: 4 } };
const sb = { current: 4, best: 4, lastDay: '2026-12-10', startedOn: '2026-12-07' };
const ms = mergeStreak(sa, sb);
ok(ms && ms.current === 5 && ms.freezes === 1, 'streak merge keeps freezes: ' + JSON.stringify(ms));
const A = fresh(); A.streak = sa; const B = fresh(); B.streak = sb;
const md = mergeData(base, A, B, true); ok(md.streak.freezes === 1, 'mergeData keeps streak freezes');
ok(mergeStreak(sb, sa).freezes === 1, 'streak merge is symmetric for freezes');
// old backup into the new app: no new fields, still loads and merges
const old = JSON.stringify({ version: 1, profile: { name: 'Mom' }, weights: [{ date: '2026-11-01', kg: 70 }], diary: {}, history: [], exportedAt: '2026-11-02T00:00:00.000Z' });
const po = parseBackup(old); ok(po.state.profile.name === 'Mom' && !po.state.profile.track, 'old backup loads, no track (reads as gentle)');
ok(mergeData(null, po.state, fresh(), false) != null, 'old backup merges with a new-shape account copy');
// new backup read by an old-shape reader: extra fields are simply extra, the core fields are intact
const nb = JSON.parse(JSON.stringify(buildBackup({ ...fresh(), profile: { name: 'A', track: 'lift' }, challengeX: 1 }, null)));
ok(nb.version === 1 && nb.profile.name === 'A' && Array.isArray(nb.weights) && typeof nb.diary === 'object' && Array.isArray(nb.history), 'new backup keeps the old core shape (version 1)');
// device-only settings never leave: premium, claim, key
const bk = buildBackup({ ...fresh(), settings: { premium: { token: 'x' }, pendingClaim: 'y', apiKey: 'z', theme: 'dark', challengeBadges: ['w1'] } }, null);
ok(!('premium' in bk.settings) && !('apiKey' in bk.settings) && !('pendingClaim' in bk.settings) && eq(bk.settings.challengeBadges, ['w1']), 'backup drops premium/claim/key but keeps new settings');
console.log(bad ? `\n${bad} FAILED` : '\nAll E8.3 checks passed'); process.exit(bad ? 1 : 0);
