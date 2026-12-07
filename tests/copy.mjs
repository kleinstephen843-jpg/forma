// Kind-words guard: scans every shipped JS file for shaming, labelling or medical wording in text.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) {
  if (['vendor', 'node_modules', '.git'].includes(f.name)) continue;
  const p = path.join(d, f.name);
  if (f.isDirectory()) walk(p); else if (/\.js$/.test(f.name) && p.includes(path.sep + 'js' + path.sep)) files.push(p);
} })(path.join(ROOT, 'js'));
const BANNED = /\b(senior|elderly|older adults?|anti-?aging|menopause fix|over budget|you (failed|missed)|you(’|')re (behind|failing)|falling behind|behind schedule|cheat day|bad day|something went wrong|no excuses|failure|deficit|regression|recovery period|lazy|guilt(y|-free)?|binge|punish(ment)?|earn (your|it) (food|meal)|burn off|cure[sd]?|treats? (your|the) (disease|condition)|diagnos(e|is)|clinically proven)\b/i;
const CAPS = /\b(TDEE|BMR)\b/;   // upper-case jargon only; lower-case tdee/bmr are code names
let bad = 0;
for (const f of files) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');   // same name on Windows and Linux (LB13)
  fs.readFileSync(f, 'utf8').split(/\r?\n/).forEach((line, i) => {
    const t = line.replace(/^\s*(\/\/|\*|\/\*).*$/, '');   // ignore pure comment lines
    const noCode = t.replace(/\/\/.*$/, '');
    if (BANNED.test(noCode) || CAPS.test(noCode)) { bad++; console.log('FAIL', rel + ':' + (i + 1), noCode.trim().slice(0, 120)); }
  });
}
console.log(bad ? 'FAILED' : 'copy ok (' + files.length + ' files)'); process.exit(bad ? 1 : 0);
