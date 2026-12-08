// Dynamic Type sweep: at 130% and 160% text, no tab may scroll sideways or clip text. Run: node tests/dynamictype.mjs [--shots dir]
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import { SHEETS, reset } from './lib/sheets.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const srv = spawn('python3', ['-m', 'http.server', '5195', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const p = await ctx.newPage(); const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { if (localStorage.getItem('unfold:v1')) return; localStorage.setItem('unfold:v1', JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [] }, settings: { onboarded: true } })); });
await p.goto('http://127.0.0.1:5195/'); await p.waitForTimeout(700);
const bad = [];
const checkLayout = () => {
      const out = []; const W = document.documentElement.clientWidth;
      if (document.documentElement.scrollWidth > W + 1) out.push('page scrolls sideways: ' + document.documentElement.scrollWidth);
      for (const e of document.querySelectorAll('body *')) {
        if (e.tagName === 'I' && !(e.innerText || '').trim()) continue; // confetti and dots
        if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue;
        const cs = getComputedStyle(e), r = e.getBoundingClientRect();
        if (!r.width || cs.visibility === 'hidden') continue;
        if (e.closest('.sr')) continue; // screen-reader-only lists are 1 px wide by design
        let sc = false; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll') { sc = true; break; } }
        if (!sc && r.right > W + 2 && r.left < W) out.push('off-screen right: ' + e.tagName + '.' + e.className + ' ' + (e.innerText || '').slice(0, 30));
        if ((cs.overflow === 'hidden' || cs.overflowX === 'hidden') && cs.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 2 && (e.innerText || '').trim()) out.push('clipped: ' + e.tagName + '.' + e.className + ' ' + (e.innerText || '').slice(0, 30));
      }
      return out;
    };
for (const scale of [1.3, 1.6]) {
  await p.addStyleTag({ content: `html{font-size:${16 * scale}px !important}` }).catch(() => {});
  await p.evaluate((s) => { document.documentElement.style.setProperty('font-size', 16 * s + 'px', 'important'); }, scale);
  for (const tab of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Profile']) {
    const t = p.getByText(tab, { exact: true }).last(); if (await t.count()) { await t.click(); await p.waitForTimeout(400); } else bad.push(`${scale}x ${tab}: tab button not found`);
    if (await p.getByText('Kindstart needs a quick reload').count()) bad.push(`${scale}x ${tab}: crash screen shown`);
    const r = await p.evaluate(checkLayout);
    r.forEach((x) => bad.push(`${scale}x ${tab}: ${x}`));
    if (shots) await p.screenshot({ path: `${shots}/dt-${scale}-${tab}.png` });
  }
  // Programs sheet and a program's detail, at this text size
  await p.getByText('Workouts', { exact: true }).last().click(); await p.waitForTimeout(300);
  await p.getByText('Plan', { exact: true }).first().click(); await p.waitForTimeout(300);
  await p.getByText('Programs', { exact: true }).first().click(); await p.waitForTimeout(600);
  for (const [label, act] of [['Programs', null], ['Program detail', async () => { await p.getByText('Better balance').first().click(); await p.waitForTimeout(600); }]]) {
    if (act) await act();
    const r2 = await p.evaluate(checkLayout);
    r2.forEach((x) => bad.push(`${scale}x ${label}: ${x}`));
    if (shots) await p.screenshot({ path: `${shots}/dt-${scale}-${label.replace(' ', '')}.png` });
  }
  for (const [label, open] of SHEETS) {
    await reset(p); { const bm = p.getByText('Body map', { exact: true }); if (await bm.count()) await bm.first().click().catch(() => {}); } // Workouts remembers its last part (persona 31)
    await p.evaluate((s) => { document.documentElement.style.setProperty('font-size', 16 * s + 'px', 'important'); }, scale);
    await open(p); const r3 = await p.evaluate(checkLayout); r3.forEach((x) => bad.push(`${scale}x ${label}: ${x}`));
    if (shots) await p.screenshot({ path: `${shots}/dt-${scale}-${label.replace(/ /g, '')}.png` });
  }
  await reset(p);
  await p.evaluate((s) => { document.documentElement.style.setProperty('font-size', 16 * s + 'px', 'important'); }, scale);
}
bad.forEach((x) => console.log('FAIL', x)); errs.forEach((x) => console.log('FAIL console', x));
await b.close(); srv.kill();
console.log(bad.length || errs.length ? 'FAILED' : 'dynamic type ok'); process.exit(bad.length || errs.length ? 1 : 0);
