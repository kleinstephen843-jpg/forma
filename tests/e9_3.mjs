// E9.3: the results sheet exists with every required column and the bar, and holds no results, secrets or names.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const doc = fs.readFileSync(path.join(ROOT, 'launch/TEST_RESULTS.md'), 'utf8');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
for (const w of ['Persona', 'Track', 'Day-7 rating', 'Day-14 rating', 'If it disappeared', 'Still using in week 4', 'Top love', 'Top annoyance', '9 or more', 'at least half', 'RESULTS IN', 'START PHASE 51', 'How to paste', '[OWNER]'.replace('[OWNER]', 'owner')]) ok(doc.includes(w), 'mentions ' + w);
ok(/Gentle/.test(doc) && /Lock In/.test(doc) && /Lift/.test(doc) && /Prep/.test(doc), 'all tracks');
ok(!/(sk_live|sk_test|BEGIN (RSA |EC )?PRIVATE KEY|@[a-z0-9-]+\.(com|org))/i.test(doc), 'no secrets or emails');
const rows = doc.split('\n').filter(l => /^\| Tester \d/.test(l));
ok(rows.length >= 4, 'tester rows');
ok(rows.every(r => r.split('|').slice(4, 10).every(c => c.trim() === '')), 'no invented results in the template');
console.log(bad ? 'FAILED' : 'e9_3 ok'); process.exit(bad ? 1 : 0);
