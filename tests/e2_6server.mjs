// E2.6 server: friend codes against the real worker with an in-memory KV.
import { makeWorker, signIn, rcode } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const h = makeWorker();
const A = await signIn(h, 'a@example.com', '2.2.2.1'), B = await signIn(h, 'b@example.com', '2.2.2.2'), C = await signIn(h, 'c@example.com', '2.2.2.3'), K = await signIn(h, 'kid@example.com', '2.2.2.4');
const me = (s, card, ip = '3.3.3.3') => h.call('/friends/me', { session: s.session, card }, { ip });
const a = await me(A, { name: 'Ana<script>', streak: 5, level: 2, week: 3, u18: false, food: 'secret', weight: 150 });
ok(a.status === 200 && /^[A-HJ-NP-Z2-9]{6}$/.test(a.body.code), 'code is 6 safe characters');
ok((await me(A, { name: 'Ana', streak: 6 })).body.code === a.body.code, 'same code every time');
const b = await me(B, { name: 'Ben', streak: 9, level: 3, week: 2, u18: false });
const c = await me(C, { name: 'Cy', streak: 1, level: 0, week: 0, u18: false });
const k = await me(K, { name: 'Kid', streak: 2, level: 1, week: 1, u18: true });
ok((await h.call('/friends/me', { session: 'FA1.bad', card: {} })).status === 401, 'needs a real session');
ok((await h.call('/friends/add', { session: A.session, code: a.body.code })).body.error === 'self', 'cannot add yourself');
ok((await h.call('/friends/add', { session: A.session, code: 'ZZZZZZ' })).body.error === 'bad_code', 'unknown code');
ok((await h.call('/friends/add', { session: A.session, code: 'ab' })).body.error === 'bad_code', 'malformed code');
const add = await h.call('/friends/add', { session: A.session, code: b.body.code.toLowerCase().replace(/^(...)/, '$1-') });
ok(add.status === 200 && add.body.friend.name === 'Ben', 'add by code (case and dash forgiven)');
const keys = Object.keys(add.body.friend).sort().join();
ok(keys === 'cheered,code,level,name,streak,week', 'a friend sees only name, streak, level, week: ' + keys);
let la = (await h.call('/friends/list', { session: A.session }, { ip: '3.3.3.4' })).body, lb = (await h.call('/friends/list', { session: B.session }, { ip: '3.3.3.5' })).body;
ok(la.friends.length === 1 && lb.friends.length === 1 && lb.friends[0].name === 'Ana' && lb.friends[0].streak === 6, 'both lists show each other, latest card');
ok(!JSON.stringify(la).includes('secret') && !JSON.stringify(la).includes('150') && !JSON.stringify(lb).includes('script'), 'no food, weight, or markup stored');
ok((await h.call('/friends/add', { session: A.session, code: b.body.code })).status === 200 && (await h.call('/friends/list', { session: A.session })).body.friends.length === 1, 'adding twice is harmless');
// under-18 rule
ok((await h.call('/friends/add', { session: K.session, code: a.body.code })).body.error === 'age_group', 'under-18 cannot add an adult');
ok((await h.call('/friends/add', { session: A.session, code: k.body.code })).body.error === 'age_group', 'an adult cannot add an under-18');
const k2 = await signIn(h, 'kid2@example.com', '2.2.2.5'); const kk = await me(k2, { name: 'Kai', u18: true });
ok((await h.call('/friends/add', { session: K.session, code: kk.body.code })).status === 200, 'two under-18s can be friends');
// cheers
ok((await h.call('/friends/cheer', { session: A.session, code: c.body.code })).body.error === 'not_friends', 'cheer needs a friendship');
ok((await h.call('/friends/cheer', { session: A.session, code: b.body.code })).body.ok === true, 'cheer sent');
ok((await h.call('/friends/cheer', { session: A.session, code: b.body.code })).body.already === true, 'one cheer per friend per day');
lb = (await h.call('/friends/list', { session: B.session }, { ip: '3.3.3.6' })).body; la = (await h.call('/friends/list', { session: A.session }, { ip: '3.3.3.7' })).body;
ok(lb.cheersToday === 1 && la.cheersToday === 0 && la.friends[0].cheered === true && lb.friends[0].cheered === false, 'receiver counts it, sender sees it was sent');
// remove: either person can
ok((await h.call('/friends/remove', { session: B.session, code: a.body.code })).body.ok, 'remove');
ok((await h.call('/friends/list', { session: A.session }, { ip: '3.3.3.8' })).body.friends.length === 0, 'removed from both sides');
ok((await h.call('/friends/cheer', { session: A.session, code: b.body.code })).body.error === 'not_friends', 'no cheering after removal');
// age change hides, delete takes out
await h.call('/friends/add', { session: A.session, code: c.body.code });
await me(C, { name: 'Cy', u18: true });
ok((await h.call('/friends/list', { session: A.session }, { ip: '3.3.3.9' })).body.friends.length === 0, 'if age groups stop matching the friend is hidden');
await me(C, { name: 'Cy', u18: false });
// deleting an account takes it out of friends' lists and frees its code
const d = await h.call('/account/delete', { session: C.session, code: await rcode(h, C.session, 'c@example.com') });
ok(d.body.deleted === true, 'account deleted');
ok((await h.call('/friends/list', { session: A.session }, { ip: '3.3.3.10' })).body.friends.length === 0, 'deleted friend vanishes');
ok((await h.call('/friends/add', { session: A.session, code: c.body.code })).body.error === 'bad_code', 'deleted code no longer works');
// rate limit
let lim = 0; for (let i = 0; i < 25; i++) { const r = await h.call('/friends/add', { session: B.session, code: 'ZZZZZZ' }, { ip: '4.4.4.4' }); if (r.status === 429) lim++; }
ok(lim > 0, 'adding codes is rate limited');
// accounts off
const off = makeWorker({ MAIL_FROM: '', EMAIL: undefined });
ok((await off.call('/friends/me', { session: 'x', card: {} })).status === 503, 'accounts off: friends off');
console.log(bad ? 'FAILED' : 'e2_6server ok'); process.exit(bad ? 1 : 0);
