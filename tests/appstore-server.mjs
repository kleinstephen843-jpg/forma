// Y4: App Store purchases on the server. Real worker code, a fake Apple that signs with its own made-up certificate chain.
import { makeWorker, signIn } from './lib/worker-harness.mjs';
import { makeApple } from './lib/fake-apple.mjs';
import { readFileSync } from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const A = makeApple(), EVIL = makeApple();
const BUNDLE = 'com.example.forma';
const mk = (x = {}) => makeWorker({ ANTHROPIC_API_KEY: 'k', APPSTORE_ENABLED: 'true', APPSTORE_BUNDLE_ID: BUNDLE, APPLE_ROOT_SHA256: A.rootSha, APPSTORE_PRODUCT_IDS: 'forma.premium.month,forma.premium.year', ...x });
const day = 864e5;
const tx = (o = {}) => ({ bundleId: BUNDLE, productId: 'forma.premium.month', originalTransactionId: '1000000111', transactionId: '1000000222', type: 'Auto-Renewable Subscription', environment: 'Sandbox', expiresDate: Date.now() + 30 * day, signedDate: Date.now(), ...o });
const note = (type, t, extra = {}, sub, id) => ({ signedPayload: A.jws({ notificationType: type, subtype: sub, notificationUUID: id || Math.random().toString(16).slice(2), signedDate: Date.now(), data: { bundleId: BUNDLE, environment: 'Sandbox', signedTransactionInfo: A.jws(t), ...(extra.renewal ? { signedRenewalInfo: A.jws(extra.renewal) } : {}) } }) });
const notify = (h, body, raw) => h.call('/appstore/notify', body, { origin: 'https://apple.example', ...(raw ? { raw } : {}) });

{ // switch OFF (default) = the routes do not exist
  const h = makeWorker({ APPLE_ROOT_SHA256: A.rootSha, APPSTORE_BUNDLE_ID: BUNDLE });
  ok((await h.call('/appstore/config', {})).body.enabled === false, 'config off');
  ok((await h.call('/appstore/verify', { transaction: A.jws(tx()) })).status === 404, 'verify 404 when off');
  ok((await notify(h, note('DID_RENEW', tx()))).status === 404, 'notify 404 when off');
  ok((await mk({ APPSTORE_BUNDLE_ID: '' }).call('/appstore/config', {})).body.enabled === false, 'no bundle id = off');
}
const h = mk(); { const c = h.call; let n = 0; h.call = (p, b, o = {}) => c(p, b, { ip: '10.0.0.' + (n++ % 250), ...o }); }   // a new address each call: the per-address limit is tested below
ok((await h.call('/appstore/config', {})).body.enabled === true && (await h.call('/appstore/config', {})).body.productIds.length === 2, 'config on');
// a good purchase
const v = await h.call('/appstore/verify', { transaction: A.jws(tx()) });
ok(v.status === 200 && v.body.active && v.body.token && v.body.plan === 'month', 'good purchase: ' + JSON.stringify(v));
const token = v.body.token;
ok((await h.call('/status', { token })).body.active === true, '/status says active');
ok((await h.call('/portal', { token })).body.error === 'apple_subscription', 'portal points to iPhone settings');
// the member can use an AI route (reaches the spend guard and is counted under its own name)
const g = await h.call('/ask', { token, question: 'hello' }); ok(g.status !== 402, 'member passes the Premium gate: ' + g.status);
ok(h.kv.keys().some((k) => k.startsWith('spend:') && k.endsWith(':as:1000000111')), 'spend counted under its own id');

// bad purchases
const bads = {
  'wrong app': tx({ bundleId: 'com.other.app' }), 'other product': tx({ productId: 'x.y' }), 'not a subscription': tx({ type: 'Consumable' }),
  'bad id': tx({ originalTransactionId: 'abc' }), 'no end': tx({ expiresDate: undefined }), 'bad environment': tx({ environment: 'Xcode' }),
};
for (const [n, t] of Object.entries(bads)) ok((await h.call('/appstore/verify', { transaction: A.jws(t) })).status === 400, n + ' refused');
ok((await h.call('/appstore/verify', { transaction: EVIL.jws(tx()) })).status === 400, 'a chain that does not end at the pinned root is refused');
ok((await h.call('/appstore/verify', { transaction: A.jws(tx(), { alg: 'HS256' }) })).status === 400, 'wrong alg refused');
ok((await h.call('/appstore/verify', { transaction: A.jws(tx(), { x5c: [A.leaf.der, A.root.der].map((d) => d.toString('base64')) }) })).status === 400, 'chain with the middle certificate missing refused');
{ const j = A.jws(tx()).split('.'); const body = Buffer.from(JSON.stringify(tx({ originalTransactionId: '999' }))).toString('base64url');
  ok((await h.call('/appstore/verify', { transaction: j[0] + '.' + body + '.' + j[2] })).status === 400, 'a changed payload fails the signature'); }
for (const t of [undefined, '', 'a.b', 'a.b.c', 12, {}]) ok((await h.call('/appstore/verify', { transaction: t })).status === 400, 'junk refused ' + JSON.stringify(t));
{ const X = makeApple({ leaf: { to: Date.now() - 1000, from: Date.now() - 9 * day } }); const hx = mk({ APPLE_ROOT_SHA256: X.rootSha });
  ok((await hx.call('/appstore/verify', { transaction: X.jws(tx()) })).status === 400, 'an expired certificate is refused'); }
{ const X = makeApple({ leaf: { ext: undefined } }); const hx = mk({ APPLE_ROOT_SHA256: X.rootSha });
  ok((await hx.call('/appstore/verify', { transaction: X.jws(tx()) })).status === 400, 'a leaf without Apple\'s marker is refused'); }
ok(!(await h.call('/appstore/verify', { transaction: A.jws(tx({ bundleId: 'x' })) })).raw, 'no secrets in errors');

// ended subscription
const old = await h.call('/appstore/verify', { transaction: A.jws(tx({ originalTransactionId: '2000000001', expiresDate: Date.now() - day })) });
ok(old.status === 200 && old.body.active === false && old.body.status === 'expired', 'an ended subscription is not Premium');
ok((await h.call('/ask', { token: old.body.token, question: 'hello' })).status === 402, 'ended = no AI');

// notifications: no Origin needed, signature is the proof
ok((await notify(h, note('DID_RENEW', tx({ expiresDate: Date.now() + 60 * day })))).status === 200, 'renewal accepted');
ok((await h.call('/status', { token })).body.renews > Date.now() + 50 * day, 'renewal moved the end date');
ok((await notify(h, { signedPayload: EVIL.jws({ notificationType: 'DID_RENEW' }) })).status === 400, 'a forged notice is refused');
ok((await notify(h, {}, 'not json')).status === 400, 'junk notice refused');
{ const r = await notify(h, note('DID_CHANGE_RENEWAL_STATUS', tx(), { renewal: { autoRenewStatus: 0 } })); ok(r.status === 200, 'renewal off ok');
  ok((await h.call('/status', { token })).body.cancelAtPeriodEnd === true, 'cancel at period end shown'); }
{ const id = 'dupe-1'; await notify(h, note('DID_RENEW', tx(), {}, undefined, id)); const r = await notify(h, note('DID_RENEW', tx(), {}, undefined, id)); ok(r.body.repeat === true, 'the same notice twice is ignored'); }
ok((await notify(h, note('TEST', tx()))).status === 200, 'TEST ok');
ok((await notify(h, note('CONSUMPTION_REQUEST', tx()))).body.ignored, 'unknown types are ignored politely');
ok((await notify(h, note('REFUND', tx({ revocationDate: Date.now() })))).status === 200 && (await h.call('/status', { token })).body.active === false, 'refund ends Premium');
ok((await h.call('/appstore/verify', { transaction: A.jws(tx({ expiresDate: Date.now() + 90 * day })) })).body.active === false, 'an old receipt cannot bring a refunded one back');
ok((await notify(h, note('REFUND_REVERSED', tx()))).status === 200 && (await h.call('/status', { token })).body.active === true, 'refund reversed brings it back');
ok((await notify(h, note('EXPIRED', tx(), {}, 'VOLUNTARY'))).status === 200 && (await h.call('/status', { token })).body.active === false, 'expired ends Premium');
{ const t2 = tx({ originalTransactionId: '3000000003', expiresDate: Date.now() - day }); const r = await h.call('/appstore/verify', { transaction: A.jws(t2) });
  await notify(h, note('DID_FAIL_TO_RENEW', t2, {}, 'GRACE_PERIOD'));
  ok((await h.call('/status', { token: r.body.token })).body.active === true, 'grace period keeps Premium for a while'); }
{ const t3 = tx({ originalTransactionId: '4000000004' }); await h.call('/appstore/verify', { transaction: A.jws(t3) }); const f = await notify(h, note('DID_RENEW', t3, {}, undefined, 'a')); ok(f.status === 200, 'ok');
  const stale = { signedPayload: A.jws({ notificationType: 'EXPIRED', notificationUUID: 'old1', signedDate: Date.now() - 5 * day, data: { bundleId: BUNDLE, environment: 'Sandbox', signedTransactionInfo: A.jws(t3) } }) };
  ok((await notify(h, stale)).body.stale === true, 'a late old notice is ignored'); }
ok((await notify(h, { signedPayload: A.jws({ notificationType: 'DID_RENEW', notificationUUID: 'z', data: { bundleId: 'other', signedTransactionInfo: A.jws(tx()) } }) })).status === 400, 'a notice for another app is refused');

// Premium follows the account
{ const hs = mk(); const s = await signIn(hs, 'a@example.com');
  const r = await hs.call('/appstore/verify', { transaction: A.jws(tx()), session: s.session }); ok(r.body.attached === true, 'attached to the account');
  const s2 = await signIn(hs, 'a@example.com', '2.2.2.2'); const sync = await hs.call('/sync/pull', { session: s2.session }); ok(sync.status === 200, 'sync ok');
  const del = await hs.call('/account/reauth', { session: s.session }); ok(del.status === 200, 'reauth');
  const d = await hs.call('/account/delete', { session: s.session, code: hs.lastCode('a@example.com') });
  ok(d.status === 409 && /iPhone/.test(d.body.message), 'delete warns the Apple subscription is not cancelled: ' + d.status);
  // an account that already has working Premium is left alone
  const r2 = await hs.call('/appstore/verify', { transaction: A.jws(tx({ originalTransactionId: '5000000005' })), session: s.session }); ok(r2.body.attached === false, 'already Premium: not replaced');
  ok((await hs.call('/appstore/verify', { transaction: A.jws(tx()), session: 'bad' })).status === 401, 'bad session refused');
}
{ const hl = mk(); let last; for (let i = 0; i < 22; i++) last = await hl.call('/appstore/verify', { transaction: 'x' }); ok(last.status === 429, 'one address cannot hammer the check: ' + last.status); }
// free-code and Stripe tokens still behave
{ const hf = mk({ FREE_CODES: 'MOM-7K2Q-PLUM' }); const m = (await hf.call('/redeem', { code: 'MOM-7K2Q-PLUM' })).body; ok(m.active, 'free code unchanged'); }
// a worker that cannot fetch anything from Apple: nothing in the worker calls out
const src = readFileSync(new URL('../server/worker.js', import.meta.url), 'utf8');
ok(!/fetch\([^)]*apple\.com/i.test(src), 'no calls out to Apple needed, so no key to leak');
ok(/APPSTORE_ENABLED/.test(src), 'switch documented in the worker');
console.log(bad ? bad + ' FAILED' : 'appstore-server ok'); process.exit(bad ? 1 : 0);
