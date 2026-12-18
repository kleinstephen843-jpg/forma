// Plan step 3 (appearance), nineteenth pass (2026-12-18).
// (1) Workouts: "Log a walk" + "Past workouts" and "New workout" + "Suggest one" each keep their words on one line;
//     the two sit side by side when both fit and one under the other when they do not.
// (2) "about 10 min" is never split over two lines (Home plan card, My workouts, gentle resets).
import { chromium, serve, openApp, emptySeed, richSeed, NOW } from './lib/seed.mjs';
import { buildProgram } from '../js/programs.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5672; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const tab = async (p, name) => { await p.getByRole('button', { name: new RegExp('^' + name) }).last().tap(); await p.waitForTimeout(400); };
const zoomTo = (p, z) => p.evaluate((zz) => { document.documentElement.style.fontSize = (17 * zz) + 'px'; }, z);
// a button's box and how many lines its words take
const btns = (p, names) => p.evaluate((ns) => ns.map((t) => { const el = [...document.querySelectorAll('.screen button')].find((x) => x.textContent.trim().endsWith(t)); if (!el) return null;
  const bb = el.getBoundingClientRect(); const r = document.createRange(); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; const q = [];
  while ((n = w.nextNode())) { if (!n.data.trim()) continue; r.selectNodeContents(n); q.push(...[...r.getClientRects()].filter((x) => x.width > 1)); }
  const tops = q.map((x) => x.top).sort((a, c) => a - c); let lines = tops.length ? 1 : 0; for (let i = 1; i < tops.length; i++) if (tops[i] - tops[i - 1] > 8) lines++; const mids = { size: lines };
  return { t, top: Math.round(bb.top), left: Math.round(bb.left), right: Math.round(bb.right), w: Math.round(bb.width), h: Math.round(bb.height), lines: mids.size, in: bb.left >= 0 && bb.right <= innerWidth + 0.5 }; }), names);
// every "about N min" inside the given elements: do "about" and "min" share a line, with no-break spaces between?
const mins = (p, sel) => p.evaluate((s) => { const out = []; for (const el of document.querySelectorAll(s)) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; const full = el.textContent; if (!/about\s\d+\smin/.test(full)) continue;
  const r = document.createRange(); const nodes = []; while ((n = w.nextNode())) nodes.push(n);
  // number and "min" may sit in neighbouring text nodes: measure the last digit and the "m" of min
  let digit = null, m = null; let seen = '';
  for (const node of nodes) { for (let i = 0; i < node.data.length; i++) { seen += node.data[i]; if (/about$/.test(seen)) { r.setStart(node, i); r.setEnd(node, i + 1); digit = r.getBoundingClientRect(); } if (!m && /about\s\d+\smin$/.test(seen)) { r.setStart(node, i); r.setEnd(node, i + 1); m = r.getBoundingClientRect(); } } }
  out.push({ t: full.trim().slice(0, 50), nb: /about\u00a0\d+\u00a0min/.test(full), same: !!digit && !!m && Math.abs(digit.top - m.top) < 4, in: el.getBoundingClientRect().right <= innerWidth + 0.5 }); } return out; }, sel);
const plan = emptySeed(NOW); plan.profile.createdAt = NOW.getTime(); plan.plan = { ...buildProgram(plan.profile), startedAt: NOW.getTime() - 1000 };
const rich = richSeed(NOW); rich.settings.badgesSeen = ['x'];
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1], [375, 1.3], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  let p = await openApp(b, PORT, structuredClone(rich), { errs, width, scale: 1 }); await zoomTo(p, zoom);
  await tab(p, 'Workouts');
  for (const [names, seg] of [[['Log a walk', 'Past workouts'], null], [['New workout', 'Suggest one'], 'My workouts']]) {
    if (seg) { await p.locator('.screen .seg button', { hasText: seg }).first().tap(); await p.waitForTimeout(500); }
    const g = await btns(p, names); if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/btns-${seg ? 'mine' : 'body'}-${width}-${zoom}.png` });
    ok(g[0] && g[1], `${tag}: "${names[0]}" and "${names[1]}" are on Workouts`); if (!g[0] || !g[1]) continue;
    for (const x of g) ok(x.lines === 1 && x.h >= 48 && x.h <= Math.max(56, 2.6 * 17 * zoom) && x.in, `${tag}: "${x.t}" keeps its words on one line, 48 px or taller, on the screen (${x.lines} lines, ${x.h} tall)`);
    const side = Math.abs(g[0].top - g[1].top) < 4; const stacked = g[1].top >= g[0].top + g[0].h;
    ok(side || stacked, `${tag}: "${names[0]}" and "${names[1]}" sit side by side or one under the other`);
    if (side) ok(Math.abs(g[0].w - g[1].w) <= 2 && g[1].left >= g[0].right + 8, `${tag}: side by side they are the same width with a gap (${g[0].w}, ${g[1].w})`);
    if (stacked) ok(g[0].w >= width - 34 && g[1].w >= width - 34 && g[1].top - g[0].top - g[0].h >= 8, `${tag}: stacked they are full width with a gap (${g[0].w}, ${g[1].w})`);
    if (zoom === 1 && width >= 375) ok(side, `${tag}: at normal text on an iPhone they stay side by side, as before`);
    if (zoom === 1.3 || width === 320) ok(stacked, `${tag}: at large text or on a 320 px phone they sit one under the other`);
  }
  const m1 = await mins(p, '.screen .card .small, .screen .card .tiny');
  ok(m1.length >= 4, `${tag}: My workouts shows "about N min" on the saved workout and the gentle resets (${m1.length})`);
  for (const x of m1) ok(x.nb && x.same && x.in, `${tag}: "${x.t}" keeps "about N min" together`);
  await p.context().close();
  p = await openApp(b, PORT, structuredClone(plan), { errs, width, scale: 1 }); await zoomTo(p, zoom); await p.waitForTimeout(300);
  const m2 = await mins(p, '.hero-card .small');
  ok(m2.length === 1, `${tag}: the 4-week plan card on Home says "about N min" (${m2.length})`);
  for (const x of m2) ok(x.nb && x.same && x.in, `${tag}: Home plan card "${x.t}" keeps "about N min" together`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/btns-home-${width}-${zoom}.png` });
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishbtns OK'); process.exit(bad ? 1 : 0);
