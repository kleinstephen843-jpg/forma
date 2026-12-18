// Plan step 3 (appearance), twentieth pass (2026-12-18). "What can I make?" (members' sheet on Meal ideas).
// (1) "Fridge photo" and "From Photos" each keep their words on one line; side by side when both fit, one under the other when not.
// (2) No line starts with the joining dot: "How to make it · 10 min" and "about 15 minutes · a new idea".
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5673; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => p.evaluate((zz) => { document.documentElement.style.fontSize = (17 * zz) + 'px'; }, z);
const btn = (p, sel) => p.evaluate((s) => { const el = document.querySelector(s); if (!el) return null;
  const bb = el.getBoundingClientRect(); const r = document.createRange(); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; const q = [];
  while ((n = w.nextNode())) { if (!n.data.trim()) continue; r.selectNodeContents(n); q.push(...[...r.getClientRects()].filter((x) => x.width > 1)); }
  const tops = q.map((x) => x.top).sort((a, c) => a - c); let lines = tops.length ? 1 : 0; for (let i = 1; i < tops.length; i++) if (tops[i] - tops[i - 1] > 8) lines++;
  return { top: Math.round(bb.top), left: Math.round(bb.left), right: Math.round(bb.right), w: Math.round(bb.width), h: Math.round(bb.height), lines, in: bb.left >= 0 && bb.right <= innerWidth + 0.5 }; }, sel);
// every joining dot inside the given elements: is it on the line of the letter before it?
const dots = (p, sel) => p.evaluate((s) => { const out = []; const r = document.createRange();
  for (const el of document.querySelectorAll(s)) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; let prev = null;
    while ((n = w.nextNode())) for (let i = 0; i < n.data.length; i++) { const ch = n.data[i]; if (ch === '·' && prev) { r.setStart(n, i); r.setEnd(n, i + 1); const d = r.getBoundingClientRect(); r.setStart(prev[0], prev[1]); r.setEnd(prev[0], prev[1] + 1); const q = r.getBoundingClientRect(); out.push({ t: el.textContent.trim().slice(0, 40), same: Math.abs(d.top - q.top) < 6 && d.left > q.left }); } if (/\S/.test(ch) && ch !== '\u00a0') prev = [n, i]; } }
  return out; }, sel);
const member = richSeed(NOW); member.settings.onboarded = true; member.settings.badgesSeen = ['x'];
member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1], [375, 1.3], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const p = await openApp(b, PORT, structuredClone(member), { errs, width, scale: 1 });
  await p.context().route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":true,"status":"active"}' }));
  await p.evaluate(() => { window.__calls = 0; window.__formaFridgeMock = async () => { window.__calls++; return { idea: { name: 'Egg and rice skillet', minutes: 15, need: ['2 eggs', '1 cup cooked rice'], steps: ['Warm the oil in a pan.', 'Stir together and serve.'], tip: 'A pinch of pepper is nice.' }, ideasLeftToday: 5 }; }; });
  await zoomTo(p, zoom);
  await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Meal ideas/ }).first().tap(); await p.locator('#fridge-open').waitFor(); await p.locator('#fridge-open').tap(); await p.locator('#fridge-cam').waitFor(); await p.waitForTimeout(400);
  const g = [await btn(p, '#fridge-cam'), await btn(p, '#fridge-pick')];
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/fridge-${width}-${zoom}.png` });
  for (const [i, x] of g.entries()) ok(x.lines === 1 && x.h >= 48 && x.h <= Math.max(56, 2.6 * 17 * zoom) && x.in, `${tag}: "${['Fridge photo', 'From Photos'][i]}" keeps its words on one line, 48 px or taller, on the screen (${x.lines} lines, ${x.h} tall)`);
  const side = Math.abs(g[0].top - g[1].top) < 4; const stacked = g[1].top >= g[0].top + g[0].h;
  ok(side || stacked, `${tag}: the two photo buttons sit side by side or one under the other`);
  if (side) ok(Math.abs(g[0].w - g[1].w) <= 2 && g[1].left >= g[0].right + 8, `${tag}: side by side they are the same width with a gap (${g[0].w}, ${g[1].w})`);
  if (stacked) ok(g[0].w >= width - 34 && g[1].w >= width - 34 && g[1].top - g[0].top - g[0].h >= 8, `${tag}: stacked they are full width with a gap (${g[0].w}, ${g[1].w})`);
  if (zoom === 1 && width >= 375) ok(side, `${tag}: at normal text on an iPhone they stay side by side, as before`);
  if (zoom >= 1.3 || width === 320) ok(stacked, `${tag}: at large text or on a 320 px phone they sit one under the other`);
  for (const n of ['Eggs', 'Rice', 'Chicken']) await p.getByRole('button', { name: n, exact: true }).tap();
  await p.waitForTimeout(300);
  const d1 = await dots(p, '.fridge-match .btn');
  ok(d1.length >= 1 && d1.length <= 3, `${tag}: her matching recipes show, each with "How to make it · time" (${d1.length})`);
  for (const x of d1) ok(x.same, `${tag}: "${x.t}" does not start a line with the dot`);
  const mb = await p.evaluate(() => [...document.querySelectorAll('.fridge-match .btn')].map((e) => { const r = e.getBoundingClientRect(); return r.height >= 48 && r.left >= 0 && r.right <= innerWidth + 0.5; }));
  ok(mb.every(Boolean), `${tag}: each "How to make it" button is 48 px or taller and on the screen`);
  await p.locator('#fridge-more').tap(); await p.locator('#fridge-idea').waitFor();
  const d2 = await dots(p, '#fridge-idea .tiny');
  ok(d2.length === 1 && d2[0].same, `${tag}: "about 15 minutes · a new idea" does not start a line with the dot`);
  ok(await p.evaluate(() => window.__calls) === 1, `${tag}: the new idea was asked for once, only on her tap`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: no sideways scroll`);
  if (width === 320 && zoom === 1) { await p.locator('.fridge-match .btn').first().tap(); await p.locator('#recipe-view').waitFor(); ok(true, 'a matching recipe still opens'); }
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishfridge OK'); process.exit(bad ? 1 : 0);
