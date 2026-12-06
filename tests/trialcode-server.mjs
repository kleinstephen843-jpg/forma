// Y5b (server): 8 days free ONLY with a trial code the owner lists in TRIAL_CODES. Real worker, Stripe faked.
import { makeWorker, signIn } from './lib/worker-harness.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const posts = []; let subStatus = 'trialing';
const real = globalThis.fetch;
globalThis.fetch = async (u, o = {}) => { u = String(u); const J = (x) => new Response(JSON.stringify(x), { status: 200 });
  if (u.includes('api.stripe.com') && u.includes('/checkout/sessions') && o.method === 'POST') { posts.push(Object.fromEntries(new URLSearchParams(String(o.body)))); return J({ id: 'cs_' + posts.length, url: 'https://stripe.test/pay' }); }
  if (u.includes('/checkout/sessions/')) return J({ status: 'complete', customer: 'cus_1' });
  if (u.includes('api.stripe.com') && u.includes('/subscriptions')) return J({ data: [{ id: 'sub_1', status: subStatus, trial_end: 1900000000, metadata: { trialcode: 'LAUNCH' }, items: { data: [{ price: { recurring: { interval: 'month' } } }] } }] });
  return real(u, o); };
const mk = (extra = {}) => makeWorker({ STRIPE_SECRET_KEY: 'sk_test_x', PURCHASES_ENABLED: 'true', ...extra });
const CID = 'a'.repeat(20);

{ // unset = no codes = nobody gets a trial
  const h = mk();
  ok((await h.call('/trial/check', { code: 'LAUNCH' })).body.valid === false, 'no TRIAL_CODES: nothing is valid');
  ok((await h.call('/trial/check', {})).body.valid === false, 'empty code is not valid');
  await h.call('/checkout', { plan: 'month', claimId: CID });
  const p = posts.at(-1);
  ok(!('subscription_data[trial_period_days]' in p), 'no code: no trial days in checkout');
}
{ // valid, case, whitespace, junk list entries; never lists codes
  const h = mk({ TRIAL_CODES: ' launch , Anna,x,toolongtoolongtoolongtoolong,bad-code,' });
  const a = (await h.call('/trial/check', { code: 'LAUNCH' })).body;
  ok(a.valid === true && a.code === 'LAUNCH' && a.days === 8, 'LAUNCH valid, 8 days');
  ok((await h.call('/trial/check', { code: ' anna ' })).body.valid === true, 'case and spaces do not matter');
  for (const c of ['x', 'toolongtoolongtoolongtoolong', 'bad-code', 'ZZZ', 'LAUNC']) ok((await h.call('/trial/check', { code: c })).body.valid === false, 'invalid: ' + c);
  const r = JSON.stringify((await h.call('/trial/check', { code: 'ZZZ' })).body);
  ok(!/LAUNCH|ANNA/.test(r), 'an answer never lists codes');
  ok((await h.call('/trial/check', { code: { a: 1 } })).body.valid === false, 'object code is just invalid');
}
{ // rate limit per IP
  const h = mk({ TRIAL_CODES: 'LAUNCH' }); let last;
  for (let i = 0; i < 31; i++) last = await h.call('/trial/check', { code: 'GUESS' + i }, { ip: '9.9.9.9' });
  ok(last.status === 429, 'the 31st guess in 10 minutes is slowed down');
  ok((await h.call('/trial/check', { code: 'LAUNCH' }, { ip: '8.8.8.8' })).status === 200, 'another connection is not affected');
}
{ // checkout with a code: trial days, metadata, claim counts once, stats
  const h = mk({ TRIAL_CODES: 'LAUNCH,ANNA', STATS_TOKEN: 's'.repeat(20) });
  const c = await h.call('/checkout', { plan: 'year', claimId: CID, code: 'launch' });
  const p = posts.at(-1);
  ok(c.status === 200 && p['subscription_data[trial_period_days]'] === '8', 'valid code: 8-day trial sent to Stripe');
  ok(p['subscription_data[metadata][trialcode]'] === 'LAUNCH' && p['subscription_data[metadata][app]'] === 'forma', 'code saved on the subscription metadata');
  await h.call('/claim', { claimId: CID }); await h.call('/claim', { claimId: CID });
  const st = (await h.call('/stats', { token: 's'.repeat(20), days: 3 })).body;
  const day = new Date().toISOString().slice(0, 10);
  ok(st.trialCodes?.LAUNCH?.[day]?.trials === 1, 'trial counted once even if claim is asked twice');
  // first payment is noticed through status
  subStatus = 'trialing'; const tok = (await h.call('/claim', { claimId: CID })).body.token;
  await h.call('/status', { token: tok });
  ok(!(await h.call('/stats', { token: 's'.repeat(20) })).body.trialCodes.LAUNCH[day].paid, 'still trialing: not paid yet');
  subStatus = 'active'; h.kv.expireAll('sub:');
  await h.call('/status', { token: tok }); h.kv.expireAll('sub:'); await h.call('/status', { token: tok });
  ok((await h.call('/stats', { token: 's'.repeat(20) })).body.trialCodes.LAUNCH[day].paid === 1, 'first payment counted once');
  { const mo = new Date().toISOString().slice(0, 7), b = (await h.call('/stats', { token: 's'.repeat(20), codesOnly: true })).body;
    ok(b.trialMonths?.LAUNCH?.[mo]?.trials === 1 && b.trialMonths.LAUNCH[mo].paid === 1, 'month totals per code (P3)');
    ok(Object.keys(b.days).length === 0 && b.trialCodes.LAUNCH, 'codesOnly skips the sign-up counts');
    ok(h.kv.keys().filter((k) => k.startsWith('tm:')).every((k) => /^tm:\d{4}-\d\d:[A-Z0-9]{3,20}:(trials|paid)$/.test(k)), 'month keys hold only month, code and kind'); }
  ok(h.kv.keys().filter((k) => k.startsWith('tc:') || k === 'tcseen').every((k) => /^tc:\d{4}-\d\d-\d\d:[A-Z0-9]{3,20}:(trials|paid)$|^tcseen$/.test(k)), 'count keys hold only day, code and kind: no personal data');
  subStatus = 'trialing';
  // removed code: checkout refuses with a plain message and the app can still subscribe without
  delete h.env.TRIAL_CODES; h.env.TRIAL_CODES = 'ANNA';
  const gone = await h.call('/checkout', { plan: 'month', claimId: 'b'.repeat(20), code: 'LAUNCH' });
  ok(gone.status === 400 && gone.body.error === 'bad_trial_code', 'a removed code is refused at checkout');
  const n = posts.length; const plain = await h.call('/checkout', { plan: 'month', claimId: 'c'.repeat(20) });
  ok(plain.status === 200 && !('subscription_data[trial_period_days]' in posts[n]), 'no code = no trial, still allowed to subscribe');
}
{ // one trial per account
  const h = mk({ TRIAL_CODES: 'LAUNCH' }); const s = await signIn(h, 'mom@example.com');
  await h.call('/checkout', { plan: 'month', claimId: CID, code: 'LAUNCH', session: s.session });
  const cl = await h.call('/claim', { claimId: CID });
  ok(cl.body.attached === true, 'claim attached to the account');
  const again = await h.call('/checkout', { plan: 'month', claimId: 'd'.repeat(20), code: 'LAUNCH', session: s.session });
  ok(again.status === 409 && again.body.error === 'trial_used', 'second trial on the same account is refused');
  const n = posts.length; const paid = await h.call('/checkout', { plan: 'month', claimId: 'e'.repeat(20), session: s.session });
  ok(paid.status === 200 && !('subscription_data[trial_period_days]' in posts[n]), 'the same account can still subscribe without a trial');
}
{ // purchases paused: nothing changes
  const h = mk({ TRIAL_CODES: 'LAUNCH', PURCHASES_ENABLED: 'false' });
  ok((await h.call('/checkout', { plan: 'month', claimId: CID, code: 'LAUNCH' })).status === 403, 'purchases paused still wins');
}
console.log(bad ? bad + ' FAILED' : 'trialcode-server ok'); process.exit(bad ? 1 : 0);
