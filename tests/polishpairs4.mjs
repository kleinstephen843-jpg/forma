// Plan step 3 (appearance), thirty-third pass (2026-12-22). Home "Plan your week" card: "Open planner" / "Not today"
// stay on one line each (side by side while both fit, otherwise stacked). Profile, Back up & restore: when a button's
// words take two lines, its arrow sits right before the first word instead of far away at the left edge.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5686, ORIGIN = `http://127.0.0.1:${PORT}`, SUN = new Date(2026, 11, 6, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const words = `(bt) => { const tops = new Set(); let l = 1e9, r = 0, fl = 1e9, ft = 1e9, fb = 0;
  const w = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 0) { tops.add(Math.round(q.top / 4)); l = Math.min(l, q.left); r = Math.max(r, q.right);
    if (q.top < ft - 4) { ft = q.top; fb = q.bottom; fl = q.left; } else if (Math.abs(q.top - ft) <= 4) fl = Math.min(fl, q.left); } }
  const br = bt.getBoundingClientRect(), sv = bt.querySelector('svg'), sr = sv && sv.getBoundingClientRect();
  return { t: bt.innerText.trim(), lines: tops.size, air: Math.round(Math.min(l - br.left, br.right - r)), w: Math.round(br.width), h: Math.round(br.height), top: Math.round(br.top), left: br.left, right: br.right,
    icon: sr ? { gap: Math.round(fl - sr.right), inLine: sr.top >= ft - 6 && sr.bottom <= fb + 6, left: Math.round(sr.left - br.left) } : null }; }`;
const pair = (p, name) => p.evaluate(([name, words]) => { const f = eval(words);
  const g = [...document.querySelectorAll('.grid2')].find((x) => x.children.length === 2 && [...x.children].every((c) => c.matches('button.btn')) && [...x.children].some((c) => c.innerText.trim() === name)); if (!g) return null;
  g.scrollIntoView({ block: 'center' }); const gr = g.getBoundingClientRect();
  return { row: Math.round(gr.width), side: document.documentElement.scrollWidth > innerWidth + 1, btns: [...g.children].map((bt) => { const o = f(bt); o.inside = o.left >= gr.left - 1 && o.right <= gr.right + 1; return o; }) }; }, [name, words]);
async function phone(seed, width, zoom, when) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.clock.setFixedTime(when);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.zoom) + 'px'; }); }, { seed, zoom });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000); return p;
}
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); };
const mk = (when) => { const s = richSeed(when); s.settings.onboarded = true; s.settings.badgesSeen = ['x']; s.settings.planCardHidden = true; return s; };
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`, n = `${width}-${zoom}`;
  // Home on a Sunday: "Plan your week"
  let p = await phone(mk(SUN), width, zoom, SUN);
  const r = await pair(p, 'Open planner'), what = 'Home, Plan your week';
  ok(r && r.btns.length === 2 && r.btns[0].t === 'Open planner' && r.btns[1].t === 'Not today', `${tag}: ${what}: the two buttons are there`);
  if (r) { const [a, z] = r.btns, say = r.btns.map((x) => `${x.t}: ${x.lines} line(s), ${x.air} px air, ${x.w}x${x.h}`).join('; ');
    ok(a.lines === 1 && z.lines === 1, `${tag}: ${what}: each button's words are on one line (${say})`);
    ok(a.air >= 8 && z.air >= 8, `${tag}: ${what}: 8 px of air or more beside the words (${say})`);
    ok(a.h >= 48 && z.h >= 48, `${tag}: ${what}: both are 48 px tall or more (${say})`);
    ok(a.inside && z.inside && !r.side, `${tag}: ${what}: both stay inside the row, no sideways scroll`);
    if (a.top === z.top) { ok(Math.abs(a.w + z.w + 12 - r.row) <= 2, `${tag}: ${what}: side by side they fill the row (${a.w} + ${z.w} of ${r.row})`);
      if (zoom === 1 && width >= 375) ok(Math.abs(a.w - z.w) <= 1, `${tag}: ${what}: at normal text the two are the same width (${a.w}, ${z.w})`); }
    else ok(Math.abs(a.w - r.row) <= 1 && Math.abs(z.w - r.row) <= 1, `${tag}: ${what}: stacked, each is the full width (${a.w}, ${z.w} of ${r.row})`); }
  await shot(p, 'sunday-' + n);
  if (width === 320 && zoom === 1.6) { await p.getByRole('button', { name: 'Not today' }).click(); await p.waitForTimeout(300);
    ok(await p.locator('#sunday-plan').count() === 0, `${tag}: "Not today" still hides the card`); }
  if (width === 390 && zoom === 1) { await p.getByRole('button', { name: 'Open planner' }).click(); await p.waitForTimeout(500);
    ok(/Coming up|Past workouts/.test(await p.locator('body').innerText()), `${tag}: "Open planner" still opens the planner`); }
  await p.context().close();
  // Profile, Back up & restore: the two buttons with an arrow
  p = await phone(mk(NOW), width, zoom, NOW); await p.click('.tabbar >> text=Profile'); await p.waitForTimeout(400);
  await p.getByText('Back up & restore').first().click(); await p.waitForTimeout(500);
  for (const name of ['Download my backup', 'Restore from a backup']) {
    const bt = p.locator('.sheet button.btn', { hasText: name }).last(); await bt.scrollIntoViewIfNeeded(); await p.waitForTimeout(100);
    const m = await bt.evaluate((el, words) => eval(words)(el), words), say = `${m.lines} line(s), arrow ${m.icon && m.icon.gap} px before the first word, ${m.w}x${m.h}`;
    ok(m.icon && m.icon.gap >= 2 && m.icon.gap <= 14, `${tag}: Back up, "${name}": the arrow sits right before the first word (${say})`);
    ok(m.icon && m.icon.inLine, `${tag}: Back up, "${name}": the arrow is level with the first line of words (${say})`);
    ok(m.h >= 48 && m.air >= 8 && m.icon && m.icon.left >= 8, `${tag}: Back up, "${name}": 48 px tall or more, air at both sides (${say}, air ${m.air})`);
    if (zoom === 1 && width >= 375) ok(m.lines === 1, `${tag}: Back up, "${name}": one line at normal text (${say})`);
  }
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: Back up: no sideways scroll`);
  await shot(p, 'backup-' + n);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `${bad} FAILED` : 'polishpairs4: ALL PASS'); process.exit(bad ? 1 : 0);
