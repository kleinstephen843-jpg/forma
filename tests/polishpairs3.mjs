// Plan step 3 (appearance), thirty-second pass (2026-12-22). Four more side-by-side button pairs:
// Home "Log a meal" / "Not now" and "Personalise" / "Not now", and after a failed read in Add food
// "Change my words" / "Try again" (Describe your meal) and "New photo" / "Try again" (Read a nutrition label).
// Each button's words stay on one line with air beside them; the pair stays side by side while both fit, otherwise it stacks.
import { chromium, serve, richSeed, emptySeed, IOS_UA, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5685, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
// the two-button row that holds a button with this name, in the top sheet (or the page)
const pair = (p, name) => p.evaluate((name) => { const root = [...document.querySelectorAll('.sheet')].pop() || document.body;
  const g = [...root.querySelectorAll('.grid2')].find((x) => x.children.length === 2 && [...x.children].every((c) => c.matches('button.btn')) && [...x.children].some((c) => c.innerText.trim() === name)); if (!g) return null;
  g.scrollIntoView({ block: 'center' }); const gr = g.getBoundingClientRect();
  return { row: Math.round(gr.width), side: document.documentElement.scrollWidth > innerWidth + 1, btns: [...g.children].map((bt) => { const tops = new Set(); let l = 1e9, r = 0;
    const w = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 0) { tops.add(Math.round(q.top / 4)); l = Math.min(l, q.left); r = Math.max(r, q.right); } }
    const br = bt.getBoundingClientRect();
    return { t: bt.innerText.trim(), lines: tops.size, air: Math.round(Math.min(l - br.left, br.right - r)), w: Math.round(br.width), h: Math.round(br.height), top: Math.round(br.top), inside: br.left >= gr.left - 1 && br.right <= gr.right + 1 }; }) }; }, name);
const check = (tag, what, r, names, zoom, width) => {
  ok(r && r.btns.length === 2 && r.btns[0].t === names[0] && r.btns[1].t === names[1], `${tag}: ${what}: the two buttons are there (${r && r.btns.map((x) => x.t).join(' / ')})`); if (!r) return;
  const [a, z] = r.btns, say = r.btns.map((x) => `${x.t}: ${x.lines} line(s), ${x.air} px air, ${x.w}x${x.h}`).join('; ');
  ok(a.lines === 1 && z.lines === 1, `${tag}: ${what}: each button's words are on one line (${say})`);
  ok(a.air >= 8 && z.air >= 8, `${tag}: ${what}: 8 px of air or more beside the words (${say})`);
  ok(a.h >= 48 && z.h >= 48, `${tag}: ${what}: both are 48 px tall or more (${say})`);
  ok(a.inside && z.inside && !r.side, `${tag}: ${what}: both stay inside the row, no sideways scroll`);
  if (a.top === z.top) { ok(Math.abs(a.w + z.w + 12 - r.row) <= 2, `${tag}: ${what}: side by side they fill the row (${a.w} + ${z.w} of ${r.row})`);
    if (zoom === 1 && width >= 375) ok(Math.abs(a.w - z.w) <= 1, `${tag}: ${what}: at normal text the two are the same width (${a.w}, ${z.w})`); }
  else ok(Math.abs(a.w - r.row) <= 1 && Math.abs(z.w - r.row) <= 1, `${tag}: ${what}: stacked, each is the full width (${a.w}, ${z.w} of ${r.row})`);
};
async function phone(seed, width, zoom, fail) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.zoom) + 'px'; });
    if (o.fail) { window.__formaDescribeMock = async () => ({ is_food: false }); window.__formaLabelMock = async () => ({ is_label: false }); } }, { api: API, seed, zoom, fail });
  await ctx.route(API + '/**', async (route) => { const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify({ active: true, status: 'active' }) }); });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000); return p;
}
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); };
const member = richSeed(NOW); member.settings.onboarded = true; member.settings.badgesSeen = ['x']; member.settings.planCardHidden = true; member.settings.sundayPlanDismissed = '2026-12-03';
member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: NOW.getTime() };
const addFood = async (p) => { await p.click('.tabbar >> text=Nutrition'); await p.waitForTimeout(400); await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(500); };
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`, n = `${width}-${zoom}`;
  // Home, a brand new person: "Log your first meal"
  let s = emptySeed(NOW); s.settings.firstMealHintHidden = false; let p = await phone(s, width, zoom);
  check(tag, 'Home, Log your first meal', await pair(p, 'Log a meal'), ['Log a meal', 'Not now'], zoom, width); await shot(p, 'meal-' + n);
  if (width === 320 && zoom === 1.6) { await p.getByRole('button', { name: 'Not now' }).first().click(); await p.waitForTimeout(300);
    ok(await p.getByRole('button', { name: 'Log a meal' }).count() === 0, `${tag}: "Not now" still hides the first meal card`); }
  await p.context().close();
  // Home, starter settings: "Personalise" / "Not now"
  s = emptySeed(NOW); s.settings.starterDefaults = true; s.settings.starterHintHidden = false; p = await phone(s, width, zoom);
  check(tag, 'Home, Using starter settings', await pair(p, 'Personalise'), ['Personalise', 'Not now'], zoom, width); await shot(p, 'starter-' + n);
  await p.context().close();
  // Describe your meal, after a read that failed
  p = await phone(member, width, zoom, true); await addFood(p);
  await p.getByText('Describe your meal').click(); await p.waitForTimeout(400);
  await p.locator('textarea').fill('toast and coffee'); await p.click('button:has-text("Add it up")'); await p.waitForSelector('text=Change my words'); await p.waitForTimeout(300);
  check(tag, 'Describe your meal, after a failed read', await pair(p, 'Change my words'), ['Change my words', 'Try again'], zoom, width); await shot(p, 'describe-' + n);
  if (width === 320 && zoom === 1.6) { await p.getByRole('button', { name: 'Change my words' }).click(); await p.waitForTimeout(300);
    ok(await p.locator('textarea').inputValue() === 'toast and coffee', `${tag}: "Change my words" goes back to the words, still there`); }
  await p.context().close();
  // Read a nutrition label, after a read that failed
  p = await phone(member, width, zoom, true); await addFood(p);
  await p.getByText('Read a nutrition label').click(); await p.waitForTimeout(400);
  const b64 = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 60; c.height = 80; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 60, 80); return c.toDataURL('image/png').split(',')[1]; });
  await p.locator('input[type=file]').nth(1).setInputFiles({ name: 'label.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') }); await p.waitForTimeout(500);
  await p.getByRole('button', { name: /Read the label/ }).click(); await p.waitForSelector('text=New photo'); await p.waitForTimeout(300);
  check(tag, 'Read a nutrition label, after a failed read', await pair(p, 'New photo'), ['New photo', 'Try again'], zoom, width); await shot(p, 'label-' + n);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `${bad} FAILED` : 'polishpairs3: ALL PASS'); process.exit(bad ? 1 : 0);
