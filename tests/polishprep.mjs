// Plan step 3 (appearance), pass 54 (2026-12-29). The Prep cards on Home (E4.1 to E4.8) on small phones and at large text.
// (1) Daily checklist: the tick box keeps its 24 px beside a long item (it was squeezed to a dot). (2) Posing practice: Start and Edit poses are each on one line, stacked when two do not fit;
// "about 4 min" stays together. (3) Cardio: each "Stairs 20" stays in one piece. (4) The day type chip is 48 px tall and no line starts with a dot. (5) Home, This week: "30" is on one line (it broke as "3 / 0" at 320 px with the largest text, for every track).
import { chromium, serve, openApp, richSeed, NOW, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5704; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => (z === 1 ? null : p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, z));
const seed = () => { const s = richSeed(NOW); s.settings.badgesSeen = ['x']; s.settings.levelSeen = 9; s.settings.prepSafetySeen = true; s.profile.units = 'imperial'; s.profile.track = 'prep'; s.profile.age = 40;
  s.profile.prep = { showDate: ds(-89), phase: 'prep', division: "Women's Physique Masters", history: [{ phase: 'prep', from: ds(5) }], days: { high: { calories: 2800, protein: 200, carbs: 350, fat: 80 }, low: { calories: 2000, protein: 200, carbs: 150, fat: 70 }, refeed: { calories: 3200, protein: 180, carbs: 450, fat: 70 } }, pattern: ['high', 'high', 'low', 'refeed', 'low', 'high', 'refeed'], cardioTarget: { minutes: 150, steps: 70000 } };
  s.cardio = [{ date: ds(0), type: 'liss', minutes: 30 }, { date: ds(1), type: 'hiit', minutes: 15 }, { date: ds(2), type: 'stairs', minutes: 20 }]; s.steps = { [ds(0)]: 8000, [ds(1)]: 12500 };
  s.checklist = [{ id: 'a', name: 'Water', amount: '4 L' }, { id: 'b', name: 'Multivitamin and magnesium glycinate', amount: '2 capsules with breakfast' }, { id: 'c', name: 'Salt', amount: '' }]; s.checklog = { [ds(0)]: ['a'] }; return s; };
// lines of text in an element: [{ text, top }] by walking each word of its text nodes
const lines = (p, sel) => p.evaluate((sel) => { const el = document.querySelector(sel); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; const out = [];
  while ((n = w.nextNode())) { const re = /[^ ]+/g; let m; while ((m = re.exec(n.textContent))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const rs = [...r.getClientRects()].filter((q) => q.width > 0); if (!rs.length) continue; const top = Math.round(rs[0].top / 6); const last = out[out.length - 1]; if (last && last.top === top) last.text += ' ' + m[0]; else out.push({ top, text: m[0] }); if (new Set(rs.map((q) => Math.round(q.top / 6))).size > 1) out.push({ top: -1, text: 'SPLIT ' + m[0] }); } }
  return out.map((x) => x.text); }, sel);
for (const [width, zoom, dark] of [[320, 1], [320, 1.3], [320, 1.6], [320, 1.6, true], [375, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%${dark ? ' dark' : ''}`;
  const p = await openApp(b, PORT, seed(), { errs, width, scale: 1, dark: !!dark }); await p.waitForSelector('#posing-start'); await zoomTo(p, zoom); await p.waitForTimeout(400);
  // (1) checklist tick boxes
  const c = await p.evaluate(() => [...document.querySelectorAll('.chk-item')].map((x) => { const r = x.getBoundingClientRect(), l = x.closest('label').getBoundingClientRect(), c = x.closest('.card').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), row: l.height, in: l.right <= c.right + 0.5 }; }));
  ok(c.length === 3 && c.every((x) => x.w >= 24 && x.h >= 24 && x.row >= 48 && x.in), `${tag}: every checklist tick box is 24 px in a 48 px row (${JSON.stringify(c)})`);
  // (2) posing buttons and line
  const q = await p.evaluate(() => ['#posing-start', '#posing-edit'].map((s) => { const el = document.querySelector(s), r = el.getBoundingClientRect(), c = el.closest('.card').getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(el); return { one: new Set([...rg.getClientRects()].map((q) => Math.round(q.top / 6))).size === 1, h: r.height, top: Math.round(r.top), in: r.left >= c.left && r.right <= c.right + 0.5, sw: el.scrollWidth <= el.clientWidth + 1 }; }));
  ok(q.every((x) => x.one && x.h >= 48 && x.in && x.sw), `${tag}: Start and Edit poses are each on one line, inside the card (${JSON.stringify(q)})`);
  if (width >= 375 && zoom === 1) ok(q[0].top === q[1].top, `${tag}: Start and Edit poses are side by side when they fit`);
  const pl = await lines(p, '#posing-card .small');
  ok(!pl.some((t) => /^SPLIT|^·|^min$|^\d+$/.test(t)), `${tag}: posing line keeps "about N min" together and no line starts with a dot (${JSON.stringify(pl)})`);
  // (3) cardio types
  const ct = await lines(p, '#cardio-types');
  ok(ct.join(' ').replace(/\s+/g, ' ') === 'LISS 30 · HIIT 15 · Stairs 20' && !ct.some((t) => /^SPLIT|^·|^\d+( ·)?$/.test(t)), `${tag}: each cardio type stays with its minutes (${JSON.stringify(ct)})`);
  // (4) day type chip
  const chip = await p.evaluate(() => { const el = document.querySelector('#daytype-chip'), r = el.getBoundingClientRect(); return { h: r.height, in: r.left >= 0 && r.right <= innerWidth + 0.5 }; }); const cl = await lines(p, '#daytype-chip');
  ok(chip.h >= 48 && chip.in && !cl.some((t) => /^SPLIT|^·|^kcal|^g\b|^protein/.test(t)), `${tag}: day type chip 48 px, no line starts with a dot or a unit (${JSON.stringify(chip)} ${JSON.stringify(cl)})`);
  // (5) week strip: a two-figure day number is on one line, inside its pill
  const wk = await p.evaluate(() => [...document.querySelectorAll('.week-strip .day-pill b')].map((x) => { const rg = document.createRange(); rg.selectNodeContents(x); const r = rg.getBoundingClientRect(), c = x.closest('.day-pill').getBoundingClientRect(); return { t: x.textContent, one: rg.getClientRects().length === 1, in: r.left >= c.left && r.right <= c.right + 0.5 }; }));
  ok(wk.length === 7 && wk.some((x) => x.t === '30') && wk.every((x) => x.one && x.in), `${tag}: every day number in This week is on one line (${JSON.stringify(wk.filter((x) => !x.one || !x.in))})`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${tag}: no sideways scroll`);
  if (process.env.SHOTS) for (const id of ['cardio-card', 'checklist-card', 'posing-card', 'daytype-chip']) await p.locator('#' + id).screenshot({ path: `${process.env.SHOTS}/${id}-${width}-${zoom}${dark ? 'd' : ''}.png` });
  // still works
  if (zoom === 1.6 && !dark) { await p.locator('.chk-item').nth(1).check(); await p.waitForTimeout(200); ok(await p.evaluate((d) => (window.unfold.store.get().checklog[d] || []).includes('b'), ds(0)), `${tag}: ticking an item still saves`);
    const before = await p.locator('#daytype-chip').innerText(); await p.locator('#daytype-chip').click(); await p.waitForTimeout(300); ok(await p.locator('#daytype-chip').innerText() !== before, `${tag}: tapping the chip still switches the day type`);
    await p.locator('#posing-edit').click(); await p.waitForTimeout(300); ok(await p.locator('.sheet').count() === 1, `${tag}: Edit poses still opens`); }
  await p.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? 'FAILED ' + bad : 'ALL PASS'); process.exit(bad ? 1 : 0);
