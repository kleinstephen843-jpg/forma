// WCAG AA contrast for every visible text element on the 5 tabs, light and dark. Run: node tests/contrast.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import { SHEETS, reset } from './lib/sheets.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '5196', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const bad = []; const errs = [];
const measure = () => {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const over = (top, bot) => ({ r: top.r * top.a + bot.r * (1 - top.a), g: top.g * top.a + bot.g * (1 - top.a), b: top.b * top.a + bot.b * (1 - top.a), a: 1 });
  const bgOf = (el) => { const layers = []; for (let n = el; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.backgroundImage !== 'none') return null; const c = parse(cs.backgroundColor); if (c && c.a > 0) { layers.push(c); if (c.a === 1) break; } } let base = { r: 255, g: 255, b: 255, a: 1 }; for (const l of layers.reverse()) base = over(l, base); return base; };
  const out = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t; (t = walker.nextNode());) {
    if (!t.nodeValue.trim()) continue; const el = t.parentElement; if (!el || !el.offsetParent && getComputedStyle(el).position !== 'fixed') continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.opacity === '0') continue;
    let op = 1; for (let n = el; n; n = n.parentElement) op *= Number(getComputedStyle(n).opacity); if (op < 0.99) continue; // fading/animating
    const rect = el.getBoundingClientRect(); if (rect.width === 0 || rect.height === 0) continue;
    const bg = bgOf(el); if (!bg) continue; let fg = parse(cs.color); if (!fg) continue; fg = over(fg, bg);
    const L1 = lum(fg), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const px = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 700; const large = px >= 24 || (px >= 18.66 && bold);
    if (ratio < (large ? 3 : 4.5)) out.push(`${ratio.toFixed(2)} ${cs.color} on ${bg.r | 0},${bg.g | 0},${bg.b | 0} "${t.nodeValue.trim().slice(0, 30)}" <${el.tagName.toLowerCase()} class="${el.className}">`);
  }
  return out;
};
for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', colorScheme: scheme });
  const p = await ctx.newPage();
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { if (localStorage.getItem('unfold:v1')) return; const d = new Date().toISOString().slice(0, 10); localStorage.setItem('unfold:v1', JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [] }, settings: { onboarded: true }, water: { [d]: 3 } })); });
  await p.goto('http://127.0.0.1:5196/'); await p.waitForTimeout(900);
  for (const tab of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Profile']) {
    const t = p.getByText(tab, { exact: true }).last(); if (await t.count()) { await t.click(); await p.waitForTimeout(900); }
    (await p.evaluate(measure)).forEach((x) => bad.push(`${scheme} ${tab}: ${x}`));
  }
  // Programs sheet, one program's detail, and the exercise sheet (opened from the Body map)
  await p.getByText('Workouts', { exact: true }).last().click(); await p.waitForTimeout(500);
  await p.getByText('Plan', { exact: true }).first().click(); await p.waitForTimeout(500);
  await p.getByText('Programs', { exact: true }).first().click(); await p.waitForTimeout(900);
  (await p.evaluate(measure)).forEach((x) => bad.push(`${scheme} Programs: ${x}`));
  const prog = p.getByText('Better balance').first(); if (await prog.count()) { await prog.click(); await p.waitForTimeout(900); (await p.evaluate(measure)).forEach((x) => bad.push(`${scheme} Program detail: ${x}`)); }
  await p.reload(); await p.waitForTimeout(900);
  await p.getByText('Workouts', { exact: true }).last().click(); await p.waitForTimeout(500);
  await p.getByText('Plan', { exact: true }).first().click(); await p.waitForTimeout(300);
  await p.getByText('My workouts', { exact: true }).first().click(); await p.waitForTimeout(700);
  (await p.evaluate(measure)).forEach((x) => bad.push(`${scheme} My workouts: ${x}`));
  await p.getByText('Body map', { exact: true }).first().click(); await p.waitForTimeout(300); // the Workouts tab remembers the part she used last (persona 31)
  for (const [label, open] of SHEETS) {  await reset(p); await open(p); (await p.evaluate(measure)).forEach((x) => bad.push(`${scheme} ${label}: ${x}`)); }
  await ctx.close();
}
bad.forEach((x) => console.log('FAIL', x)); errs.forEach((x) => console.log('FAIL console', x));
await b.close(); srv.kill();
console.log(bad.length || errs.length ? 'FAILED' : 'contrast ok'); process.exit(bad.length || errs.length ? 1 : 0);
