// Plan step 3 (appearance), forty-first pass (2026-12-25). "Your 4-week plan" sheet, the question "Anything we should go easy on?":
// the six answers sat two to a row at every size, so on a 320 px phone at 130% text and above "Shoulders" broke as "Shoulder" / "s".
// They now go one to a row when two do not fit, exactly as the same question does in the setup quiz. Same words, same answers stored.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5694, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.badgesSeen = ['x'];
const WANT = ['Knees', 'Lower back', 'Shoulders', 'Hips', 'Wrists', 'None of these'];
let one = 0, two = 0;
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.45], [320, 1.6], [360, 1.3], [375, 1], [375, 1.6], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const ctx = await b.newContext({ viewport: { width, height: 900 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.zoom) + 'px'; }); }, { seed, zoom });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(1000);
  await p.locator('h3', { hasText: 'Get your' }).locator('xpath=ancestor::div[contains(@class,"card")][1]').locator('button').first().tap();
  await p.locator('.sheet .option').first().tap(); await p.locator('.sheet').getByRole('button', { name: /Continue/ }).tap();
  await p.locator('.sheet h3', { hasText: 'Anything we should go easy on?' }).waitFor(); await p.waitForTimeout(300);
  const r = await p.locator('.sheet .grid2 .option').evaluateAll((els) => els.map((el) => { const bEl = el.querySelector('b'); const n = bEl.firstChild; const s = n.data; let split = 0;
    for (const m of s.matchAll(/\S+/g)) { const tops = new Set(); for (let i = m.index; i < m.index + m[0].length; i++) { const q = document.createRange(); q.setStart(n, i); q.setEnd(n, i + 1); tops.add(Math.round(q.getClientRects()[0].top / 4)); } if (tops.size > 1) split++; }
    const br = el.getBoundingClientRect(); const sr = el.closest('.sheet').getBoundingClientRect(); return { txt: s, split, l: br.left, r: br.right, t: Math.round(br.top), h: br.height, sl: sr.left, sr: sr.right }; }));
  ok(JSON.stringify(r.map((x) => x.txt)) === JSON.stringify(WANT), `${tag}: the six answers read the same words (${r.map((x) => x.txt).join(', ')})`);
  for (const x of r) { ok(x.split === 0, `${tag}: "${x.txt}" has no word broken over two lines`); ok(x.h >= 48 && x.l >= x.sl - 1 && x.r <= x.sr + 1 && x.r <= width + 1, `${tag}: "${x.txt}" is 48 px tall or more and inside the sheet`); }
  const cols = r.length ? r.filter((x) => x.t === r[0].t).length : 0; ok(cols === 1 || cols === 2, `${tag}: the answers sit one or two to a row (${cols})`); if (cols === 1) one++; else if (cols === 2) two++;
  if (cols === 2) ok(Math.abs((r[0].r - r[0].l) - (r[1].r - r[1].l)) < 2, `${tag}: two answers in a row are the same width`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: no sideways scroll`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/easy-${tag.replace(/\W+/g, '-')}.png` });
  // the answers still work: Shoulders on, then "None of these" clears it
  const sh = p.locator('.sheet .grid2 .option', { hasText: 'Shoulders' }); await sh.scrollIntoViewIfNeeded(); await sh.tap(); await p.waitForTimeout(150);
  ok(await sh.evaluate((e) => e.classList.contains('on')), `${tag}: tapping Shoulders selects it`);
  const none = p.locator('.sheet .grid2 .option', { hasText: 'None of these' }); await none.scrollIntoViewIfNeeded(); await none.tap(); await p.waitForTimeout(150);
  ok(await none.evaluate((e) => e.classList.contains('on')) && !(await sh.evaluate((e) => e.classList.contains('on'))), `${tag}: "None of these" clears it`);
  const cont = p.locator('.sheet').getByRole('button', { name: /Continue/ }); await cont.scrollIntoViewIfNeeded(); const cb = await cont.boundingBox(); ok(cb && cb.height >= 48 && cb.y + cb.height <= 901, `${tag}: Continue can be reached`);
  await ctx.close();
}
ok(one >= 1 && two >= 1, `the answers go one to a row at some sizes and two at others, so the check means something (${one}, ${two})`);
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? `polisheasy: ${bad} FAILED` : `polisheasy: all passed (one to a row at ${one} sizes, two at ${two})`); process.exit(bad ? 1 : 0);
