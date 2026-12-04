// Size budget for the first load: every file in the service worker's SHELL list, raw bytes. Phase 10 logged 55 files, 635 KB
// (113 KB of that is web fonts, loaded from Google and not in SHELL). Fails if the app grows far past that. Run: node tests/size.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const shell = [...sw.match(/const SHELL = \[([\s\S]*?)\];/)[1].matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean);
let total = 0, js = 0, bad = 0; const sizes = [];
for (const f of shell) { const s = fs.statSync(path.join(ROOT, f)).size; total += s; if (f.endsWith('.js')) js += s; sizes.push([f, s]); }
sizes.sort((a, b) => b[1] - a[1]);
const kb = (n) => Math.round(n / 1024);
console.log(`shell: ${shell.length} files, ${kb(total)} KB total, ${kb(js)} KB of JS. Largest: ${sizes.slice(0, 3).map((s) => s[0] + ' ' + kb(s[1]) + ' KB').join(', ')}`);
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ✓', m); };
ok(total <= 800 * 1024, 'whole shell under 800 KB');
ok(js <= 700 * 1024, 'JavaScript in the shell under 700 KB');
ok(sizes.every(([, s]) => s <= 150 * 1024), 'no single shell file over 150 KB');
ok(shell.length <= 90, 'no more than 90 files in the shell');
console.log(bad ? 'FAILED' : 'size ok'); process.exit(bad ? 1 : 0);
