// Phase 22 B6b: phone-number verification (flag, provider adapter, fake sender, abuse brakes). Email must always work on its own.
import { makeWorker, signIn } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const E = 'mom@example.com';
const mk = (extra = {}) => { const texts = []; const h = makeWorker({ PHONE_VERIFY_ENABLED: 'true', SMS: { async send(m) { texts.push(m); } }, ...extra }); h.texts = texts; return h; };
const code = (h) => /^(\d{6}) is your Kindstart/.exec(h.texts.at(-1).body)[1];
{ // off by default: email still works, config says no phone
  const h = makeWorker(); const s = await signIn(h, E);
  ok(s.session, 'email sign-in works with phone off');
  ok((await h.call('/auth/config')).body.phone === false, 'config: phone false by default');
  ok((await h.call('/account/phone/start', { session: s.session, phone: '(415) 867-5309' })).status === 503, 'phone start refused while off');
  const h2 = makeWorker({ PHONE_VERIFY_ENABLED: 'true' }); // flag but no provider
  ok((await h2.call('/auth/config')).body.phone === false, 'flag without a provider stays off');
}
{ // happy path
  const h = mk(); const s = await signIn(h, E);
  ok((await h.call('/auth/config')).body.phone === true, 'config: phone true when on');
  const st = await h.call('/account/phone/start', { session: s.session, phone: '(415) 867-5309' });
  ok(st.status === 200 && h.texts.length === 1 && h.texts[0].to === '+14158675309', 'text goes to the normalised +1 number');
  ok(!h.kv.keys().some((k) => k.includes('4158675309')), 'the number is never stored in the clear');
  ok((await h.call('/account/phone/verify', { session: s.session, code: '000000' })).status === 400, 'wrong code refused');
  const v = await h.call('/account/phone/verify', { session: s.session, code: code(h) });
  ok(v.status === 200 && v.body.last2 === '09', 'right code verifies');
  const a = JSON.parse(await h.kv.get('acct:' + h.kv.keys().find((k) => k.startsWith('acct:')).slice(5)));
  ok(a.phone && a.phone.last2 === '09' && !JSON.stringify(a).includes('4158675309'), 'only a hash and last 2 digits kept');
  // another account cannot claim the same number
  const s2 = await signIn(h, 'dad@example.com', '3.3.3.3');
  const st2 = await h.call('/account/phone/start', { session: s2.session, phone: '415-867-5309' }, { ip: '3.3.3.3' });
  ok(st2.status === 409, 'a number belongs to one account');
  // remove, then the other account can use it
  ok((await h.call('/account/phone/remove', { session: s.session })).body.removed, 'remove works');
  ok((await h.call('/account/phone/start', { session: s2.session, phone: '415-867-5309' }, { ip: '3.3.3.3' })).status === 200, 'free after removal');
}
{ // bad numbers cost nothing
  const h = mk(); const s = await signIn(h, E);
  for (const p of ['123', '+44 20 7946 0958', '000-000-0000', '555-555-5555', '(415) 555-0100', '1111111111', 'abc', '', '(115) 867-5309'])
    ok((await h.call('/account/phone/start', { session: s.session, phone: p })).status === 400, 'rejects ' + JSON.stringify(p));
  ok(h.texts.length === 0, 'no text was sent for any bad number');
  ok((await h.call('/account/phone/start', { session: 'FA1.x.y', phone: '4158675309' })).status === 401, 'needs a real session');
}
{ // abuse brakes
  const h = mk(); const s = await signIn(h, E);
  for (let i = 0; i < 3; i++) await h.call('/account/phone/start', { session: s.session, phone: '4158675309' });
  ok((await h.call('/account/phone/start', { session: s.session, phone: '4158675309' })).status === 429, 'a 4th text to one number in a day is refused');
  ok(h.texts.length === 3, 'only 3 texts went out');
  const g = mk({ SMS_DAILY_CAP: '2' }); const t = await signIn(g, E);
  await g.call('/account/phone/start', { session: t.session, phone: '4158675309' });
  await g.call('/account/phone/start', { session: t.session, phone: '4158675310' });
  ok((await g.call('/account/phone/start', { session: t.session, phone: '4158675311' })).status === 429, 'daily cap on total texts stops SMS pumping');
  const w = mk(); const u = await signIn(w, E);
  let blocked = 0; for (let i = 0; i < 8; i++) if ((await w.call('/account/phone/start', { session: u.session, phone: '41586753' + (20 + i) })).status === 429) blocked++;
  ok(blocked >= 3, 'per-account brake after 5 texts an hour');
}
{ // five wrong codes lock; delete frees the number; provider failure is a plain message
  const h = mk(); const s = await signIn(h, E);
  await h.call('/account/phone/start', { session: s.session, phone: '4158675309' }); const good = code(h);
  for (let i = 0; i < 5; i++) await h.call('/account/phone/verify', { session: s.session, code: '111111' === good ? '222222' : '111111' });
  ok((await h.call('/account/phone/verify', { session: s.session, code: good })).status === 400, 'five wrong tries throw the code away');
  const f = mk({ SMS: { async send() { throw new Error('boom'); } } }); const t = await signIn(f, E);
  const r = await f.call('/account/phone/start', { session: t.session, phone: '4158675309' });
  ok(r.status === 502, 'a provider failure is an error, not a crash: ' + r.status);
}
{ // Twilio adapter shape (fetch faked): basic auth, form body, never logs the token
  const h = makeWorker({ PHONE_VERIFY_ENABLED: 'true', TWILIO_ACCOUNT_SID: 'ACtest', TWILIO_AUTH_TOKEN: 'tok', SMS_FROM: '+15005550006' });
  const s = await signIn(h, E); const real = globalThis.fetch; let seen;
  globalThis.fetch = async (u, o) => { seen = { u: String(u), o }; return new Response('{}', { status: 201 }); };
  const r = await h.call('/account/phone/start', { session: s.session, phone: '4158675309' }); globalThis.fetch = real;
  ok(r.status === 200 && /api\.twilio\.com.*ACtest.*Messages\.json/.test(seen.u), 'twilio url');
  ok(seen.o.headers.Authorization.startsWith('Basic ') && String(seen.o.body).includes('To=%2B14158675309'), 'twilio auth and body');
}
{ // account delete frees the number
  const h = mk(); const s = await signIn(h, E);
  await h.call('/account/phone/start', { session: s.session, phone: '4158675309' }); await h.call('/account/phone/verify', { session: s.session, code: code(h) });
  await h.call('/account/reauth', { session: s.session }); const rc = h.lastCode(E);
  ok((await h.call('/account/delete', { session: s.session, code: rc })).status === 200, 'delete ok');
  ok(!h.kv.keys().some((k) => k.startsWith('phone:')), 'phone index gone with the account');
}
console.log(bad ? bad + ' FAILED' : 'phone-server OK'); process.exit(bad ? 1 : 0);
