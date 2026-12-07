// LB13 (QA row 17): the tests must also run on a Windows computer. This cannot be Windows, so it checks the parts that can be
// checked anywhere: a computer with `python` but no `python3` still gets a server, and no test imports a bare file path
// (on Windows that is "C:\..." and Node refuses it). Pure Node, so it runs in every fast check.
import { readFileSync, readdirSync, mkdtempSync, symlinkSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const here = path.dirname(fileURLToPath(import.meta.url));
const py = path.join(here, 'lib', 'py.cjs');
const ask = (env, code) => { const r = spawnSync(process.execPath, ['-e', code], { env, encoding: 'utf8', timeout: 30000 }); return (r.stdout || '').trim() + (r.status ? ' [exit ' + r.status + '] ' + (r.stderr || '').slice(0, 200) : ''); };
const code = `const p = require(${JSON.stringify(py)}); p.patchSpawn(); const cp = require('child_process'); const c = cp.spawn('python3', ['-c', 'print(40 + 2)']); let o = ''; c.stdout.on('data', (d) => o += d); c.on('error', (e) => console.log(p.pythonCmd(), 'ERR', e.code)); c.on('close', () => console.log(p.pythonCmd(), o.trim()));`;
// 1. This computer as it is.
const clean = { ...process.env, NODE_OPTIONS: '', FORMA_PYTHON: '' };
ok(/^(python3|python|py) 42$/.test(ask(clean, code)), 'Python is found and runs here: ' + ask(clean, code));
// 2. A computer where only `python` exists (like Windows): a folder holding nothing but a `python` shortcut is the whole PATH.
if (process.platform !== 'win32') {
  const real = execFileSync('python3', ['-c', 'import sys; print(sys.executable)'], { encoding: 'utf8' }).trim();
  const d = mkdtempSync(path.join(tmpdir(), 'py-')); symlinkSync(real, path.join(d, 'python'));
  ok(ask({ ...clean, PATH: d }, code) === 'python 42', 'with no python3, spawn("python3") quietly uses python: ' + ask({ ...clean, PATH: d }, code));
}
// 3. FORMA_PYTHON names it by hand when needed.
ok(ask({ ...clean, FORMA_PYTHON: 'my-python' }, `console.log(require(${JSON.stringify(py)}).pythonCmd())`) === 'my-python', 'FORMA_PYTHON wins');
// 4. No test imports a bare path, and the three named in the task read paths the safe way.
for (const f of readdirSync(here).filter((x) => x.endsWith('.mjs'))) {
  const s = readFileSync(path.join(here, f), 'utf8');
  if (f !== 'winsafe.mjs') ok(!/import\((join|path\.join|path\.resolve|resolve)\(/.test(s), f + ' imports through pathToFileURL, not a bare path');
}
const copy = readFileSync(path.join(here, 'copy.mjs'), 'utf8');
ok(copy.includes('split(/\\r?\\n/)') && copy.includes("split(path.sep).join('/')"), 'copy.mjs reads Windows line endings and prints forward slashes');
for (const f of ['events.mjs', 'referral.mjs']) ok(readFileSync(path.join(here, f), 'utf8').includes('pathToFileURL('), f + ' uses pathToFileURL');
ok(readFileSync(path.join(here, 'lib', 'seed.mjs'), 'utf8').includes('pythonCmd()') && readFileSync(path.join(here, 'smoke.mjs'), 'utf8').includes('pythonCmd()'), 'serve() and the smoke test ask which Python to use');
ok(/text=auto eol=lf/.test(readFileSync(path.join(here, '..', '.gitattributes'), 'utf8')), '.gitattributes keeps Unix line endings on every computer');
console.log(bad ? bad + ' FAILED' : 'winsafe OK'); process.exit(bad ? 1 : 0);
