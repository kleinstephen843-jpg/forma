// Plan step 3 (appearance), pass 58 (2026-12-31). Three newer screens on small phones and at large text.
// (1) Home, "Your first 30 days": "Done" and "I'm settled in" are each on one line ("in" sat alone under "I'm settled" at every size), side by side when both fit, else stacked.
// (2) Home, tester check-in card: "Answer now" and "Not now" are each on one line; in its sheet the ten rating buttons are 48 px wide and tall.
// (4) Prep, "My checklist" sheet: an item's name keeps whole words beside Remove ("Multivita / min", "4 / L" at 320 px with the largest text); Remove drops under the name when the two do not fit.
// (3) Filming mode (Lift): "of 3" stays together (a lone "3" sat under "Set 1 of") and the weight stays with its unit ("132.3 / lb").
import { chromium, serve, openApp, richSeed, NOW, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5706; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => (z === 1 ? null : p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, z));
const seed = (t) => { const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.settings.levelSeen = 9; s.profile.track = t; s.profile.units = 'imperial'; if (t === 'lift') s.profile.equipment = ['gym']; else s.first30 = { start: ds(3), done: [1] }; return s; };
// one button: is its text on one line, its size, and is it inside its card or sheet
const btn = (p, sel) => p.evaluate((sel) => { const el = document.querySelector(sel); if (!el) return null; const r = el.getBoundingClientRect(), c = el.closest('.card,.sheet').getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(el);
  return { one: new Set([...rg.getClientRects()].filter((q) => q.width > 0).map((q) => Math.round(q.top / 6))).size === 1, w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top), in: r.left >= c.left - 0.5 && r.right <= c.right + 0.5, cut: el.scrollWidth > el.clientWidth + 1 }; }, sel);
// lines of text in an element, by walking each word of its text nodes
const lines = (p, sel) => p.evaluate((sel) => { const el = document.querySelector(sel); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; const out = [];
  while ((n = w.nextNode())) { const re = /[^ ]+/g; let m; while ((m = re.exec(n.textContent))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const rs = [...r.getClientRects()].filter((q) => q.width > 0); if (!rs.length) continue; const top = Math.round(rs[0].top / 6); const last = out[out.length - 1]; if (last && last.top === top) last.text += ' ' + m[0]; else out.push({ top, text: m[0] }); } }
  return out.map((x) => x.text); }, sel);
const prep = () => { const s = seed('prep'); s.settings.prepSafetySeen = true; s.profile.age = 40; s.profile.prep = { showDate: ds(-89), phase: 'prep', division: "Women's Physique Masters", history: [{ phase: 'prep', from: ds(5) }], days: { high: { calories: 2800, protein: 200, carbs: 350, fat: 80 }, low: { calories: 2000, protein: 200, carbs: 150, fat: 70 }, refeed: { calories: 3200, protein: 180, carbs: 450, fat: 70 } }, pattern: ['high', 'high', 'low', 'refeed', 'low', 'high', 'refeed'], cardioTarget: { minutes: 150, steps: 70000 } };
  delete s.first30; s.checklist = [{ id: 'a', name: 'Water', amount: '4 L' }, { id: 'b', name: 'Multivitamin and magnesium glycinate', amount: '2 capsules with breakfast' }, { id: 'c', name: 'Salt', amount: '' }]; return s; };
for (const [width, zoom, dark] of [[320, 1], [320, 1.3], [320, 1.6], [320, 1.6, true], [375, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%${dark ? ' dark' : ''}`;
  let p = await openApp(b, PORT, seed('gentle'), { errs, width, scale: 1, dark: !!dark }); await p.waitForSelector('nav.tabbar');
  await p.evaluate((since) => localStorage.setItem('kindstart:tester', JSON.stringify({ on: true, since, answers: {}, skipped: {} })), ds(6)); await p.reload(); await p.waitForSelector('#tester-card'); await zoomTo(p, zoom); await p.waitForTimeout(400);
  // (1) first 30 days
  const d = await btn(p, '#first30-done'), h = await btn(p, '#first30-hide');
  ok(d && h && [d, h].every((x) => x.one && x.h >= 48 && x.in && !x.cut), `${tag}: Done and I'm settled in are each on one line, 48 px, inside the card (${JSON.stringify([d, h])})`);
  if (d && h) { if (width >= 375 && zoom === 1) ok(d.top === h.top, `${tag}: the two sit side by side when they fit`); else if (d.top !== h.top) ok(Math.abs(d.w - h.w) <= 1, `${tag}: stacked buttons are the same width (${d.w} ${h.w})`); }
  // (2) tester card
  const a = await btn(p, '#tester-open'), s = await btn(p, '#tester-skip');
  ok(a && s && a.one && s.one && a.h >= 48 && s.h >= 48 && a.in && s.in, `${tag}: Answer now and Not now are each on one line, inside the card (${JSON.stringify([a, s])})`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: Home has no sideways scroll`);
  if (process.env.SHOTS) for (const id of ['first30-card', 'tester-card']) await p.locator('#' + id).screenshot({ path: `${process.env.SHOTS}/${id}-${width}-${zoom}${dark ? 'd' : ''}.png` });
  await p.locator('#tester-open').click(); await p.waitForTimeout(400);
  const rs = []; for (let n = 1; n <= 10; n++) rs.push(await btn(p, '#tester-r' + n));
  ok(rs.every((x) => x && x.w >= 48 && x.h >= 48 && x.in && x.one), `${tag}: the ten rating buttons are 48 px and inside the sheet (${JSON.stringify(rs.filter((x) => !x || x.w < 48 || x.h < 48 || !x.in))})`);
  if (zoom === 1.6 && !dark) { await p.locator('#tester-r8').click(); ok(await p.locator('#tester-r8').getAttribute('aria-pressed') === 'true' && await p.locator('#tester-save').isEnabled(), `${tag}: picking a rating still works`);
    await p.locator('.sheet-head button').last().click(); await p.waitForTimeout(300); await p.locator('#first30-done').click(); await p.waitForTimeout(300); ok(await p.evaluate(() => window.unfold.store.get().first30.done.includes(2)), `${tag}: Done still saves the day`); }
  await p.context().close();
  // (3) filming mode
  p = await openApp(b, PORT, seed('lift'), { errs, width, scale: 1, dark: !!dark }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => window.unfold.store.update((st) => { st.active = { name: 'Push Day', startedAt: Date.now() - 600000, idx: 0, stage: 'main', exercises: [{ exId: 'squat', name: 'Squat', unit: 'reps', rest: 60, sets: [1, 2, 3].map(() => ({ reps: 8, weight: 60, done: false })) }] }; })); await p.waitForTimeout(600);
  await p.locator('#film-on').click(); await p.waitForTimeout(300); await zoomTo(p, zoom); await p.waitForTimeout(300);
  const fc = await lines(p, '#film-count'), fsub = await lines(p, '.film-sub');
  ok(fc.join(' ') === 'Set 1 of 3' && !fc.some((t) => /^\d+$/.test(t)), `${tag}: the set count never leaves a number alone on a line (${JSON.stringify(fc)})`);
  ok(/132\.3 lb$/.test(fsub.join(' ')) && fsub.some((t) => /132\.3 lb$/.test(t)), `${tag}: the weight stays with its unit (${JSON.stringify(fsub)})`);
  ok(await p.evaluate(() => { const m = document.querySelector('#film-mode'); return [...m.querySelectorAll('div,button')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= -0.5 && r.right <= innerWidth + 0.5; }); }), `${tag}: nothing in filming mode runs off the screen`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/film-${width}-${zoom}${dark ? 'd' : ''}.png` });
  await p.context().close();
  // (4) Prep checklist sheet
  p = await openApp(b, PORT, prep(), { errs, width, scale: 1, dark: !!dark }); await p.waitForSelector('#checklist-edit'); await zoomTo(p, zoom); await p.locator('#checklist-edit').click(); await p.waitForTimeout(400);
  const rows = await p.evaluate(() => [...document.querySelectorAll('.sheet .chk-del')].map((bt) => { const sp = bt.previousElementSibling, sh = bt.closest('.sheet').getBoundingClientRect(), br = bt.getBoundingClientRect(), sr = sp.getBoundingClientRect(); const w = document.createTreeWalker(sp, NodeFilter.SHOW_TEXT); let n, split = ''; const tops = [];
    while ((n = w.nextNode())) { const re = /[^ ]+/g; let m; while ((m = re.exec(n.textContent))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const rs = [...r.getClientRects()].filter((q) => q.width > 0); if (new Set(rs.map((q) => Math.round(q.top / 6))).size > 1) split += m[0] + ' '; tops.push([m[0], Math.round(rs[0].top / 6)]); } }
    const last = tops[tops.length - 1], prev = tops[tops.length - 2]; const rg = document.createRange(); rg.selectNodeContents(bt);
    return { split, lone: !!prev && last[1] !== prev[1] && last[0].length < 3, one: rg.getClientRects().length === 1, h: br.height, in: br.left >= sh.left && br.right <= sh.right + 0.5 && sr.left >= sh.left && sr.right <= sh.right + 0.5, beside: br.top < sr.bottom && br.bottom > sr.top }; }));
  ok(rows.length === 3 && rows.every((x) => !x.split && !x.lone && x.one && x.h >= 48 && x.in), `${tag}: checklist names keep whole words and Remove is on one line, 48 px (${JSON.stringify(rows)})`);
  if (zoom === 1) ok(rows.every((x) => x.beside), `${tag}: Remove sits beside the name at normal text`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/checklist-${width}-${zoom}${dark ? 'd' : ''}.png` });
  if (zoom === 1.6 && !dark) { await p.locator('.sheet .chk-del').last().click(); await p.waitForTimeout(300); ok(await p.evaluate(() => window.unfold.store.get().checklist.length === 2), `${tag}: Remove still removes the item`); }
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
