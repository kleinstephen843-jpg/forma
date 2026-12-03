// "Skip setup, show me around" lands on Home with defaults. Run: node tests/skipsetup.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', '5196', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const p = await ctx.newPage(); const errs = []; const bad = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://127.0.0.1:5196/');
const sk = p.getByRole('button', { name: /Skip setup, show me around/ });
await sk.waitFor(); const h = (await sk.boundingBox()).height; if (h < 48) bad.push('skip button too small ' + h);
if (OUT) await p.screenshot({ path: path.join(OUT, 'a.png') });
await sk.click(); await p.waitForTimeout(600);
if (OUT) await p.screenshot({ path: path.join(OUT, 'b.png') });
const st = await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1') || '{}'));
if (!st.profile || !st.targets || !st.plan) bad.push('profile/targets/plan missing');
if (!(st.targets && st.targets.calories > 1000)) bad.push('bad calories');
if (await p.getByText('Skip setup').count()) bad.push('still on onboarding');
for (const t of ['Nutrition', 'Progress']) { await p.getByRole('button', { name: new RegExp(t) }).first().click().catch(() => {}); await p.waitForTimeout(250); }
errs.forEach((e) => bad.push('console ' + e)); bad.forEach((x) => console.log('FAIL', x));
await b.close(); srv.kill(); console.log(bad.length ? 'FAILED' : 'skip setup ok'); process.exit(bad.length ? 1 : 0);
