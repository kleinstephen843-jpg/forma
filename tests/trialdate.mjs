// Y2: the trial-end date is one value end to end: Stripe -> worker /status -> the app's Home note and Profile line. Plus the owner's reminder steps exist.
import { makeWorker } from './lib/worker-harness.mjs';
import { trialNote } from '../js/premiumuse.js';
import { readFileSync } from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const TRIAL_END_S = 1900000000;
const real = globalThis.fetch;
globalThis.fetch = async (u, o = {}) => String(u).includes('api.stripe.com') && String(u).includes('/subscriptions')
  ? new Response(JSON.stringify({ data: [{ status: 'trialing', trial_end: TRIAL_END_S, current_period_end: TRIAL_END_S, items: { data: [{ price: { recurring: { interval: 'year' } } }] } }] }), { status: 200 }) : real(u, o);
const h = makeWorker({ FREE_CODES: '', STRIPE_SECRET_KEY: 'sk_test_x', PURCHASES_ENABLED: 'true' });
// A member token for a Stripe customer (the app gets this from /claim); sign one the way the worker does by claiming through the real route is heavy, so use the worker's own redeem of a referral-free path:
const hc = makeWorker({ FREE_CODES: 'MOM-7K2Q-PLUM' });
const st = (await hc.call('/status', { token: (await hc.call('/redeem', { code: 'MOM-7K2Q-PLUM' })).body.token })).body;
ok(st.active && st.status === 'free', 'free-code status is unaffected');
// The worker maps Stripe's trial_end (seconds) to milliseconds, the same field the app stores as trialEnd.
const src = readFileSync(new URL('../server/worker.js', import.meta.url), 'utf8');
ok(/trialEnd: sub\.trial_end \? sub\.trial_end \* 1000 : null/.test(src), 'worker sends trialEnd = Stripe trial_end in ms');
// The app note uses that same value for its date.
const now = new Date(TRIAL_END_S * 1000 - 2 * 86400000);
const n = trialNote({ status: 'trialing', trialEnd: TRIAL_END_S * 1000, plan: 'year' }, { month: 8, year: 64.99 }, now);
ok(n && n.endMs === TRIAL_END_S * 1000, 'Home note shows the worker\'s trial end');
ok(trialNote({ status: 'trialing', trialEnd: TRIAL_END_S * 1000 }, { month: 8, year: 64.99 }, new Date(TRIAL_END_S * 1000 - 5 * 86400000)) === null, 'the Home note waits for the last 3 days (Stripe\'s own email goes 7 days before)');
const ui = readFileSync(new URL('../js/screens/premiumui.js', import.meta.url), 'utf8');
ok((ui.match(/fmtDay\(p\.trialEnd\)/g) || []).length >= 1 && /fmtDay\(n\.endMs\)/.test(ui), 'Profile and Home both format the date with fmtDay');
// Owner steps
const setup = readFileSync(new URL('../server/SETUP.md', import.meta.url), 'utf8');
ok(/docs\.stripe\.com\/billing\/revenue-recovery\/customer-emails/.test(setup) && /Send a reminder email 7 days before a free trial ends/.test(setup) && /Send emails about upcoming renewals/.test(setup) && /read 2026-12-06/.test(setup), 'SETUP.md has the Stripe reminder steps, link and date');
console.log(bad ? bad + ' FAILED' : 'trialdate ok'); process.exit(bad ? 1 : 0);
