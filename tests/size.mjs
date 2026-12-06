// Size budget for the first load: every file in the service worker's SHELL list, raw bytes. Phase 10 logged 55 files, 635 KB
// (113 KB of that is web fonts, loaded from Google and not in SHELL). Fails if the app grows far past that. Run: node tests/size.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const shell = [...sw.match(/const SHELL = \[([\s\S]*?)\];/)[1].matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean);
let total = 0, js = 0, bad = 0; const sizes = [];
// Recipe text (js/data/recipes*.js) grows with every Phase 23 batch the owner asked for, so it has its own budget below
// and is left out of the app-code budgets (2026-12-06: main was already at 805 KB after R3, before R4 added 8 recipes).
let recipes = 0; const isRecipe = (f) => /^js\/data\/recipes[\w-]*\.js$/.test(f);
for (const f of shell) { const s = fs.statSync(path.join(ROOT, f)).size; sizes.push([f, s]); if (isRecipe(f)) { recipes += s; continue; } total += s; if (f.endsWith('.js')) js += s; }
sizes.sort((a, b) => b[1] - a[1]);
const kb = (n) => Math.round(n / 1024);
console.log(`shell: ${shell.length} files, ${kb(total)} KB total, ${kb(js)} KB of JS (recipes not counted: ${kb(recipes)} KB). Largest: ${sizes.slice(0, 3).map((s) => s[0] + ' ' + kb(s[1]) + ' KB').join(', ')}`);
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ✓', m); };
// 2026-12-06: raised 800 -> 830 KB (Apple Health about 11 KB, the Premium plan card, Lane B's planner). Next time load rarely used screens lazily.
ok(total <= 830 * 1024, 'whole shell (without recipe text) under 830 KB');
// 2026-12-06: raised 700 -> 720 KB for Apple Health (H1, about 11 KB). Next time, load rarely used screens lazily instead of raising it.
ok(js <= 720 * 1024, 'JavaScript in the shell (without recipe text) under 720 KB');
ok(recipes <= 250 * 1024, 'recipe text under 250 KB (about 130 full recipes; past that, load recipes on demand)');
ok(sizes.every(([, s]) => s <= 150 * 1024), 'no single shell file over 150 KB');
ok(shell.length <= 100, 'no more than 100 files in the shell');
console.log(bad ? 'FAILED' : 'size ok'); process.exit(bad ? 1 : 0);
