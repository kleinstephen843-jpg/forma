// Plan step 3 (appearance), pass 50 (2026-12-28). The new Lift screens (E1.3 to E1.5) on small phones and at large text.
// (1) Build a workout: the "Superset with the next move" tick is a proper 22 px box that sits beside its words (it was a 13 px box alone above them), the row is 48 px tall.
// (2) Player: "+ Add set", "+ Drop set" and "Remove last set" each stay on one line (the plus sign was alone on a line at large text) and inside the card;
//     in the warm-up card every "115 lb × 8" stays in one piece and no line starts with a dot.
// (3) Programs (Lift): a name's last "3×" is never alone on a line.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5700; const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; const KG = 1 / 2.2046226;
// lines a piece of text sits on, walking text nodes only
const LINES = `(el, from, to) => { const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const tops = new Set(); let pos = 0, W = document.documentElement.clientWidth, inside = true;
  for (let n = tw.nextNode(); n; n = tw.nextNode()) { const len = n.textContent.length; const a = Math.max(from ?? 0, pos) - pos, z = Math.min(to ?? 1e9, pos + len) - pos;
    if (z > a) { const r = document.createRange(); r.setStart(n, a); r.setEnd(n, z); for (const q of r.getClientRects()) if (q.width > 0.5) { tops.add(Math.round(q.top / 4)); if (q.left < -0.5 || q.right > W + 0.5) inside = false; } } pos += len; }
  return { lines: tops.size, inside }; }`;
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [375, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const mk = () => { const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.profile.track = 'lift'; s.profile.units = 'imperial'; s.profile.equipment = ['gym']; return s; };
  const open = async () => { const p = await openApp(b, PORT, mk(), { errs, width, scale: 1 }); if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom); await p.waitForSelector('nav.tabbar'); return p; };
  // (1) the builder
  let p = await open();
  await p.evaluate(() => window.unfold.store.update((s) => { s.draft = { id: null, name: 'Push day', exercises: [
    { uid: 'u1', exId: 'overhead-cable-triceps-extension', sets: 3, reps: 12, rest: 60 }, { uid: 'u2', exId: 'standing-calf-raise-machine', sets: 3, reps: 12, rest: 60 }, { uid: 'u3', exId: 'barbell-back-squat', sets: 4, reps: 5, rest: 120 }] }; }));
  await p.locator('nav.tabbar').getByText('Workouts').first().click(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: 'Review' }).first().click(); await p.waitForTimeout(500);
  const ss = await p.evaluate(() => [...document.querySelectorAll('.ss-box')].map((box) => { const lab = box.closest('label'), sp = lab.querySelector('span'), c = box.closest('.b-row').getBoundingClientRect();
    const r = box.getBoundingClientRect(), t = sp.getBoundingClientRect(), l = lab.getBoundingClientRect();
    return { w: r.width, h: r.height, beside: r.right <= t.left + 0.5 && (r.top + r.height / 2) > t.top && (r.top + r.height / 2) < t.bottom, tall: l.height, in: t.right <= c.right - 1 && r.left >= c.left + 1, words: sp.textContent }; }));
  ok(ss.length === 2, `${tag}: a superset tick on every move but the last (${ss.length})`);
  for (const [i, x] of ss.entries()) { ok(x.w >= 22 && x.h >= 22, `${tag}: tick ${i + 1} is at least 22 px (${x.w} x ${x.h})`); ok(x.beside, `${tag}: tick ${i + 1} sits beside its words, level with them`);
    ok(x.tall >= 48, `${tag}: the tick's row is 48 px or taller (${x.tall})`); ok(x.in && /^Superset with the next move/.test(x.words), `${tag}: tick ${i + 1} and its words stay inside the card`); }
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `${tag}: the builder has no sideways scroll`);
  await p.locator('.ss-box').first().check(); ok(await p.evaluate(() => window.unfold.store.get().draft.exercises[0].ss === true), `${tag}: the tick still works`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/lift-builder-${width}-${zoom}.png` });
  await p.context().close();
  // (2) the player
  p = await open();
  await p.evaluate((KG) => window.unfold.store.update((s) => { s.active = { name: 'Push day', startedAt: Date.now(), idx: 0, stage: 'main', exercises: [
    { exId: 'barbell-back-squat', name: 'Barbell Back Squat', unit: 'reps', rest: 120, sets: [1, 2, 3].map(() => ({ reps: 5, weight: 225 * KG, done: false })) },
    { exId: 'chest-supported-row', name: 'Chest-Supported Row', unit: 'reps', rest: 60, sets: [1, 2].map(() => ({ reps: 12, weight: 90 * KG, done: false })) }] }; }), KG);
  await p.locator('#warmup-sets').waitFor();
  const wu = await p.evaluate((LINES) => { const lines = eval(LINES), el = document.querySelector('#warmup-sets .small'), t = el.textContent, out = { t, parts: [], dot: false };
    for (const m of t.matchAll(/\d+\slb\s×\s\d+/g)) out.parts.push({ s: m[0], ...lines(el, m.index, m.index + m[0].length) });
    for (const m of t.matchAll(/·/g)) { const a = lines(el, m.index - 2, m.index + 1); if (a.lines > 1) out.dot = true; }
    const c = document.querySelector('#warmup-sets').getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(el); const q = r.getBoundingClientRect(); out.in = q.left >= c.left && q.right <= c.right; return out; }, LINES);
  ok(wu.parts.length === 3, `${tag}: three warm-up sets shown (${wu.t})`);
  for (const x of wu.parts) ok(x.lines === 1 && x.inside, `${tag}: warm-up set "${x.s}" is in one piece`);
  ok(!wu.dot && wu.in, `${tag}: no warm-up line starts with a dot, and the line stays inside its card`);
  await p.locator('#add-drop').click(); await p.waitForTimeout(300);
  const bt = await p.evaluate((LINES) => { const lines = eval(LINES); return [...document.querySelectorAll('button.link')].filter((x) => /^(\+ Add set|\+ Drop set|Remove last set)$/.test(x.textContent.trim())).map((x) => { const r = x.getBoundingClientRect(), c = x.closest('.card').getBoundingClientRect();
    return { t: x.textContent.trim(), ...lines(x), h: r.height, in: r.left >= c.left + 1 && r.right <= c.right - 1 }; }); }, LINES);
  ok(bt.length === 3, `${tag}: Add set, Drop set and Remove last set are all there (${bt.map((x) => x.t)})`);
  for (const x of bt) ok(x.lines === 1 && x.in && x.h >= 48, `${tag}: "${x.t}" is on one line, inside the card, 48 px tall (${x.lines} lines, ${x.h} px)`);
  ok(await p.evaluate(() => { const s = window.unfold.store.get().active.exercises[0].sets; return s.length === 4 && s[3].drop === true; }), `${tag}: "+ Drop set" still adds a drop set`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `${tag}: the player has no sideways scroll`);
  if (process.env.SHOTS) { await p.evaluate(() => document.querySelector('#add-drop').scrollIntoView({ block: 'center' })); await p.screenshot({ path: `${process.env.SHOTS}/lift-player-${width}-${zoom}.png` }); }
  await p.context().close();
  // (3) Programs for a Lift person
  p = await open();
  await p.locator('nav.tabbar').getByText('Workouts').first().click(); await p.waitForTimeout(500);
  await p.evaluate(() => [...document.querySelectorAll('.seg button')].find((x) => /Plan/.test(x.textContent)).click()); await p.waitForTimeout(500);
  await p.getByRole('button', { name: /program/i }).first().click(); await p.waitForTimeout(600);
  const pr = await p.evaluate((LINES) => { const lines = eval(LINES); return [...document.querySelectorAll('.sheet button.card b')].filter((x) => /\d×$/.test(x.textContent)).map((x) => { const t = x.textContent, i = t.length - 4; return { t, ...lines(x, i, t.length) }; }); }, LINES);
  ok(pr.length === 5, `${tag}: five Lift program names end in a number of days (${pr.map((x) => x.t)})`);
  // at 320 px with 160% text "focused 4×" is wider than the card's text column, so that one name cannot be held together
  for (const x of pr) if (!(width === 320 && zoom === 1.6 && /^Glute/.test(x.t))) ok(x.lines === 1 && x.inside, `${tag}: in "${x.t}" the number stays with the word before it`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/lift-programs-${width}-${zoom}.png` });
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? `FAILED (${bad})` : 'polishlift ok'); process.exit(bad ? 1 : 0);
