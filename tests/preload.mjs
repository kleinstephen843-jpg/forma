// Speed guard (Y6): index.html preloads exactly the modules the first screen needs (no more, no fewer), the on-demand ones are not statically imported, and every module is in the offline shell.
import fs from 'node:fs'; import path from 'node:path';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const seen = new Set(), dyn = new Set();
const re = /(?:^|[;\n])\s*(?:import|export)\s[^'"`;]*?from\s*['"](\.[^'"]+)['"]|(?:^|\n)\s*import\s*['"](\.[^'"]+)['"]/g;
// path.posix on purpose: these are web paths compared with index.html and sw.js, so Windows backslashes must never appear.
const walk = (f) => { if (seen.has(f)) return; seen.add(f); const s = fs.readFileSync(f, 'utf8'); const d = path.posix.dirname(f);
  for (const m of s.matchAll(re)) walk(path.posix.join(d, m[1] || m[2]));
  for (const m of s.matchAll(/import\(\s*['"](\.[^'"]+)['"]/g)) dyn.add(path.posix.join(d, m[1])); };
walk('js/app.js');
const html = fs.readFileSync('index.html', 'utf8'), sw = fs.readFileSync('sw.js', 'utf8');
const pre = new Set([...html.matchAll(/rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1]));
for (const f of seen) ok(pre.has(f), 'first screen needs ' + f + ' but index.html does not preload it');
for (const f of pre) ok(seen.has(f), 'index.html preloads ' + f + ' which the first screen does not need (it would slow the first visit)');
for (const f of ['js/data/foods.js', 'js/data/recipes.js', 'js/coach.js', 'js/screens/nutrition.js', 'js/screens/askui.js', 'js/describe.js']) ok(!seen.has(f), f + ' must load on demand, not at first paint');
for (const f of ['js/screens/premiumui.js', 'js/screens/healthui.js', 'js/screens/getplan.js', 'js/screens/activity.js', 'js/activities.js']) ok(!seen.has(f), f + ' must load on demand (N2)');
for (const f of ['js/screens/workouts.js', 'js/screens/progress.js', 'js/screens/profile.js', 'js/screens/player.js', 'js/demo_poses.js']) { ok(!seen.has(f), f + ' must load on demand, not at first visit (Z3)'); }
ok(['workouts', 'progress', 'profile', 'player'].every((n) => dyn.has('js/screens/' + n + '.js')), 'Workouts, Progress, Profile and the player are fetched on demand (Z3)');
ok(dyn.has('js/screens/nutrition.js') && dyn.has('js/screens/askui.js'), 'Nutrition and the Ask Kindstart chat are fetched on demand');
for (const f of [...seen, ...dyn]) ok(sw.includes("'./" + f + "'"), f + ' is missing from the offline shell in sw.js');
console.log(bad ? bad + ' FAILED' : 'preload ok (' + seen.size + ' first-screen modules, ' + dyn.size + ' on-demand)'); process.exit(bad ? 1 : 0);
