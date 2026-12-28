// Plan step 3 (appearance), eleventh pass (2026-12-15).
// (1) Finish screen: the workout time ("45 min", "<1 min") stays on one line inside its tile at every size, and the three tiles keep whole rows.
// (2) Setup quiz: "Skip this one" sits on a plain background, so the answers scrolling under it never show through its words.
import { chromium, serve, openApp, emptySeed, NOW, IOS_UA } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5664; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1.3], [390, 1], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const p = await openApp(b, PORT, emptySeed(NOW), { errs, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /Try a 5-minute stretch/ }).click(); await p.waitForTimeout(600);
  { const g = p.getByText('Got it', { exact: true }); if (await g.count()) await g.first().click({ timeout: 3000 }).catch(() => {}); }
  await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(300);
  { const s = p.getByRole('button', { name: 'Skip rest' }); if (await s.count()) await s.click(); await p.waitForTimeout(300); }
  await p.getByRole('button', { name: 'Finish' }).click(); await p.waitForTimeout(400); await p.getByRole('button', { name: 'Save & finish' }).click(); await p.waitForTimeout(900);
  ok(await p.getByText('Well done!').count(), `${tag}: the finish screen opens`);
  const t = await p.evaluate(() => { const box = document.querySelector('.f3'); if (!box) return null; const bw = box.getBoundingClientRect(); const rows = {};
    const it = [...box.children].map((c) => { const n = c.querySelector('.n'), l = c.querySelector('.l'), cr = c.getBoundingClientRect(); (rows[Math.round(cr.top)] ||= []).push(cr);
      const rects = (el) => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()]; }; const q = rects(n).concat(rects(l));
      return { t: n.textContent + ' ' + l.textContent, lines: new Set(rects(n).map((x) => Math.round(x.top))).size, in: Math.min(...q.map((x) => x.left)) >= cr.left + 1 && Math.max(...q.map((x) => x.right)) <= cr.right - 1 && cr.left >= 0 && cr.right <= innerWidth }; });
    return { it, full: Object.values(rows).every((r) => Math.min(...r.map((x) => x.left)) - bw.left < 2 && bw.right - Math.max(...r.map((x) => x.right)) < 2) }; });
  ok(t && t.it.length === 3 && t.it[0].t === '<1 min Time', `${tag}: the finish screen shows its three tiles, the time first (${t && t.it.map((x) => x.t).join(', ')})`);
  for (const x of (t ? t.it : [])) ok(x.lines === 1 && x.in, `${tag}: "${x.t}" has its number on one line, inside its tile`);
  ok(t && t.full, `${tag}: every row of tiles fills the width`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/finish-${width}-${zoom}.png`, fullPage: true });
  await p.context().close();
}
// (2) the quiz, walked to the first step with "Skip this one"
for (const [W, H, scale] of [[320, 568, 1], [320, 568, 1.6], [390, 844, 1]]) {
  const tag = `${W}px ${Math.round(scale * 100)}%`;
  const ctx = await b.newContext({ viewport: { width: W, height: H }, userAgent: IOS_UA, serviceWorkers: 'block' });
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message)); p.setDefaultTimeout(8000);
  const cont = async () => { await p.getByRole('button', { name: /Continue/ }).click(); await p.waitForTimeout(350); };
  await p.goto(`http://127.0.0.1:${PORT}/`); await p.getByText(/check with your doctor/i).waitFor(); await p.addStyleTag({ content: `html{font-size:${scale * 100}%}` });
  await p.getByRole('button', { name: /Get started/ }).click(); await p.getByPlaceholder('Your first name').fill('Anna'); await cont();
  await p.getByLabel('Age').fill('55'); await cont();
  await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('5'); await p.getByLabel('Weight').fill('150'); await cont(); await p.getByRole('button', { name: /Feel healthier/ }).click(); await cont(); // goals start empty since 2026-12-27: pick one
  await p.getByText('What do you want most?').waitFor(); await p.getByRole('button', { name: /Joints and balance/ }).click(); await cont();
  const skip = p.getByRole('button', { name: 'Skip this one' }); await skip.waitFor(); await p.evaluate(() => scrollTo(0, 120)); await p.waitForTimeout(200);
  const f = await p.evaluate(() => { const s = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Skip this one'); const foot = s.parentElement; const r = document.createRange(); r.selectNodeContents(s);
    const top = r.getBoundingClientRect().top - foot.getBoundingClientRect().top; const cs = getComputedStyle(foot); const m = /([\d.]+)px\)$/.exec(cs.backgroundImage);
    return { top, solid: m ? Number(m[1]) : null, fixed: cs.position === 'fixed', h: s.getBoundingClientRect().height, under: document.documentElement.scrollHeight > innerHeight }; });
  ok(f.fixed && f.h >= 48, `${tag}: "Skip this one" stays at the bottom of the quiz and is 48 px tall or more`);
  ok(f.solid !== null && f.solid <= f.top, `${tag}: the words "Skip this one" sit on a plain background (plain from ${f.solid} px, words start at ${Math.round(f.top)} px)`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/skip-${W}-${scale}.png` });
  await ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishfinish OK'); process.exit(bad ? 1 : 0);
