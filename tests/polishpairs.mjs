// Plan step 3 (appearance), thirtieth pass (2026-12-21): two buttons side by side stay on one row only while both fit their words on one line;
// otherwise they stack, each the full width. Home "Get your 4-week plan" (Make my plan / Not now) and Progress photo (Camera / Photos).
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5683; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.onboarded = true;
// For the two buttons named a and z: box, number of text lines, air left and right of what is inside.
const pair = (p, a, z) => p.evaluate(([a, z]) => { const all = [...document.querySelectorAll('button.btn')]; const out = [];
  for (const name of [a, z]) { const el = all.filter((x) => x.textContent.trim() === name).pop(); if (!el) return null;
    const r = el.getBoundingClientRect(); const tops = new Set(); let L = 1e9, R = -1e9;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { if (!n.textContent.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) { tops.add(Math.round(q.top)); L = Math.min(L, q.left); R = Math.max(R, q.right); } }
    for (const s of el.querySelectorAll('svg')) { const q = s.getBoundingClientRect(); L = Math.min(L, q.left); R = Math.max(R, q.right); }
    const box = el.parentElement.getBoundingClientRect();
    out.push({ x: r.left, y: r.top, w: r.width, h: r.height, lines: tops.size, airL: L - r.left, airR: r.right - R, inside: r.left >= box.left - 1 && r.right <= box.right + 1, boxW: box.width }); }
  return out; }, [a, z]);
const check = (tag, what, r, sideBySide) => {
  ok(!!r, `${tag}: ${what}: both buttons are there`); if (!r) return;
  const [m, n] = r; const side = Math.abs(m.y - n.y) < 2;
  ok(m.lines === 1 && n.lines === 1, `${tag}: ${what}: each button's words are on one line (${m.lines}, ${n.lines})`);
  ok(m.h >= 48 && n.h >= 48, `${tag}: ${what}: each button is 48 px tall or more (${Math.round(m.h)}, ${Math.round(n.h)})`);
  ok(m.inside && n.inside, `${tag}: ${what}: the buttons stay inside their row`);
  ok(m.airL >= 8 && m.airR >= 8 && n.airL >= 8 && n.airR >= 8, `${tag}: ${what}: 8 px of air or more beside the words (${[m.airL, m.airR, n.airL, n.airR].map(Math.round)})`);
  if (side) { ok(n.x > m.x && Math.abs(m.w + n.w + 12 - m.boxW) < 2, `${tag}: ${what}: side by side they fill the row (${Math.round(m.w)} + ${Math.round(n.w)} of ${Math.round(m.boxW)})`);
    if (sideBySide) ok(Math.abs(m.w - n.w) < 2, `${tag}: ${what}: at normal text they are the same width (${Math.round(m.w)}, ${Math.round(n.w)})`); }
  else ok(n.y >= m.y + m.h + 6 && Math.abs(m.w - m.boxW) < 2 && Math.abs(n.w - n.boxW) < 2, `${tag}: ${what}: stacked, each is the full width with a gap between`);
  if (sideBySide) ok(side, `${tag}: ${what}: side by side at normal text`);
};
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.waitForTimeout(300);
  check(tag, 'Home plan card', await pair(p, 'Make my plan', 'Not now'), zoom === 1 && width >= 375);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: Home: no sideways scroll`);
  await p.getByRole('button', { name: /^Progress/ }).last().tap(); await p.waitForTimeout(900);
  await p.getByRole('button', { name: '+ Add' }).last().tap(); await p.waitForTimeout(500);
  check(tag, 'Progress photo', await pair(p, 'Camera', 'Photos'), zoom === 1 && width >= 375);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: Progress photo: no sideways scroll`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/pairs-photo-${width}-${Math.round(zoom * 100)}.png` });
  await p.context().close();
}
// the buttons still work
{ const p = await openApp(b, PORT, structuredClone(seed), { errs, width: 320, scale: 1 });
  await p.evaluate(() => { document.documentElement.style.fontSize = '27.2px'; });
  await p.getByRole('button', { name: 'Not now' }).last().tap(); await p.waitForTimeout(300);
  ok(await p.getByRole('button', { name: 'Make my plan' }).count() === 0, '"Not now" still hides the plan card');
  await p.context().close(); }
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `${bad} FAILED` : 'polishpairs: ALL PASS'); process.exit(bad ? 1 : 0);
