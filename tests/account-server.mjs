// Account server tests against the real worker code (server/worker.js) with an in-memory KV.
import { makeWorker, signIn, rcode } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const E = 'mom@example.com';

{ // accounts off until mail is configured
  const h = makeWorker({ MAIL_FROM: '', EMAIL: undefined });
  ok((await h.call('/auth/config')).body.enabled === false, 'config off without mail');
  ok((await h.call('/auth/start', { email: E })).status === 503, 'start refused when off');
  const on = makeWorker(); ok((await on.call('/auth/config')).body.enabled === true, 'config on with mail');
}
{ // origin and method guards
  const h = makeWorker();
  ok((await h.call('/auth/config', {}, { origin: 'https://evil.test' })).status === 403, 'other origin refused');
  ok((await h.call('/auth/start', null, { raw: 'not json' })).status === 400, 'bad json');
}
{ // happy path: start -> code emailed -> verify -> session; code is single-use; email case-insensitive
  const h = makeWorker();
  ok((await h.call('/auth/start', { email: 'nope' })).body.error === 'bad_email', 'bad email');
  ok((await h.call('/auth/start', { email: ' Mom@Example.com ' })).body.sent === true, 'start ok');
  ok(h.sent.length === 1 && /^\d{6} is your Kindstart/.test(h.sent[0].subject), 'code emailed');
  const code = h.lastCode(E);
  ok(!JSON.stringify([...h.kv._m.values()]).includes(code), 'code never stored in plain text');
  const v = await h.call('/auth/verify', { email: E, code: code.slice(0, 3) + ' ' + code.slice(3) });
  ok(v.status === 200 && v.body.isNew === true && v.body.session.startsWith('FA1.'), 'verify gives FA1 session (spaces ok)');
  ok((await h.call('/auth/verify', { email: E, code })).body.error === 'code_expired', 'code is single use');
  await h.call('/auth/start', { email: E }); const v2 = await h.call('/auth/verify', { email: E, code: h.lastCode(E) });
  ok(v2.body.isNew === false, 'second sign-in is the same account');
}
{ // wrong code 5 times locks; the real code then fails too
  const h = makeWorker(); await h.call('/auth/start', { email: E }); const code = h.lastCode(E);
  const wrong = code === '000000' ? '111111' : '000000';
  let last; for (let i = 0; i < 5; i++) last = await h.call('/auth/verify', { email: E, code: wrong });
  ok(last.body.error === 'bad_code' && /Too many/.test(last.body.message), '5th wrong try says locked');
  ok((await h.call('/auth/verify', { email: E, code })).body.error === 'code_expired', 'correct code refused after lock');
  await h.call('/auth/start', { email: E }); ok((await h.call('/auth/verify', { email: E, code: h.lastCode(E) })).status === 200, 'new code works');
  ok((await h.call('/auth/verify', { email: E, code: '12' })).body.error !== undefined, 'short code rejected');
}
{ // expired code
  const h = makeWorker(); await h.call('/auth/start', { email: E }); const code = h.lastCode(E);
  h.kv.expireAll('otp:'); ok((await h.call('/auth/verify', { email: E, code })).body.error === 'code_expired', 'expired code');
}
{ // rate limits: per email 5/hour, per IP 20/hour
  const h = makeWorker(); let r;
  for (let i = 0; i < 5; i++) r = await h.call('/auth/start', { email: E });
  ok(r.status === 200, '5 per email ok'); ok((await h.call('/auth/start', { email: E })).status === 429, '6th per email blocked');
  ok((await h.call('/auth/start', { email: 'other@example.com' })).status === 200, 'other email unaffected');
  const g = makeWorker(); let c = 0, blocked = 0;
  for (let i = 0; i < 22; i++) { const x = await g.call('/auth/start', { email: `u${i}@example.com` }, { ip: '9.9.9.9' }); if (x.status === 200) c++; if (x.status === 429) blocked++; }
  ok(c === 20 && blocked === 2, 'IP limit 20 per hour (got ' + c + '/' + blocked + ')');
  ok((await g.call('/auth/start', { email: 'z@example.com' }, { ip: '8.8.8.8' })).status === 200, 'other IP unaffected');
}
{ // push / pull / conflict; sessions are per account; tampering; size
  const h = makeWorker(); const a = await signIn(h, E); const b = await signIn(h, 'dad@example.com');
  ok(a.updatedAt === 0, 'new account has nothing');
  ok((await h.call('/sync/pull', { session: a.session })).body.data === null, 'pull empty');
  const p1 = await h.call('/sync/push', { session: a.session, data: { v: 1, diary: [1] }, base: 0 });
  ok(p1.status === 200 && p1.body.updatedAt > 0, 'push ok');
  const pull = await h.call('/sync/pull', { session: a.session }); ok(pull.body.data.diary[0] === 1, 'pull returns pushed data');
  ok((await h.call('/sync/pull', { session: a.session, since: p1.body.updatedAt })).body.same === true, 'since = same');
  ok((await h.call('/sync/pull', { session: b.session })).body.data === null, 'other account sees nothing');
  const c = await h.call('/sync/push', { session: a.session, data: { v: 2 }, base: 0 });
  ok(c.body.conflict === true && c.body.updatedAt === p1.body.updatedAt, 'stale base conflicts');
  ok((await h.call('/sync/pull', { session: a.session })).body.data.v === 1, 'conflict did not overwrite');
  await new Promise((r) => setTimeout(r, 3));
  ok((await h.call('/sync/push', { session: a.session, data: { v: 3 }, base: p1.body.updatedAt })).body.updatedAt > p1.body.updatedAt, 'push with right base');
  ok((await h.call('/sync/push', { session: a.session, data: { v: 4 }, base: 0, force: true })).status === 200, 'force overrides');
  ok((await h.call('/sync/push', { session: a.session, data: [1], base: 0, force: true })).status === 400, 'array refused');
  ok((await h.call('/sync/push', { session: a.session, data: null })).status === 400, 'null refused');
  ok((await h.call('/sync/push', { session: a.session, data: { x: 'y'.repeat(3_100_000) }, force: true })).status === 413, 'too big refused');
  // tampering
  const [pre, body, sig] = a.session.split('.');
  const forged = JSON.parse(Buffer.from(body, 'base64url').toString()); forged.a = (await signIn(h, 'dad@example.com')).session && JSON.parse(Buffer.from(b.session.split('.')[1], 'base64url').toString()).a;
  const forgedTok = pre + '.' + Buffer.from(JSON.stringify(forged)).toString('base64url') + '.' + sig;
  for (const [name, tok] of [['forged payload', forgedTok], ['bad signature', pre + '.' + body + '.' + sig.slice(0, -2) + 'AA'], ['empty', ''], ['garbage', 'x.y.z'], ['two parts', pre + '.' + body], ['undefined', undefined], ['object', {}]]) {
    const r = await h.call('/sync/pull', { session: tok }); ok(r.status === 401 || r.status === 500 && false, name + ' refused (' + r.status + ')');
    ok((await h.call('/sync/push', { session: tok, data: { hack: 1 }, force: true })).status === 401, name + ' cannot push');
  }
  ok((await h.call('/sync/pull', { session: b.session })).body.data === null, 'b data untouched by forged pushes');
  // old session (more than a year)
  const old = makeWorker(); const o = await signIn(old, E); const dec = JSON.parse(Buffer.from(o.session.split('.')[1], 'base64url').toString());
  ok(dec.a && dec.iat, 'session carries account id and time');
}
{ // UF1 and FA1 can never be swapped
  const h = makeWorker(); const a = await signIn(h, E);
  ok((await h.call('/account/premium', { session: a.session, token: a.session })).body.error === 'bad_code', 'session is not a Premium token');
  const body = a.session.split('.')[1], sig = a.session.split('.')[2];
  ok((await h.call('/account/premium', { session: a.session, token: 'UF1.' + body + '.' + sig })).body.error === 'bad_code', 'FA1 relabelled UF1 refused');
  // a real UF1 token via the free-code route
  const f = makeWorker({ FREE_CODES: 'GIFT123' }); const fa = await signIn(f, E);
  const red = await f.call('/redeem', { code: 'GIFT123' });
  const uf = red.body.token || red.body.premiumToken; ok(typeof uf === 'string' && uf.startsWith('UF1.'), 'free code gives UF1 (' + JSON.stringify(red.body).slice(0, 80) + ')');
  ok((await f.call('/sync/pull', { session: uf })).status === 401, 'UF1 cannot be a session');
  const [, ub, us] = uf.split('.'); ok((await f.call('/sync/pull', { session: 'FA1.' + ub + '.' + us })).status === 401, 'UF1 relabelled FA1 refused');
  ok((await f.call('/account/premium', { session: fa.session, token: uf })).body.linked === true, 'real Premium links');
  const again = await signIn(f, E); ok(again.premiumToken === uf, 'sign-in on a new phone returns Premium');
  ok((await f.call('/status', { token: fa.session })).body.active !== true, 'session is not Premium access');
}
{ // delete wipes everything; old sessions stay dead even if the same email signs up again
  const h = makeWorker(); const a = await signIn(h, E);
  await h.call('/sync/push', { session: a.session, data: { v: 1 }, base: 0 });
  ok((await h.call('/account/delete', { session: a.session, code: await rcode(h, a.session, E) })).body.deleted === true, 'delete ok');
  ok(!h.kv.keys().some((k) => /^(acct|data|otp):/.test(k)), 'no account, data or code left in storage: ' + h.kv.keys().join(','));
  ok((await h.call('/sync/pull', { session: a.session })).status === 401, 'old session dead after delete');
  await new Promise((r) => setTimeout(r, 3));
  const re = await signIn(h, E); ok(re.isNew === true && re.updatedAt === 0, 're-signup starts empty');
  ok((await h.call('/sync/pull', { session: a.session })).status === 401, 'pre-delete session still dead after re-signup');
  ok((await h.call('/sync/pull', { session: re.session })).status === 200, 'new session works');
}
{ // secret missing -> clean failure, no data
  const h = makeWorker({ TOKEN_SECRET: 'short' }); const ce = console.error; console.error = () => {}; ok((await h.call('/auth/start', { email: E })).status === 500, 'short secret fails closed'); console.error = ce;
}
console.log(bad ? bad + ' FAILED' : 'account-server PASS'); process.exit(bad ? 1 : 0);
