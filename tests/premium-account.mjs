// Phase 22 B7: Premium follows the account (real worker, Stripe faked). Purchases stay paused by default.
import { makeWorker, signIn, rcode } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const E = 'mom@example.com';
const real = globalThis.fetch;
let subState = { status: 'trialing', cancel: false }; let sessions = {}; let stripeCalls = [];
globalThis.fetch = async (u, o = {}) => {
  u = String(u); stripeCalls.push(u);
  const J = (b) => new Response(JSON.stringify(b), { status: 200 });
  if (u.includes('/checkout/sessions') && o.method === 'POST') { sessions.cs_1 = 1; return J({ id: 'cs_1', url: 'https://stripe.test/pay' }); }
  if (u.includes('/checkout/sessions/')) return J({ status: 'complete', customer: 'cus_1' });
  if (u.includes('/subscriptions')) return J({ data: [{ status: subState.status, cancel_at_period_end: subState.cancel, current_period_end: 1900000000, items: { data: [{ price: { recurring: { interval: 'month' } } }] } }] });
  if (u.includes('/coupons')) return J({ id: 'x' });
  return real(u, o);
};
const mk = (x = {}) => makeWorker({ STRIPE_SECRET_KEY: 'sk_test_x', PURCHASES_ENABLED: 'true', FREE_CODES: 'MOM-7K2Q-PLUM', ...x });
const CID = 'a1b2c3d4e5f6a7b8';
{ // purchases paused by default
  const h = makeWorker({ STRIPE_SECRET_KEY: 'sk_test_x' }); const s = await signIn(h, E);
  ok((await h.call('/checkout', { plan: 'month', claimId: CID + CID, session: s.session })).status === 403, 'checkout stays paused when PURCHASES_ENABLED is off');
}
{ // checkout while signed in attaches Premium to the account; a second phone sees it after sign-in
  const h = mk(); const s = await signIn(h, E);
  const c = await h.call('/checkout', { plan: 'month', claimId: CID + CID, session: s.session });
  ok(c.status === 200 && c.body.attached === true, 'signed-in checkout is attached to the account');
  const cl = await h.call('/claim', { claimId: CID + CID });
  ok(cl.body.ready && cl.body.attached && cl.body.token, 'claim returns the token and says it was attached');
  const v = await signIn(h, E, '9.9.9.9');
  ok(v.premiumToken === cl.body.token, 'second phone gets the Premium token on sign-in');
  ok((await h.call('/status', { token: v.premiumToken })).body.active === true, 'and it is active');
  // survives deleting the app: a brand-new sign-in later still has it
  const again = await signIn(h, E, '8.8.8.8'); ok(again.premiumToken === cl.body.token, 'Premium survives app deletion (it lives on the account)');
}
{ // signed-out checkout is not attached; bad session just means not attached
  const h = mk(); const a = await h.call('/checkout', { plan: 'year', claimId: 'b'.repeat(20) });
  ok(a.status === 200 && a.body.attached === false, 'signed-out checkout not attached');
  const b = await h.call('/checkout', { plan: 'year', claimId: 'c'.repeat(20), session: 'FA1.bad.bad' });
  ok(b.status === 200 && b.body.attached === false, 'bad session never blocks paying');
  const v = await signIn(h, E); ok(!v.premiumToken, 'account without a token has no Premium');
}
{ // never Premium without a valid token
  const h = mk(); const s = await signIn(h, E);
  for (const t of ['', 'UF1.x.y', 'FA1.' + s.session.split('.').slice(1).join('.'), 'garbage'])
    ok((await h.call('/account/premium', { session: s.session, token: t })).status === 400, 'refuses token ' + JSON.stringify(t.slice(0, 8)));
  ok((await h.call('/account/premium', { session: s.session, token: s.session })).status === 400, 'a session token cannot be used as a Premium token');
  const other = await signIn(h, 'dad@example.com', '4.4.4.4');
  ok((await h.call('/account/premium', { session: 'FA1.nope.nope', token: 'UF1.x.y' })).status === 401, 'needs a signed-in session');
  ok(!(await signIn(h, E, '5.5.5.5')).premiumToken, 'nothing was attached by those attempts');
  // free code works and links; revoked free code is not linked
  const r = await h.call('/redeem', { code: 'MOM-7K2Q-PLUM' });
  ok((await h.call('/account/premium', { session: s.session, token: r.body.token })).body.linked, 'free code links to the account');
  ok((await signIn(h, E, '6.6.6.6')).premiumToken === r.body.token, 'free-code Premium follows the account');
  const h2 = mk({ FREE_CODES: 'OTHER-CODE-1' }); const s2 = await signIn(h2, E);
  ok((await h2.call('/account/premium', { session: s2.session, token: r.body.token })).status === 400, 'a revoked free code is never linked');
}
{ // one account never reads another's Premium
  const h = mk(); const a = await signIn(h, E); const b = await signIn(h, 'dad@example.com', '7.7.7.7');
  const r = await h.call('/redeem', { code: 'MOM-7K2Q-PLUM' }); await h.call('/account/premium', { session: a.session, token: r.body.token });
  ok(!(await signIn(h, 'dad@example.com', '7.7.7.7')).premiumToken, 'another account has no Premium');
}
{ // delete with an active paid subscription: warned first, code not wasted, then allowed after she acknowledges
  const h = mk(); const s = await signIn(h, E);
  await h.call('/checkout', { plan: 'month', claimId: CID + CID, session: s.session }); await h.call('/claim', { claimId: CID + CID });
  subState = { status: 'active', cancel: false };
  const re = await h.call('/account/reauth', { session: s.session });
  ok(re.body.subscription?.active === true, 'reauth tells the app a paid subscription is active');
  const code = h.lastCode(E);
  const d1 = await h.call('/account/delete', { session: s.session, code });
  ok(d1.status === 409 && d1.body.error === 'subscription_active' && /Manage subscription/.test(d1.body.message), 'delete is refused with a plain explanation');
  ok((await h.call('/sync/pull', { session: s.session })).status === 200, 'account untouched after the refusal');
  const d2 = await h.call('/account/delete', { session: s.session, code, ackSubscription: true });
  ok(d2.status === 200, 'with the acknowledgement the same code still works');
  // cancelled-at-period-end: no block
  subState = { status: 'active', cancel: true };
  const h3 = mk(); const s3 = await signIn(h3, E);
  await h3.call('/checkout', { plan: 'month', claimId: CID + CID, session: s3.session }); await h3.call('/claim', { claimId: CID + CID });
  subState = { status: 'active', cancel: true };
  await h3.call('/account/reauth', { session: s3.session });
  ok((await h3.call('/account/delete', { session: s3.session, code: h3.lastCode(E) })).status === 200, 'already-cancelled subscription does not block deleting');
  // free-code accounts are never blocked
  const h4 = mk(); const s4 = await signIn(h4, E); const r = await h4.call('/redeem', { code: 'MOM-7K2Q-PLUM' });
  await h4.call('/account/premium', { session: s4.session, token: r.body.token });
  const re4 = await h4.call('/account/reauth', { session: s4.session }); ok(!re4.body.subscription, 'free code is not a paid subscription');
  ok((await h4.call('/account/delete', { session: s4.session, code: h4.lastCode(E) })).status === 200, 'free-code account deletes fine');
}
globalThis.fetch = real;
console.log(bad ? bad + ' FAILED' : 'premium-account OK'); process.exit(bad ? 1 : 0);
