// iOS wrapper prep: the ios/ folder is sane, holds no secrets, and the app boots from the bundle ios/build-www.sh makes
// (no sw.js, served from a different origin/port, and with window.Capacitor present).
import { execSync, spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
import { chromium, ROOT, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'ios/capacitor.config.json'), 'utf8'));
ok(cfg.appName === 'Kindstart' && cfg.webDir === 'www' && /^com\.example\./.test(cfg.appId), 'config placeholders');
JSON.parse(fs.readFileSync(path.join(ROOT, 'ios/package.json'), 'utf8'));
const files = execSync('git ls-files ios', { cwd: ROOT }).toString().split('\n').filter(Boolean).concat(fs.readdirSync(path.join(ROOT, 'ios')).map((f) => 'ios/' + f));
ok(!files.some((f) => /\.(p12|mobileprovision|cer|p8|env)$/.test(f)), 'no signing files');
for (const f of new Set(files)) { const fp = path.join(ROOT, f); if (fs.statSync(fp).isFile() && !/\.png$/.test(f)) ok(!/(sk_live|sk_test|BEGIN PRIVATE KEY|api[_-]?key\s*[:=]\s*\S{8,})/i.test(fs.readFileSync(fp, 'utf8')), 'no secrets in ' + f); }
execSync('bash ios/build-www.sh', { cwd: ROOT, stdio: 'ignore' });
const www = path.join(ROOT, 'ios/www');
ok(fs.existsSync(path.join(www, 'index.html')) && fs.existsSync(path.join(www, 'js/app.js')), 'bundle has the app');
ok(!fs.existsSync(path.join(www, 'sw.js')) && !fs.existsSync(path.join(www, 'tests')) && !fs.existsSync(path.join(www, 'server')), 'bundle leaves out sw.js, tests, server');
const port = 8731; const srv = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: www, stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const errs = [];
try {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow' });
  await ctx.addInitScript((o) => { window.Capacitor = { isNativePlatform: () => true }; localStorage.setItem('unfold:v1', JSON.stringify(o)); }, emptySeed());
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://localhost:${port}/`); await p.waitForTimeout(1200);
  ok(await p.locator('nav, .tabbar, [role=tablist]').count() > 0, 'app drew its tabs');
  ok((await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)) === 0, 'no service worker inside the wrapper');
  ok(errs.length === 0, 'no console errors: ' + errs.join('|'));
} finally { await b.close(); srv.kill(); fs.rmSync(www, { recursive: true, force: true }); }
console.log(bad ? 'FAILED' : 'ioswrap ok'); process.exit(bad ? 1 : 0);
