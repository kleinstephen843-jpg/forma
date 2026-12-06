// LB4 (first-time walk-through): three things a brand-new 55-year-old found unclear, kept fixed.
// 1. Home "This week" never shows a dash for a missing plan. 2. The body map says what to do above the figure, on the first screen.
// 3. Chart axes use plain numbers ("1,000"), not "1.0k". 4. At 160% text the Workouts switch does not split "workouts" across two lines.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5492); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS;
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const seed = emptySeed(); seed.profile.days = [];
  const p = await openApp(b, 5492, seed, { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  const wk = await p.locator('#week-count').innerText();
  ok(!/—|undefined|NaN/.test(wk) && /done/.test(wk), 'Home week count reads plainly: ' + wk);
  await p.getByRole('button', { name: /^Workouts/ }).last().tap(); await p.waitForTimeout(500);
  const hint = p.locator('#map-hint');
  ok(await hint.count() === 1, 'body map hint is shown');
  const pos = await p.evaluate(() => { const h = document.querySelector('#map-hint').getBoundingClientRect(); const s = document.querySelector('.body-stage').getBoundingClientRect(); return { hintBottom: h.bottom, stageTop: s.top, vh: innerHeight, fs: parseFloat(getComputedStyle(document.querySelector('#map-hint')).fontSize) }; });
  ok(pos.hintBottom <= pos.stageTop + 1 && pos.fs >= 14, 'hint sits above the figure at a readable size: ' + JSON.stringify(pos));
  if (zoom === 1) ok(pos.hintBottom < pos.vh - 90, 'hint is on the first screen, above the tab bar: ' + JSON.stringify(pos));
  const seg = await p.evaluate(() => [...document.querySelectorAll('.seg button')].map((b) => { const r = document.createRange(); r.selectNodeContents(b); const lines = new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; return { t: b.textContent.trim(), lines, words: b.textContent.trim().split(/\s+/).length }; }));
  ok(seg.length === 3 && seg.every((x) => x.lines <= x.words), 'Body map / My workouts / Plan never break in the middle of a word: ' + JSON.stringify(seg));
  if (shots) await p.screenshot({ path: `${shots}/map-${dark ? 'dark' : 'light'}-${zoom}.png` });
  await p.locator('[data-muscle="chest"]').first().tap(); await p.waitForTimeout(300);
  ok(await p.locator('#map-hint').count() === 0 && await p.locator('.body-label').count() === 1, 'once a muscle is picked the hint gives way to its name');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(500);
  const axis = await p.locator('svg text').evaluateAll((els) => els.map((e) => e.textContent || ''));
  if (zoom === 1) ok(axis.some((t) => /^\d,\d{3}$/.test(t.trim())) && !axis.some((t) => /\dk$/.test(t.trim())), 'calorie chart axis uses plain numbers: ' + axis.join(' '));
  else ok(axis.some((t) => /^\d\.\dk$/.test(t.trim())), 'at very large text the axis keeps the short form so it fits: ' + axis.join(' '));
  const fit = await p.evaluate(() => [...document.querySelectorAll('svg text')].filter((t) => /^\d[,.]\d+k?$/.test(t.textContent.trim())).every((t) => t.getBoundingClientRect().left >= t.closest('.card').getBoundingClientRect().left + 2));
  ok(fit, 'axis numbers stay inside their card');
  if (shots) { await p.locator('svg text').last().scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/chart-${dark ? 'dark' : 'light'}-${zoom}.png` }); await p.getByRole('button', { name: /^Home/ }).last().tap(); await p.waitForTimeout(300); await p.locator('#week-count').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/week-${dark ? 'dark' : 'light'}-${zoom}.png` }); }
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'lb4 OK'); process.exit(bad ? 1 : 0);
