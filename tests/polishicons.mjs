// Plan step 3 (appearance), thirty-fourth pass (2026-12-23). Three buttons with a small picture before their words:
// Nutrition "Copy all food from yesterday", a meal's "Same as yesterday (...)", and Profile "Add to my calendar".
// When the words take two or three lines, the picture sits right before the first word, not far away at the left edge.
// Pass 56 (2026-12-30): since the owner's bigger text (v418) these words no longer fit one line on the narrowest phones; they wrap in whole words, centered, which is fine.
import { chromium, serve, richSeed, IOS_UA, NOW, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5687, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const words = `(bt) => { const tops = new Set(); let l = 1e9, r = 0, fl = 1e9, ft = 1e9, fb = 0;
  const w = document.createTreeWalker(bt, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 0) { tops.add(Math.round(q.top / 4)); l = Math.min(l, q.left); r = Math.max(r, q.right);
    if (q.top < ft - 4) { ft = q.top; fb = q.bottom; fl = q.left; } else if (Math.abs(q.top - ft) <= 4) fl = Math.min(fl, q.left); } }
  const br = bt.getBoundingClientRect(), sv = bt.querySelector('svg'), sr = sv && sv.getBoundingClientRect();
  return { t: bt.innerText.trim(), lines: tops.size, air: Math.round(Math.min(l - br.left, br.right - r)), w: Math.round(br.width), h: Math.round(br.height),
    icon: sr ? { gap: Math.round(fl - sr.right), inLine: sr.top >= ft - 6 && sr.bottom <= fb + 6, left: Math.round(sr.left - br.left) } : null }; }`;
async function phone(seed, width, zoom) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.zoom) + 'px'; }); }, { seed, zoom });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000); return p;
}
const shot = async (p, n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); };
// Nothing logged today; yesterday has a breakfast, a lunch and a dinner of 12 foods (the longest words the button can show).
const mk = () => { const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.settings.planCardHidden = true; delete s.diary[ds(0)];
  s.diary[ds(1)].dinner = Array.from({ length: 12 }, (_, i) => ({ id: 'd' + i, name: 'Food ' + i, serving: '1 cup', qty: 1, calories: 104, protein: 5, carbs: 5, fat: 5 })); return s; };
const check = (tag, what, m, oneLine) => { const say = `${m.lines} line(s), picture ${m.icon && m.icon.gap} px before the first word, ${m.w}x${m.h}, air ${m.air}`;
  ok(m.icon && m.icon.gap >= 2 && m.icon.gap <= 14, `${tag}: ${what}: the picture sits right before the first word (${say})`);
  ok(m.icon && m.icon.inLine, `${tag}: ${what}: the picture is level with the first line of words (${say})`);
  ok(m.h >= 48 && m.air >= 8 && m.icon && m.icon.left >= 8, `${tag}: ${what}: 48 px tall or more, air at both sides (${say})`);
  if (oneLine) ok(m.lines <= 2, `${tag}: ${what}: two lines at most at normal text (${say})`); };
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`, n = `${width}-${zoom}`;
  const p = await phone(mk(), width, zoom); await p.click('.tabbar >> text=Nutrition'); await p.waitForTimeout(600);
  const all = p.locator('#copy-whole-day'); await all.scrollIntoViewIfNeeded();
  check(tag, 'Nutrition, "Copy all food from yesterday"', await all.evaluate((el, w) => eval(w)(el), words), zoom === 1 && width >= 375);
  await shot(p, 'copyall-' + n);
  const same = p.locator('button.btn', { hasText: 'Same as yesterday' });
  ok(await same.count() === 3, `${tag}: three meals offer "Same as yesterday" (${await same.count()})`);
  for (let i = 0; i < await same.count(); i++) { await same.nth(i).scrollIntoViewIfNeeded(); const m = await same.nth(i).evaluate((el, w) => eval(w)(el), words);
    ok(/\d\u00a0kcal\)$/.test(await same.nth(i).evaluate((el) => el.textContent.trim())), `${tag}: "${m.t}": the number and "kcal" stay together`);
    check(tag, `Nutrition, "${m.t}"`, m, zoom === 1 && width >= 390 && i < 2); if (i === 2) await shot(p, 'same-' + n); }
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: Nutrition: no sideways scroll`);
  if (width === 320 && zoom === 1.6) { await same.first().click(); await p.waitForTimeout(400);
    const d = await p.evaluate((k) => JSON.parse(localStorage.getItem('unfold:v1')).diary[k], ds(0));
    ok(d && d.breakfast && d.breakfast.length === 1 && d.breakfast[0].name === 'Oatmeal', `${tag}: "Same as yesterday" still copies that meal`); }
  if (width === 375) { await all.click(); await p.waitForTimeout(400);
    const d = await p.evaluate((k) => JSON.parse(localStorage.getItem('unfold:v1')).diary[k], ds(0));
    ok(d && d.breakfast.length === 1 && d.lunch.length === 1 && d.dinner.length === 12, `${tag}: "Copy all food from yesterday" still copies the whole day`); }
  await p.click('.tabbar >> text=Profile'); await p.waitForTimeout(400);
  await p.getByText('Calendar reminders').first().click(); await p.waitForTimeout(500);
  const cal = p.locator('button.btn', { hasText: 'Add to my calendar' }).first(); await cal.scrollIntoViewIfNeeded();
  check(tag, 'Profile, "Add to my calendar"', await cal.evaluate((el, w) => eval(w)(el), words), zoom <= 1.3);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: Calendar reminders: no sideways scroll`);
  await shot(p, 'cal-' + n);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? `polishicons: ${bad} FAILED` : 'polishicons: all passed'); process.exit(bad ? 1 : 0);
