// U0: one Premium list. The paywall, the offer after "your plan", the member's page and the docs must say the same things.
import { readFileSync } from 'node:fs';
globalThis.location = { hostname: 'example.test' };
const { PREMIUM_INCLUDED, PREMIUM_BILLING, PAYWALL_VARIANTS } = await import('../js/config.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const feats = PAYWALL_VARIANTS.a.features.map((f) => f.text);
ok(PREMIUM_INCLUDED.length >= 4 && PREMIUM_INCLUDED.length <= 6, '4 to 6 lines');
for (const f of PREMIUM_INCLUDED) ok(feats.includes(f.title), 'paywall lists: ' + f.title);
for (const b of PREMIUM_BILLING) ok(feats.includes(b.text), 'paywall keeps billing line: ' + b.text);
ok(feats.length === PREMIUM_INCLUDED.length + PREMIUM_BILLING.length, 'paywall has no extra lines');
const ui = readFileSync(new URL('../js/screens/premiumui.js', import.meta.url), 'utf8');
ok(/const INCLUDED = PREMIUM_INCLUDED\.map/.test(ui), 'member page and offer use the shared list');
ok(!/const INCLUDED = \[/.test(ui), 'no second hand-typed list in premiumui.js');
const terms = readFileSync(new URL('../terms.html', import.meta.url), 'utf8');
ok(!/Premium unlocks AI meal scanning/.test(terms), 'terms.html is not out of date');
ok(/Ask Kindstart/.test(terms) && /Ask Kindstart/.test(readFileSync(new URL('../launch/APP_STORE.md', import.meta.url), 'utf8')), 'terms and store text mention Ask Kindstart');
const unsafe = /cure|treat|diagnos|guarantee|lose weight|best|#1/i;
for (const f of PREMIUM_INCLUDED) ok(!unsafe.test(f.title + f.text), 'no medical or hype words: ' + f.title);
console.log(bad ? bad + ' FAILED' : 'premiumsame OK'); process.exit(bad ? 1 : 0);
