// Plan step 3 (appearance), pass 59 (2026-12-31). Seen on a 320 px phone at the largest text since the bigger type:
// 1. An ordinary long first name ("Christopher") broke in two in the Home greeting and the Profile title ("Christoph / er").
//    The name's size now stops growing where its longest word fits; short names are untouched.
// 2. Home, the plan card: "about 30 min" broke inside the word ("mi / n"). That line's size now stops growing at 7.5% of the screen width, so it fits.
// 3. Setup, "Your plan is ready": a line of moves could start with a dot. The dot now stays with the move before it.
// 4. Setup, "You're all set": the workout days read in tap order ("Fri, Tue"); they now read in week order, like the next screen.
import { chromium, serve, openApp, emptySeed, richSeed, NOW } from './lib/seed.mjs';
import { buildProgram } from '../js/programs.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5707; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, z);
// every word of an element on one line, and the element inside the screen
const words = (p, sel) => p.evaluate((sel) => { const el = document.querySelector(sel); if (!el) return null; let split = 0; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) for (const m of n.data.matchAll(/\S+/g)) { const tops = new Set(); for (let i = m.index; i < m.index + m[0].length; i++) { const q = document.createRange(); q.setStart(n, i); q.setEnd(n, i + 1); const c = q.getClientRects()[0]; if (c) tops.add(Math.round(c.top / 4)); } if (tops.size > 1) split++; }
  const r = document.createRange(); r.selectNodeContents(el); const br = r.getBoundingClientRect();
  return { split, right: br.right, fs: parseFloat(getComputedStyle(el).fontSize), side: document.documentElement.scrollWidth > innerWidth + 1, txt: el.textContent }; }, sel);
for (const [width, zoom, dark] of [[320, 1], [320, 1.3], [320, 1.6], [320, 1.6, true], [375, 1], [375, 1.6], [390, 1.3], [430, 1.6]]) {
  for (const name of ['Christopher', 'Bernadette Marie', 'Ann']) {
    const tag = `${width}px ${Math.round(zoom * 100)}% ${name}`;
    const seed = richSeed(NOW); seed.profile.name = name; seed.settings.badgesSeen = ['x'];
    const p = await openApp(b, PORT, seed, { errs, width, scale: 1, dark: !!dark }); await zoomTo(p, zoom); await p.waitForTimeout(350);
    const g = await words(p, '.greet-name'); const h1 = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('h1.greet')).fontSize));
    ok(g && g.txt === name, `${tag}: Home greets by name (${g && g.txt})`);
    ok(g && g.split === 0, `${tag}: Home, no word of the name is broken over two lines`);
    ok(g && g.right <= width + 0.5 && !g.side, `${tag}: Home, the name stays on the screen and nothing scrolls sideways`);
    ok(g && g.fs >= 20 && g.fs <= h1 + 0.5, `${tag}: Home, the name is 20 px or more and no bigger than the greeting (${g && Math.round(g.fs)} of ${Math.round(h1)})`);
    if (name === 'Ann' || (width >= 375 && zoom === 1)) ok(g && Math.abs(g.fs - h1) < 0.5, `${tag}: Home, the name is the full greeting size when it fits (${g && Math.round(g.fs)} of ${Math.round(h1)})`);
    if (process.env.SHOTS && name !== 'Ann') await p.screenshot({ path: `${process.env.SHOTS}/name-home-${tag.replace(/\W+/g, '-')}.png` });
    await p.locator('nav.tabbar').getByText(/profile/i).first().click(); await zoomTo(p, zoom); await p.waitForTimeout(350);
    const q = await words(p, '.screen .topbar h1');
    ok(q && q.txt === name && q.split === 0, `${tag}: Profile title is the name with no word broken (${q && q.txt}, ${q && q.split})`);
    ok(q && q.right <= width + 0.5 && !q.side && q.fs >= 20, `${tag}: Profile title stays on the screen, 20 px or more (${q && Math.round(q.fs)})`);
    if (name === 'Ann') ok(q && Math.abs(q.fs - 2.125 * 17 * zoom) < 0.6, `${tag}: Profile title keeps its full size for a short name (${q && q.fs})`);
    await p.context().close();
  }
  // 2. plan card on Home
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const plan = emptySeed(NOW); plan.profile.createdAt = NOW.getTime(); plan.plan = { ...buildProgram(plan.profile), startedAt: NOW.getTime() - 1000 };
  const p = await openApp(b, PORT, plan, { errs, width, scale: 1, dark: !!dark }); await zoomTo(p, zoom); await p.waitForTimeout(350);
  const m = await p.evaluate(() => { const el = [...document.querySelectorAll('.hero-card .small')].find((e) => /exercises/.test(e.textContent)); if (!el) return null; const t = el.textContent; const n = el.firstChild; const out = { t, split: 0, tops: [] };
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let x; const rects = []; while ((x = w.nextNode())) for (let i = 0; i < x.data.length; i++) { const q = document.createRange(); q.setStart(x, i); q.setEnd(x, i + 1); const c = q.getClientRects()[0]; rects.push([x.data[i], c ? Math.round(c.top / 4) : null]); }
    const s = rects.map((r) => r[0]).join(''); const at = s.search(/\d+\s+min/); const part = rects.slice(at, at + s.slice(at).match(/\d+\s+min/)[0].length).filter((r) => r[1] != null && r[0].trim()); out.split = new Set(part.map((r) => r[1])).size;
    const lines = {}; for (const r of rects) if (r[1] != null && r[0].trim()) (lines[r[1]] = lines[r[1]] || []).push(r[0]); out.starts = Object.values(lines).map((l) => l[0]); out.right = el.getBoundingClientRect().right; return out; });
  ok(m && /\d+ exercises\s·\sabout\s\d+\smin/.test(m.t), `${tag}: plan card still reads "N exercises · about N min" (${m && m.t})`);
  ok(m && m.split === 1, `${tag}: plan card, the minutes and "min" are on one line, unbroken`);
  ok(m && !m.starts.includes('·'), `${tag}: plan card, no line starts with a dot`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/name-plan-${tag.replace(/\W+/g, '-')}.png` });
  await p.context().close();
}
// 3 and 4. setup, days tapped out of order
for (const [width, zoom] of [[320, 1.6], [390, 1]]) {
  const tag = `setup ${width}px ${Math.round(zoom * 100)}%`;
  const p = await openApp(b, PORT, { version: 1 }, { errs, width, scale: 1 }); await zoomTo(p, zoom);
  const cont = async () => { await p.getByRole('button', { name: /Continue/ }).tap(); await p.waitForTimeout(300); };
  await p.getByRole('button', { name: /Get started/ }).tap(); await p.waitForTimeout(300);
  await p.getByPlaceholder('Your first name').fill('Ann'); await cont(); await p.getByLabel('Age').fill('52'); await cont();
  await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('5'); await p.getByLabel('Weight').fill('150'); await cont();
  await p.getByRole('button', { name: /Feel healthier/ }).tap(); await cont();
  for (let i = 0; i < 8 && !(await p.locator('#setup-track').count()); i++) {
    if (await p.getByText('Which days suit you for workouts?').count()) { // leave only Friday then add Tuesday: tap order Fri, Tue
      const chips = p.locator('.screen .chip'); const k = await chips.count(); for (let j = 0; j < k; j++) if (await chips.nth(j).getAttribute('aria-pressed') === 'true' || /\bon\b/.test(await chips.nth(j).getAttribute('class') || '')) await chips.nth(j).tap();
      await p.locator('.screen .chip', { hasText: /^Fri/ }).tap(); await p.locator('.screen .chip', { hasText: /^Tue/ }).tap(); await cont(); continue; }
    const s = p.getByRole('button', { name: /Skip this one/ }); if (await s.count()) await s.tap(); else await cont(); await p.waitForTimeout(300); }
  await zoomTo(p, zoom); await p.waitForTimeout(500);
  const note = await p.evaluate(() => { const el = [...document.querySelectorAll('.screen .card .small')].find((e) => /schedule/.test(e.textContent)); return el ? el.textContent : ''; });
  ok(/add it to your Tue, Fri schedule/.test(note), `${tag}: "You're all set" names the days in week order (${note.slice(-40)})`);
  await cont(); await p.getByText(/Your plan is ready/).waitFor(); await zoomTo(p, zoom); await p.waitForTimeout(500);
  const rows = await p.evaluate(() => [...document.querySelectorAll('.screen .card.mt8 .small')].map((el) => { const lines = {}; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) for (let i = 0; i < x.data.length; i++) { if (!x.data[i].trim()) continue; const q = document.createRange(); q.setStart(x, i); q.setEnd(x, i + 1); const c = q.getClientRects()[0]; if (c) { const k = Math.round(c.top / 4); (lines[k] = lines[k] || []).push(x.data[i]); } } return { t: el.textContent, starts: Object.values(lines).map((l) => l[0]) }; }));
  ok(rows.length >= 2 && rows.every((r) => /\s· /.test(r.t)), `${tag}: "Your plan is ready" lists each workout's moves with dots between (${rows.length})`);
  for (const r of rows) ok(!r.starts.includes('·'), `${tag}: no line of moves starts with a dot (${r.t.slice(0, 30)})`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: no sideways scroll`);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'polishname OK'); process.exit(bad ? 1 : 0);
