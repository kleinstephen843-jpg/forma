// Phase 22 C3: the daily streak belongs to the account. Pure merge rules + the REAL worker as the server. No browser.
import { mergeStreak, addDay } from '../js/streak.js';
import { mergeData } from '../js/merge.js';
import { makeWorker, signIn } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const S = (current, lastDay, best = current) => ({ current, best, lastDay, startedOn: addDay(lastDay, -(current - 1)) });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---- merge rules
let m = mergeStreak(S(3, '2026-12-03'), S(1, '2026-12-04'));
ok(m.current === 4 && m.lastDay === '2026-12-04', 'phone A opened Wed, phone B opened Thu = one 4-day run: ' + JSON.stringify(m));
m = mergeStreak(S(5, '2026-12-05'), S(5, '2026-12-05')); ok(m.current === 5, 'same day on two phones counts once');
m = mergeStreak(S(5, '2026-12-05', 9), S(2, '2026-12-05', 2)); ok(m.current === 5 && m.best === 9, 'best is the max');
m = mergeStreak(S(9, '2026-12-01', 9), S(1, '2026-12-05', 1)); ok(m.current === 1 && m.best === 9, 'a real gap restarts, best kept');
m = mergeStreak(S(3, '2026-12-05'), null); ok(eq(m, S(3, '2026-12-05')), 'one side empty');
ok(mergeStreak(null, undefined) === null, 'both empty');
for (const g of [5, 'x', {}, { lastDay: 'zz' }]) { try { mergeStreak(g, S(2, '2026-12-02')); mergeStreak(g, g); } catch { ok(false, 'throws on ' + JSON.stringify(g)); } }
// symmetric, never shrinks the newest day, never lowers best — over many random pairs
let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
for (let i = 0; i < 2000; i++) {
  const a = S(1 + rnd(40), addDay('2026-10-01', rnd(70)), 0), b = S(1 + rnd(40), addDay('2026-10-01', rnd(70)), 0);
  a.best = a.current + rnd(30); b.best = b.current + rnd(30);
  const x = mergeStreak(a, b), y = mergeStreak(b, a);
  if (!(x.current === y.current && x.best === y.best && x.lastDay === y.lastDay && x.startedOn === y.startedOn)) { ok(false, 'not symmetric ' + JSON.stringify([a, b])); break; }
  if (x.best < Math.max(a.best, b.best) || x.lastDay < (a.lastDay > b.lastDay ? a.lastDay : b.lastDay)) { ok(false, 'lost something ' + JSON.stringify([a, b])); break; }
  if (x.current < Math.max(a.lastDay >= b.lastDay ? a.current : 0, b.lastDay >= a.lastDay ? b.current : 0)) { ok(false, 'current shrank ' + JSON.stringify([a, b])); break; }
}
// whole-document merge uses it too (two phones, one day, both changed other things)
const doc = (st, extra) => ({ profile: { name: 'M' }, streak: st, ...extra });
const md = mergeData(doc(S(2, '2026-12-02'), { water: 1 }), doc(S(3, '2026-12-03'), { water: 1 }), doc(S(2, '2026-12-02'), { water: 2 }), true);
ok(md.streak.current === 3 && md.streak.lastDay === '2026-12-03', 'mergeData keeps the streak whole');
const md2 = mergeData(null, doc(S(1, '2026-12-04')), doc(S(3, '2026-12-03')), false);
ok(md2.streak.current === 4, 'mergeData joins runs from two phones: ' + JSON.stringify(md2.streak));
ok(mergeData(null, { profile: {} }, { profile: {} }, true).streak === undefined, 'no streak stays no streak');

// ---- the real worker
const today = () => new Date().toISOString().slice(0, 10);
const T = today();
const h = makeWorker(); const E = 'mom@example.com';
const { session } = await signIn(h, E);
let r = await h.call('/sync/pull', { session, tz: 'UTC' });
ok(r.status === 200 && r.body.streak && r.body.streak.current === 1 && r.body.streak.lastDay === T, 'first sync records today as day 1: ' + JSON.stringify(r.body.streak));
r = await h.call('/sync/pull', { session, tz: 'UTC' }); ok(r.body.streak.current === 1, 'again the same day: still 1');
// the phone says it has a 12-day streak ending today: believed (it was earned before the first sync)
r = await h.call('/sync/pull', { session, tz: 'UTC', streak: S(12, T, 20) });
ok(r.body.streak.current === 12 && r.body.streak.best === 20, 'a real earlier streak is kept: ' + JSON.stringify(r.body.streak));
// phone clock moved forward: a day that has not happened is ignored, nothing grows
const tomorrow = addDay(T, 3);
r = await h.call('/sync/pull', { session, tz: 'UTC', streak: S(99, tomorrow, 99) });
ok(r.body.streak.current === 12 && r.body.streak.best === 20, 'a clock-forward claim is ignored: ' + JSON.stringify(r.body.streak));
// push stores the checked streak, not the forged one
const data = { profile: { name: 'Mom' }, streak: S(99, tomorrow, 99), weights: [] };
r = await h.call('/sync/push', { session, data, base: 0, force: true, tz: 'UTC', streak: S(99, tomorrow, 99) });
ok(r.status === 200 && r.body.streak.current === 12, 'push returns the checked streak');
r = await h.call('/sync/pull', { session, tz: 'UTC' });
ok(r.body.data.streak.current === 12 && r.body.data.streak.lastDay === T, 'the saved copy carries the checked streak, not the forged one: ' + JSON.stringify(r.body.data.streak));
// "delete the app": a brand-new phone with no streak still gets it from the account
const { session: s2 } = await signIn(h, E, '2.2.2.2');
r = await h.call('/sync/pull', { session: s2, tz: 'UTC' });
ok(r.body.streak.current === 12, 'a new phone gets the streak back');
// yesterday on the server, today on a new phone: grows by one
const acctKey = h.kv.keys().find((k) => k.startsWith('acct:'));
const acct = JSON.parse(await h.kv.get(acctKey)); acct.streak = S(5, addDay(T, -1), 8); await h.kv.put(acctKey, JSON.stringify(acct));
r = await h.call('/sync/pull', { session: s2, tz: 'UTC' });
ok(r.body.streak.current === 6 && r.body.streak.lastDay === T && r.body.streak.best === 8, 'next day on the server: 5 -> 6');
// a missed day on the server restarts (and the phone's old claim cannot undo it, because that claim is also a missed day)
acct.streak = S(5, addDay(T, -3), 8); await h.kv.put(acctKey, JSON.stringify(acct));
r = await h.call('/sync/pull', { session: s2, tz: 'UTC' });
ok(r.body.streak.current === 1 && r.body.streak.best === 8, 'missed days restart at 1, best stays: ' + JSON.stringify(r.body.streak));
// time zones: the server uses the stated zone's date; a bad zone falls back to UTC and never crashes
for (const tz of ['Pacific/Kiritimati', 'Pacific/Pago_Pago', 'America/New_York', 'Not/AZone', '', undefined, 5, 'x'.repeat(200)]) {
  const x = await h.call('/sync/pull', { session: s2, tz });
  ok(x.status === 200 && x.body.streak && /^\d{4}-\d{2}-\d{2}$/.test(x.body.streak.lastDay), 'tz ' + String(tz).slice(0, 12) + ' ok');
}
// garbage claims never crash the worker
for (const g of [5, 'x', [], { lastDay: 'zz' }, { current: 'a', lastDay: T }, null]) {
  const x = await h.call('/sync/pull', { session: s2, tz: 'UTC', streak: g }); ok(x.status === 200, 'garbage claim ' + JSON.stringify(g));
}
// the pull that answers "nothing changed" still carries the streak, and the account's data version is untouched by streak writes
const before = (await h.call('/sync/pull', { session: s2 })).body.updatedAt;
const same = await h.call('/sync/pull', { session: s2, since: before, tz: 'UTC' });
ok(same.body.same && same.body.streak && same.body.updatedAt === before, 'same-answer carries the streak, data version unchanged');
if (!bad) console.log('streaksync ok'); process.exit(bad ? 1 : 0);
