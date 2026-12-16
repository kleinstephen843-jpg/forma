// Plan step 3 (appearance), fourteenth pass (2026-12-16).
// A line of small grey words joined by dots ("8 weeks · 3 days a week · Beginner") never starts a new line with the dot:
// the dot stays with the word before it. Programs list, a program's week, My workouts, the gentle resets, the exercise list, Nutrition's meals.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5667; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const open = async (width, zoom, hash = 'workouts') => { const seed = richSeed(NOW); seed.settings.badgesSeen = ['x']; const p = await openApp(b, PORT, seed, { errs, width, scale: 1, path: '/#' + hash });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom); await p.waitForTimeout(300); return p; };
// For every dot in the matching elements: is it on the same line as the letter before it? Also: is the text inside its box?
const dots = (p, sel) => p.evaluate((sel) => { const out = { n: 0, lone: [], cut: [] };
  for (const el of document.querySelectorAll(sel)) { if (!el.textContent.includes('·')) continue;
    const box = el.getBoundingClientRect(); const all = document.createRange(); all.selectNodeContents(el); const tr = all.getBoundingClientRect();
    if (tr.left < box.left - 1 || tr.right > box.right + 1 || box.right > innerWidth) out.cut.push(el.textContent);
    const map = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) for (let k = 0; k < t.data.length; k++) map.push([t, k]);
    const s = el.textContent; const at = (k) => { const r = document.createRange(); r.setStart(map[k][0], map[k][1]); r.setEnd(map[k][0], map[k][1] + 1); return r.getBoundingClientRect(); };
    for (let i = s.indexOf('·'); i > 0; i = s.indexOf('·', i + 1)) { let j = i - 1; while (j > 0 && /\s/.test(s[j])) j--; if (/\s/.test(s[j])) continue;
      out.n++; if (Math.abs(at(i).top - at(j).top) > 3) out.lone.push(s); } }
  return out; }, sel);
const check = async (p, sel, tag, min) => { const d = await dots(p, sel);
  ok(d.n >= min, `${tag}: found the dotted lines (${d.n} dots)`);
  ok(d.lone.length === 0, `${tag}: no line starts with a dot: ${d.lone.slice(0, 2).join(' | ')}`);
  ok(d.cut.length === 0, `${tag}: every dotted line is whole, inside its card: ${d.cut.slice(0, 2).join(' | ')}`); };
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1], [390, 1], [430, 1.6]]) {
  const sz = `${width}px ${Math.round(zoom * 100)}%`;
  let p = await open(width, zoom);
  await p.locator('.muscle-pills .chip').nth(1).click(); await p.waitForTimeout(400);
  await check(p, '.ex-card .tiny', `Exercise list, ${sz}`, 3);
  await p.context().close(); p = await open(width, zoom, 'nutrition');
  await check(p, '.screen .tiny', `Nutrition, protein, carbs and fat under each meal, ${sz}`, 2);
  await p.context().close(); p = await open(width, zoom);
  await p.locator('.seg button').nth(1).click(); await p.waitForTimeout(400);
  await check(p, '.screen .card .small, .screen .card .tiny', `My workouts and the gentle resets, ${sz}`, 5);
  await p.locator('.seg button').nth(2).click(); await p.waitForTimeout(400);
  await p.getByText('Programs', { exact: true }).click(); await p.waitForTimeout(500);
  await check(p, '.sheet button.card .small', `Programs list, ${sz}`, 20);
  const nums = await p.evaluate(() => [...document.querySelectorAll('.sheet button.card .small')].filter((el) => { const full = el.textContent; const i = full.search(/\d+\s+days/); if (i < 0) return true;
    const at = (k) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { if (k < t.data.length) { const r = document.createRange(); r.setStart(t, k); r.setEnd(t, k + 1); return r.getBoundingClientRect().top; } k -= t.data.length; } };
    return Math.abs(at(i) - at(full.indexOf('days'))) > 3; }).length);
  ok(nums === 0, `Programs list, ${sz}: "3" stays on the same line as "days" (${nums} split)`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/dots-programs-${width}-${zoom}.png` });
  await p.locator('.sheet button.card').first().click(); await p.waitForTimeout(500);
  await check(p, '.sheet .card .small', `A program's first week, ${sz}`, 6);
  if (process.env.SHOTS) { await p.getByText('Start this program').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.SHOTS}/dots-program1-${width}-${zoom}.png` }); }
  ok(await p.getByText('Start this program').isVisible(), `A program, ${sz}: Start this program is there`);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishdots OK'); process.exit(bad ? 1 : 0);
