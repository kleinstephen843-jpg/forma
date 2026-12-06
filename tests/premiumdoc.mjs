// Phase 24 W1: the paywall may only promise what exists; PREMIUM.md lists the paywall lines and does not restate FORMA's prices.
import { readFileSync } from 'node:fs';
globalThis.location = { hostname: 'example.test' };
const { PAYWALL_VARIANTS, PRICES } = await import('../js/config.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const doc = readFileSync(new URL('../PREMIUM.md', import.meta.url), 'utf8');
const unbuilt = /ask forma|coach|describe|label|adapt|recipes? from|week.*written|voice|fridge/i;
for (const v of Object.values(PAYWALL_VARIANTS)) for (const f of v.features) ok(!unbuilt.test(f.text), 'paywall line promises only built things: ' + f.text);
ok(!doc.includes('$' + PRICES.month + '/') && !doc.includes(String(PRICES.year)), 'PREMIUM.md does not restate FORMA prices');
ok(/Source|https:\/\/www\.myfitnesspal\.com\/premium/.test(doc) && /read 2026-12-06/.test(doc), 'competitor prices cite a link and the date read');
console.log(bad ? bad + ' FAILED' : 'premiumdoc OK'); process.exit(bad ? 1 : 0);
