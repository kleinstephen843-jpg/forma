// Phase 22 B6 (server): signed-in devices, sign out everywhere, quiet refresh, change email, re-verify before delete, new-device email.
import { makeWorker, signIn, rcode } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const E = 'mom@example.com', N = 'mom.new@example.com';
const login = async (h, email, device, ip = '2.2.2.2') => {
  await h.call('/auth/start', { email }, { ip }); const v = await h.call('/auth/verify', { email, code: h.lastCode(email), device }, { ip }); return v.body;
};
{ // devices list + new-device email
  const h = makeWorker(); const a = await login(h, E, 'iPhone · Safari');
  ok(h.sent.length === 1, 'first sign-in sends only the code (no "new device" mail)');
  const b = await login(h, E, 'iPad · Safari');
  ok(h.sent.some((m) => /New sign-in/.test(m.subject) && m.to === E), 'a new device gets a "Was this you?" email');
  const n = h.sent.length; await login(h, E, 'iPad · Safari');
  ok(!h.sent.slice(n).some((m) => /New sign-in/.test(m.subject)), 'a known device does not email again');
  const l = (await h.call('/account/devices', { session: a.session })).body.devices;
  ok(l.length === 3 && l.filter((d) => d.current).length === 1 && l.find((d) => d.current).name === 'iPhone · Safari', 'list shows devices and which is this one');
  ok(!(await h.call('/account/devices', { session: 'FA1.x.y' })).body.devices, 'devices list needs a real session');
  // sign out everywhere: others die, this one is refreshed
  const o = await h.call('/account/signout-all', { session: a.session });
  ok(o.status === 200 && o.body.session && o.body.session !== a.session, 'sign out everywhere gives this phone a new session');
  ok((await h.call('/sync/pull', { session: b.session })).status === 401, 'other phone is signed out');
  ok((await h.call('/sync/pull', { session: a.session })).status === 401, 'old session of this phone is dead too');
  ok((await h.call('/sync/pull', { session: o.body.session })).status === 200, 'new session works');
  ok((await h.call('/account/devices', { session: o.body.session })).body.devices.length === 1, 'only this phone left');
  const c = await login(h, E, 'Phone 3'); ok((await h.call('/sync/pull', { session: c.session })).status === 200, 'signing in again after sign-out-everywhere works');
}
{ // quiet refresh: an old session is replaced on pull, same device
  const h = makeWorker(); const a = await login(h, E, 'iPhone');
  ok(!(await h.call('/sync/pull', { session: a.session })).body.session, 'a new session is not refreshed');
  const realNow = Date.now; Date.now = () => realNow() + 40 * 864e5;
  const p = await h.call('/sync/pull', { session: a.session }); Date.now = realNow;
  ok(p.body.session && p.body.session !== a.session, 'a 40-day-old session is quietly refreshed');
  ok((await h.call('/sync/pull', { session: p.body.session })).status === 200, 'refreshed session works');
  Date.now = () => realNow() + 400 * 864e5; ok((await h.call('/sync/pull', { session: a.session })).status === 401, 'a year-old session really ends'); Date.now = realNow;
}
{ // delete needs a fresh code
  const h = makeWorker(); const a = await login(h, E, 'iPhone');
  ok((await h.call('/account/delete', { session: a.session })).status === 400, 'delete without a code refused');
  ok((await h.call('/account/delete', { session: a.session, code: '123456' })).status === 400, 'delete with a made-up code refused');
  ok((await h.call('/sync/pull', { session: a.session })).status === 200, 'account still there');
  const b = await login(h, 'other@example.com', 'x'); await h.call('/account/reauth', { session: b.session });
  ok((await h.call('/account/delete', { session: a.session, code: h.lastCode('other@example.com') })).status === 400, 'someone else\'s code cannot delete my account');
  ok((await h.call('/account/delete', { session: a.session, code: await rcode(h, a.session, E) })).body.deleted === true, 'delete works with the emailed code');
}
{ // change email
  const h = makeWorker(); const a = await login(h, E, 'iPhone'); const b = await login(h, E, 'iPad');
  await h.call('/sync/push', { session: a.session, data: { profile: { name: 'Mom' } }, base: 0 });
  ok((await h.call('/account/email/start', { session: 'bad', email: N })).status === 401, 'needs a session');
  ok((await h.call('/account/email/start', { session: a.session, email: 'nope' })).status === 400, 'bad new email');
  ok((await h.call('/account/email/start', { session: a.session, email: N })).body.sent === true, 'code goes to the new address');
  ok(h.sent.at(-1).to === N, 'the mail went to the NEW email');
  ok((await h.call('/account/email/verify', { session: a.session, code: '000000' })).status === 400, 'wrong code does not switch');
  ok((await h.call('/account/email/verify', { session: a.session, code: h.lastCode(N) })).body.email === N, 'right code switches');
  ok((await h.call('/sync/pull', { session: b.session })).status === 200, 'other devices stay signed in');
  const n = await login(h, N, 'New phone'); ok((await h.call('/sync/pull', { session: n.session })).body.data?.profile?.name === 'Mom', 'new email opens the same data');
  ok(n.email === N && !n.isNew, 'and it is the same account');
  const old = await login(h, E, 'Old email phone'); ok(old.isNew === true, 'the old email no longer opens the account (starts a fresh one)');
  ok(!(await h.call('/sync/pull', { session: old.session })).body.data, 'and sees none of her data');
  // two accounts can't merge by accident
  const t = await h.call('/account/email/start', { session: a.session, email: E }); ok(t.status === 409, 'cannot switch to an email that already has an account: ' + t.status);
}
{ // change email twice, then back; delete cleans every alias
  const h = makeWorker(); const a = await login(h, E, 'iPhone');
  for (const to of ['two@example.com', 'three@example.com', E]) {
    await h.call('/account/email/start', { session: a.session, email: to }); const r = await h.call('/account/email/verify', { session: a.session, code: h.lastCode(to) });
    ok(r.body.email === to, 'changed to ' + to);
  }
  const back = await login(h, E, 'p2'); ok(back.isNew === false, 'back on the original email opens the same account');
  const two = await login(h, 'two@example.com', 'p3'); ok(two.isNew === true, 'an earlier address stays unlinked');
  ok((await h.call('/account/delete', { session: a.session, code: await rcode(h, a.session, E) })).body.deleted === true, 'delete');
}
console.log(bad ? bad + ' FAILED' : 'account-safety OK'); process.exit(bad ? 1 : 0);
