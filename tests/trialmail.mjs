// Y5c: Stripe's trial_will_end event -> one plain Kindstart email. Real worker, Stripe faked, signed events made here.
import { makeWorker } from './lib/worker-harness.mjs';
import worker from '../server/worker.js';
import { createHmac } from 'node:crypto';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const SECRET = 'whsec_' + 'k'.repeat(24);
let custEmail = 'mom@example.test', custCalls = 0, failMail = false;
const real = globalThis.fetch;
globalThis.fetch = async (u, o = {}) => { u = String(u);
  if (u.includes('api.stripe.com') && u.includes('/customers/')) { custCalls++; return new Response(JSON.stringify({ id: 'cus_1', email: custEmail }), { status: 200 }); }
  return real(u, o); };
const evt = (o = {}) => JSON.stringify({ id: 'evt_' + Math.random(), type: 'customer.subscription.trial_will_end', data: { object: { id: 'sub_1', customer: 'cus_1', trial_end: Math.floor(Date.UTC(2027, 0, 9, 12) / 1000), items: { data: [{ price: { recurring: { interval: 'month' } } }] }, ...o } } });
const sign = (raw, t = Math.floor(Date.now() / 1000), secret = SECRET) => `t=${t},v1=${createHmac('sha256', secret).update(t + '.' + raw).digest('hex')}`;
const hook = async (h, raw, sig, extra = {}) => {
  const res = await worker.fetch(new Request('https://worker.example.test/stripe/webhook', { method: 'POST', headers: { 'Stripe-Signature': sig, ...extra }, body: raw }), h.env);
  return { status: res.status, body: await res.json().catch(() => null) };
};
const on = { TRIAL_EMAIL_ENABLED: 'true', STRIPE_WEBHOOK_SECRET: SECRET, STRIPE_SECRET_KEY: 'sk_test_x' };

{ // switch off (default) or secret missing: the route does not exist
  for (const extra of [{ STRIPE_WEBHOOK_SECRET: SECRET }, { TRIAL_EMAIL_ENABLED: 'true' }, { TRIAL_EMAIL_ENABLED: 'false', STRIPE_WEBHOOK_SECRET: SECRET }, {}]) {
    const h = makeWorker({ STRIPE_SECRET_KEY: 'sk_test_x', ...extra }); const raw = evt();
    const r = await hook(h, raw, sign(raw));
    ok(r.status === 404 && h.sent.length === 0, 'off: 404 and no email ' + JSON.stringify(extra));
  }
}
{ // on: valid signed event sends exactly one plain email, with the date and the price
  const h = makeWorker(on); const raw = evt();
  const r = await hook(h, raw, sign(raw));
  ok(r.status === 200 && r.body.sent === true, 'signed event accepted');
  ok(h.sent.length === 1 && h.sent[0].to === 'mom@example.test', 'one email to the customer');
  const m = h.sent[0] || {};
  ok(/January 9/.test(m.subject + m.text), 'says the trial end date');
  ok(/\$8\.28 a month/.test(m.text), 'says what will be charged');
  ok(/Manage subscription/.test(m.text) && /cancel/i.test(m.text), 'says how to cancel');
  ok(!/guarantee|cure|treat|diagnos/i.test(m.text), 'no medical wording');
  // Stripe sends it twice: still one email
  const again = await hook(h, raw, sign(raw));
  ok(again.body.repeat === true && h.sent.length === 1, 'a repeated event does not send a second email');
  ok(!h.kv.keys().some((k) => k.includes('mom@')), 'email address is not stored');
}
{ // yearly plan price
  const h = makeWorker(on); const raw = evt({ id: 'sub_y', items: { data: [{ price: { recurring: { interval: 'year' } } }] } });
  await hook(h, raw, sign(raw));
  ok(/\$65\.98 a year/.test(h.sent[0]?.text || ''), 'yearly price named');
}
{ // bad signatures
  const h = makeWorker(on); const raw = evt();
  ok((await hook(h, raw, 't=1,v1=abc')).status === 400, 'garbage signature refused');
  ok((await hook(h, raw, sign(raw, undefined, 'whsec_other'))).status === 400, 'wrong secret refused');
  ok((await hook(h, raw + ' ', sign(raw))).status === 400, 'changed body refused');
  ok((await hook(h, raw, sign(raw, Math.floor(Date.now() / 1000) - 3600))).status === 400, 'old (replayed) event refused');
  ok((await hook(h, raw, '')).status === 400, 'no signature refused');
  ok(h.sent.length === 0 && custCalls === 0 || h.sent.length === 0, 'nothing sent for any of them');
}
{ // other event types and odd data are ignored politely
  const h = makeWorker(on);
  const other = JSON.stringify({ id: 'e', type: 'invoice.paid', data: { object: {} } });
  ok((await hook(h, other, sign(other))).body.ignored === true && h.sent.length === 0, 'other events ignored');
  const noEmail = evt({ id: 'sub_n' }); custEmail = '';
  ok((await hook(h, noEmail, sign(noEmail))).status === 200 && h.sent.length === 0, 'customer with no email: nothing sent, no error');
  custEmail = 'mom@example.test';
}
{ // email failure -> 500 so Stripe retries, and the retry can still send
  const h = makeWorker({ ...on, EMAIL: { async send() { if (failMail) throw new Error('down'); } } }); const raw = evt({ id: 'sub_r' });
  failMail = true; ok((await hook(h, raw, sign(raw))).status === 500, 'mail down: 500 so Stripe retries');
  failMail = false; ok((await hook(h, raw, sign(raw))).body.sent === true, 'retry sends it');
}
{ // normal browser routes still need the right Origin; the webhook needs no Origin but still a signature
  const h = makeWorker(on);
  ok((await h.call('/trial/check', { code: 'x' }, { origin: 'https://evil.test' })).status === 403, 'other routes unchanged');
}
console.log(bad ? 'FAIL trialmail ' + bad : 'PASS trialmail');
process.exit(bad ? 1 : 0);
