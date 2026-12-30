// E9.1: the tester kit exists with every required part and no secrets, names or promises.
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const doc = fs.readFileSync(path.join(ROOT, 'launch/TESTERS.md'), 'utf8');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
for (const w of ['beginner woman', '18 to 20', 'teen lifter', 'competitor', 'Mom', 'Gentle', 'Lock In', 'Lift', 'Prep', 'short message', '?tester=1', 'Add to Home Screen', 'TestFlight', 'Parent note', "parent's", 'Day 7', 'Day 14', 'very disappointed', '[OWNER]', 'TEST_RESULTS.md', 'Under 13']) ok(doc.includes(w), 'mentions ' + w);
ok(!/(sk_live|sk_test|BEGIN (RSA |EC )?PRIVATE KEY|@[a-z0-9-]+\.(com|org))/i.test(doc), 'no secrets or emails');
ok(/No promises|Never promise/i.test(doc), 'says no promises');
console.log(bad ? 'FAILED' : 'e9_1 ok'); process.exit(bad ? 1 : 0);
