// Plan step 3 (appearance), pass 51 (2026-12-28). Lift screens from E1.7, E1.8 and the track card in setup, on small phones and at large text.
// (1) Progress, "This week's training": a muscle group's name is never split inside a word ("Shoulde/rs" at 320 px with large text),
//     and "0 · None yet" stays in one piece (it drops under the name, at the right, when the two do not fit).
// (2) Progress, Personal bests: when "Estimated 1-rep max" needs two lines, both start at the left like the rest of the row (they were centered).
// (3) Setup, "You're all set": "Lock In" is never split over two lines.
import { chromium, serve, openApp, richSeed, NOW, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5701; const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; const KG = 1 / 2.2046226;
// per word: is it on one line; whole text: how many lines, and the left edge of each line (text nodes only)
const TEXT = `(el) => { const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const tops = new Map(); let whole = true; const W = document.documentElement.clientWidth; let inside = true;
  for (let n = tw.nextNode(); n; n = tw.nextNode()) for (const m of n.textContent.matchAll(/\\S+/g)) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const mine = new Set();
    for (const q of r.getClientRects()) if (q.width > 0.5) { const k = Math.round(q.top / 4); mine.add(k); tops.set(k, Math.min(tops.get(k) ?? 1e9, q.left)); if (q.left < -0.5 || q.right > W + 0.5) inside = false; } if (mine.size > 1 && !m[0].includes('-')) whole = false; }
  return { lines: tops.size, lefts: [...tops.values()], whole, inside }; }`;
const zoomTo = (p, z) => (z === 1 ? null : p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, z));
for (const [width, zoom, dark] of [[320, 1], [320, 1.3], [320, 1.6], [320, 1.6, true], [375, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%${dark ? ' dark' : ''}`;
  const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.profile.track = 'lift'; s.profile.units = 'imperial'; s.profile.equipment = ['gym'];
  for (const n of [2, 5, 9]) s.history.push({ id: 'L' + n, name: 'Push day', date: ds(n), startedAt: NOW.getTime() - n * 864e5, endedAt: NOW.getTime() - n * 864e5 + 3e6, durationSec: 3000, totalSets: 7, volume: 3000, prs: [], exercises: [
    { exId: 'barbell-back-squat', name: 'Barbell Back Squat', sets: [1, 2, 3, 4].map(() => ({ weight: (215 + n) * KG, reps: 5, done: true })) }, { exId: 'barbell-bench-press', name: 'Barbell Bench Press', sets: [1, 2, 3].map(() => ({ weight: 135 * KG, reps: 8, done: true })) }] });
  s.history.sort((x, y) => (x.date < y.date ? -1 : 1));
  let p = await openApp(b, PORT, s, { errs, width, scale: 1, dark: !!dark, path: '/#progress' }); await zoomTo(p, zoom); await p.locator('#training-week').waitFor(); await p.waitForTimeout(300);
  // (1) this week's training
  const rows = await p.evaluate((TEXT) => { const text = eval(TEXT); return [...document.querySelectorAll('#training-week [data-mg]')].map((r) => { const c = r.closest('.card').getBoundingClientRect(), nm = r.querySelector('b'), st = r.querySelector('span'), sr = st.getBoundingClientRect(), nr = nm.getBoundingClientRect();
    return { name: nm.textContent, n: text(nm), st: st.textContent, s: text(st), in: sr.right <= c.right - 1 && nr.left >= c.left + 1 && sr.left >= c.left + 1, right: Math.abs(sr.right - (c.right - parseFloat(getComputedStyle(r.closest('.card')).paddingRight))) < 1.5 }; }); }, TEXT);
  ok(rows.length === 7, `${tag}: seven muscle groups in "This week's training" (${rows.length})`);
  for (const r of rows) { ok(r.n.whole && r.n.inside, `${tag}: "${r.name}" is not split inside a word`); ok(r.s.lines === 1 && r.in, `${tag}: "${r.st}" beside ${r.name} is in one piece, inside the card`); ok(r.right, `${tag}: "${r.st}" sits at the right edge of the card`); }
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `${tag}: Progress has no sideways scroll`);
  if (process.env.SHOTS) { await p.evaluate(() => document.querySelector('#training-week').scrollIntoView()); await p.screenshot({ path: `${process.env.SHOTS}/week-${width}-${zoom}${dark ? 'd' : ''}.png` }); }
  // (2) the link under a personal best
  const links = await p.evaluate((TEXT) => { const text = eval(TEXT); return [...document.querySelectorAll('[data-e1rm]')].map((x) => { const r = x.getBoundingClientRect(); const nm = x.parentElement.querySelector('b').getBoundingClientRect(); return { ...text(x), l: r.left, h: r.height, nameL: nm.left }; }); }, TEXT);
  ok(links.length === 3, `${tag}: three personal bests have an "Estimated 1-rep max" link (${links.length})`);
  for (const l of links) { ok(l.lefts.every((x) => Math.abs(x - l.nameL) < 1.5), `${tag}: every line of "Estimated 1-rep max" starts at the left, under the name (${l.lefts.map(Math.round)} vs ${Math.round(l.nameL)})`); ok(l.h >= 48 && l.whole && l.inside, `${tag}: the link is 48 px tall, words whole (${l.h} px, whole ${l.whole}, inside ${l.inside})`); }
  await p.locator('[data-e1rm]').first().click(); await p.locator('#e1rm-sheet').waitFor(); ok(await p.locator('#e1rm-sheet [data-best]').count() === 1, `${tag}: the link still opens the sheet with one personal best`);
  await p.context().close();
  // (3) setup: "Lock In" in one piece
  p = await openApp(b, PORT, { version: 1 }, { errs, width, scale: 1, dark: !!dark }); await zoomTo(p, zoom);
  const cont = async () => { await p.getByRole('button', { name: /Continue/ }).tap(); await p.waitForTimeout(300); };
  await p.getByRole('button', { name: /Get started/ }).tap(); await p.waitForTimeout(300);
  await p.getByPlaceholder('Your first name').fill('Ann'); await cont(); await p.getByLabel('Age').fill('32'); await cont();
  await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('5'); await p.getByLabel('Weight').fill('150'); await cont();
  await p.getByRole('button', { name: /Feel healthier/ }).tap(); await cont();
  for (let i = 0; i < 8 && !(await p.locator('#setup-track').count()); i++) { const k = p.getByRole('button', { name: /Skip this one/ }); if (await k.count()) await k.tap(); else await cont(); await p.waitForTimeout(300); }
  for (let k = 0; k < 3 && !/Lock\sIn/.test(await p.locator('#setup-track b').first().textContent()); k++) { await p.locator('#track-change').tap(); await p.waitForTimeout(300); }
  await p.waitForTimeout(500);
  const t = await p.evaluate((TEXT) => { const text = eval(TEXT), el = document.querySelector('#setup-track b'); const c = el.closest('.card').getBoundingClientRect(), r = el.getBoundingClientRect(), ch = document.querySelector('#track-change').getBoundingClientRect(); return { t: el.textContent, ...text(el), in: r.left >= c.left && r.right <= ch.left + 0.5 }; }, TEXT);
  ok(/^Lock\sIn$/.test(t.t), `${tag}: the track card can show Lock In (${t.t})`);
  ok(t.lines === 1 && t.inside && t.in, `${tag}: "Lock In" is on one line and does not run under "Change" (${t.lines} lines)`);
  ok(await p.locator('#setup-nudge').count() === 1, `${tag}: the nudge card shows for Lock In`);
  if (process.env.SHOTS) await p.locator('#setup-track').screenshot({ path: `${process.env.SHOTS}/lockin-${width}-${zoom}${dark ? 'd' : ''}.png` });
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? `FAILED (${bad})` : 'polishlift2 ok'); process.exit(bad ? 1 : 0);
