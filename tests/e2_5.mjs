// E2.5: weekly challenge. Pure picking and progress, then Home ring, badge and Progress card.
import { pickFor, progressFor, eligible, challengeOn, targetFor, weekStartOf } from '../js/challenge.js';
import { chromium, serve, openApp, richSeed, data, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const st = (o = {}) => ({ profile: { track: 'lift' }, settings: {}, targets: { protein: 100 }, history: [], diary: {}, schedule: { weekly: { 1: 'a', 3: 'b', 5: 'c' } }, ...o });
const WS = '2026-12-21'; // a Monday
const item = (protein) => ({ name: 'x', calories: 100, protein });
ok(weekStartOf(new Date(2026, 11, 27)) === WS, 'Sunday belongs to the Monday before');
ok(challengeOn(st()) && challengeOn(st({ profile: { track: 'lockin' } })) && !challengeOn(st({ profile: { track: 'gentle' } })) && !challengeOn(st({ profile: {} })), 'Lock In and Lift only');
ok(eligible(st()).includes('beatlift') && !eligible(st({ profile: { track: 'lockin' } })).includes('beatlift'), 'beat-a-lift is Lift only');
ok(!eligible(st({ targets: {} })).includes('protein'), 'no protein challenge without a goal');
ok(targetFor(st(), 'workouts') === 3 && targetFor(st({ schedule: { weekly: { 1: 'a' } } }), 'workouts') === 2 && targetFor(st({ schedule: { weekly: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 } } }), 'workouts') === 4, 'workout target follows plan, 2 to 4');
const seen = new Set(); for (let i = 0; i < 8; i++) { const d = new Date(2026, 11, 7 + i * 7); const a = pickFor(st(), weekStartOf(d)), b = pickFor(st(), weekStartOf(d)); ok(a.id === b.id, 'same week same pick'); seen.add(a.id); }
ok(seen.size === 4, 'weeks rotate through all four on Lift');
// progress
const w = pickFor(st(), WS); w.id = 'workouts'; w.target = 3;
const h = (date, extra = {}) => ({ id: date, date, ...extra });
ok(progressFor(st({ history: [h('2026-12-20'), h('2026-12-21'), h('2026-12-23')] }), w).have === 2, 'only this week counts');
ok(progressFor(st({ history: [h('2026-12-21'), h('2026-12-22'), h('2026-12-27')] }), w).done, 'three workouts = done');
const pp = { week: WS, id: 'protein', target: 4 }, day = (p) => ({ breakfast: [item(p)] });
ok(progressFor(st({ diary: { '2026-12-21': day(100), '2026-12-22': day(99), '2026-12-23': day(150) } }), pp).have === 2, 'protein days at goal');
const lp = { week: WS, id: 'logall', target: 5 };
const dd = {}; ['21', '22', '23', '24', '25'].forEach((x) => { dd['2026-12-' + x] = day(1); });
ok(progressFor(st({ diary: dd }), lp).done, 'five food days = done'); delete dd['2026-12-25']; ok(!progressFor(st({ diary: dd }), lp).done, 'delete takes it back');
const ex = (date, weight, reps) => ({ id: date, date, exercises: [{ exId: 'bench', sets: [{ done: true, weight, reps }] }] });
const bp = { week: WS, id: 'beatlift', target: 1 };
ok(progressFor(st({ history: [ex('2026-12-15', 60, 8), ex('2026-12-22', 65, 8)] }), bp).done, 'beat last week lift');
ok(!progressFor(st({ history: [ex('2026-12-15', 60, 8), ex('2026-12-22', 55, 8)] }), bp).done, 'lighter = not beaten, no penalty');
ok(!progressFor(st({ history: [ex('2026-12-22', 65, 8)] }), bp).done, 'no earlier lift = nothing to beat');
try { progressFor({}, w); progressFor({ history: [null, 3], diary: { a: null } }, lp); ok(true, 'odd data safe'); } catch { ok(false, 'throws'); }

const srv = await serve(5498); const b = await chromium.launch(); const errs = [];
const seed = (track) => { const s = richSeed(); s.profile.track = track; return s; };
{ const s = seed('lockin'); const p = await openApp(b, 5498, s, { errs });
  ok(await p.locator('#challenge-card').count() === 1, 'Home card on Lock In');
  const d = await data(p); ok(d.settings.challenge && d.settings.challenge.week === weekStartOf(NOW), 'pick saved for this week');
  await p.getByRole('button', { name: /Progress/ }).first().click().catch(() => {}); await p.waitForTimeout(500);
  ok(await p.locator('#challenge-progress').count() === 1 && /Challenges won|Win one/.test(await p.locator('#challenge-badges').innerText()), 'Progress card'); await p.close(); }
{ const s = seed('gentle'); const p = await openApp(b, 5498, s, { errs }); ok(await p.locator('#challenge-card').count() === 0, 'Gentle sees nothing'); await p.close(); }
{ const s = seed('lift'); const ws = weekStartOf(NOW); s.settings.challenge = { week: ws, id: 'logall', target: 1 }; const p = await openApp(b, 5498, s, { errs });
  await p.waitForTimeout(500); const d = await data(p);
  ok(/Done/.test(await p.locator('#challenge-status').innerText().catch(() => '')) && (d.settings.challengeBadges || []).length === 1, 'done shows the badge, saved once');
  await p.reload(); await p.waitForTimeout(600); ok(((await data(p)).settings.challengeBadges || []).length === 1, 'badge not added twice'); await p.close(); }
await b.close(); srv.close && srv.close();
console.log(errs.length ? 'console errors: ' + errs.slice(0, 3) : ''); if (errs.length) bad++;
console.log(bad ? 'FAILED' : 'e2_5 PASS'); process.exit(bad ? 1 : 0);
