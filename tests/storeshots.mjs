// EE2b: the store screenshots exist in both sets, stay small, and are dated in launch/APP_STORE.md.
import fs from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
for (const dir of ['launch/screenshots', 'launch/screenshots-captioned']) {
  const fl = fs.readdirSync(dir).filter((f) => f.endsWith('.png'));
  ok(fl.length === 6, dir + ' has 6 screenshots');
  ok(fl.reduce((t, f) => t + fs.statSync(dir + '/' + f).size, 0) < 5 * 1024 * 1024, dir + ' under 5 MB');
}
const md = fs.readFileSync('launch/APP_STORE.md', 'utf8');
ok(/Screenshots made on 2026-12-\d\d/.test(md), 'APP_STORE.md notes the date the screenshots were made');
ok(!fs.readFileSync('tools/store-shots.mjs', 'utf8').includes('scrollBy(0, 330)'), 'the diary shot starts at the top, not half-way down');
console.log(bad ? 'FAILED' : 'storeshots ok'); process.exit(bad ? 1 : 0);
