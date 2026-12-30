// E8.1: the iPhone bundle (ios/build-www.sh) holds every SHELL file, no secrets, no dev folders; permissions and the January checklist are written down.
import { execSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
execSync('bash ios/build-www.sh', { cwd: ROOT, stdio: 'ignore' });
const www = path.join(ROOT, 'ios/www');
try {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const shell = [...sw.slice(sw.indexOf('const SHELL'), sw.indexOf('];', sw.indexOf('const SHELL'))).matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]);
  ok(shell.length > 100, 'read the SHELL list (' + shell.length + ')');
  for (const f of shell) ok(fs.existsSync(path.join(www, f)), 'bundle is missing ' + f);
  const all = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : all.push(path.relative(www, p)); } })(www);
  for (const bannedDir of ['tests', 'server', 'tools', 'launch', 'marketing', 'guides', 'media', 'ios']) ok(!all.some((f) => f.startsWith(bannedDir + '/')), 'bundle must not hold ' + bannedDir);
  ok(!all.includes('sw.js'), 'no sw.js in the bundle');
  ok(!all.some((f) => /\.(p12|mobileprovision|cer|p8|env|md)$/.test(f)), 'no signing, env or notes files in the bundle');
  for (const f of all) if (/\.(js|html|json|webmanifest|css|svg)$/.test(f)) ok(!/(sk_live|sk_test|BEGIN (RSA |EC )?PRIVATE KEY|whsec_|AKIA[0-9A-Z]{12})/.test(fs.readFileSync(path.join(www, f), 'utf8')), 'secret-looking text in ' + f);
  const plist = fs.readFileSync(path.join(ROOT, 'ios/Info.plist.additions.txt'), 'utf8');
  for (const k of ['NSCameraUsageDescription', 'NSPhotoLibraryUsageDescription', 'NSHealthShareUsageDescription', 'Notifications']) ok(plist.includes(k), 'Info.plist notes mention ' + k);
  ok(/meal/i.test(plist) && /progress photo/i.test(plist), 'camera/photo reasons name meal and progress photos');
  ok(!/NSUserTrackingUsageDescription\n/.test(plist.replace(/Do NOT add:[^\n]*/g, '')), 'no tracking key is requested');
  const jan = fs.readFileSync(path.join(ROOT, 'launch/JANUARY.md'), 'utf8');
  for (const w of ['Xcode', 'bundle', 'signing', 'icons/', 'splash', 'TestFlight', 'npm run prepare-www', 'npx cap add ios']) ok(jan.toLowerCase().includes(w.toLowerCase()), 'JANUARY.md mentions ' + w);
  ok((jan.match(/^\d+\. /gm) || []).length >= 20, 'JANUARY.md has a numbered checklist');
} finally { fs.rmSync(www, { recursive: true, force: true }); }
console.log(bad ? 'FAILED' : 'e8_1 ok'); process.exit(bad ? 1 : 0);
