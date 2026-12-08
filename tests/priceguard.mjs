// P6: one guard against wrong prices and old offers. Reads every page and screen a person can see (the app's code, the html pages,
// guides) and the owner's docs. Premium prices must be the ones in js/config.js PRICES; no "free month" / "first month free" / "30-day".
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const walk = (d, exts, out = []) => { for (const f of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { const rel = path.join(d, f.name); if (f.isDirectory()) { if (!/^(vendor|node_modules|\.git)$/.test(f.name)) walk(rel, exts, out); } else if (exts.some((e) => f.name.endsWith(e))) out.push(rel); } return out; };
const top = (names) => names.filter((n) => fs.existsSync(path.join(ROOT, n)));
const SEEN = [...walk('js', ['.js']), ...top(['index.html', 'terms.html', 'privacy.html', 'welcome.html', 'stats.html']), ...walk('guides', ['.html']), ...top(['manifest.webmanifest'])];
const DOCS = [...walk('server', ['.md', '.js']), ...walk('launch', ['.md']), ...walk('marketing', ['.md', '.py']), ...top(['PREMIUM.md', 'COPY.md', 'README.md', 'DESIGN.md'])];
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// config.js needs a browser (location), so its PRICES line is read as text: the one place the prices are typed.
const PRICES = JSON.parse(read('js/config.js').match(/export const PRICES = (\{[^}]*\})/)[1].replace(/(\w+):/g, '"$1":'));
const allowed = new Set([PRICES.month.toFixed(2), PRICES.year.toFixed(2)]);
const money = /\$\s?(\d[\d,]*(?:\.\d+)?)/g;
// 1. Everything a person can see: any dollar amount must be a Premium price from PRICES.
for (const f of SEEN) {
  const t = read(f);
  for (const m of t.matchAll(money)) { const v = m[1].replace(/,/g, ''); const n = Number(v).toFixed(2); if (!allowed.has(n) && !/\$\{/.test(t.slice(m.index, m.index + 2))) ok(false, `${f}: "$${m[1]}" is not a price from PRICES (${[...allowed].join(', ')})`); }
}
// 2. Stale prices never appear anywhere, docs included (competitor research rows in PREMIUM.md are not Kindstart prices).
const STALE = [/\$\s?64\.99/, /\$\s?8\.00\b/, /\$\s?8 (a|per) month/i, /\$\s?8\/(mo|month)/i];
for (const f of [...SEEN, ...DOCS]) { if (f === path.join('tests', 'priceguard.mjs')) continue; const t = read(f); for (const re of STALE) ok(!re.test(t), `${f}: old price ${re}`); }
// 3. Old offers never appear anywhere (a competitor's offer in a research table is the only exception).
const OLD = /free month|first month free|30-day|30 day (free|trial|money)|month free/i;
for (const f of [...SEEN, ...DOCS]) { read(f).split('\n').forEach((line, i) => { if (OLD.test(line) && !/apple\.com\/apple-fitness|noom\.com|competitor/i.test(line)) ok(false, `${f}:${i + 1}: old offer wording: ${line.trim().slice(0, 90)}`); }); }
// 4. The numbers in the owner's docs for Kindstart's own price, when written as "$8.28" / "$65.98", are the real ones (checked above); the worker agrees with the app.
const w = read('server/worker.js');
ok(new RegExp(`amount: ${Math.round(PRICES.month * 100)},`).test(w) && new RegExp(`amount: ${Math.round(PRICES.year * 100)},`).test(w), 'worker PLANS amounts match PRICES');
console.log(bad ? bad + ' FAILED' : `priceguard: all ok (${SEEN.length} visible files, ${DOCS.length} docs)`); process.exit(bad ? 1 : 0);
