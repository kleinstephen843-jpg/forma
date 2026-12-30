// Plan step 3 (appearance), first pass: small phones and big text.
// (1) The four Add food tabs sit in one row when they fit and two by two when they do not; no tab is left alone on a row.
// (2) Home, rest day: "Build a workout" and "My workouts" keep room around their words (they stack when side by side is too tight).
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5662; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.onboarded = true;
const tab = async (p, name) => { await p.getByRole('button', { name: new RegExp('^' + name) }).last().tap(); await p.waitForTimeout(400); };
for (const [width, zoom, rows] of [[320, 1, 2], [320, 1.6, 2], [375, 1.3, 2], [390, 1, 1], [430, 1.6, 2]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  // (2) Home
  await tab(p, 'Home');
  const btns = await p.evaluate(() => ['Build a workout', 'My workouts'].map((t) => {
    const el = [...document.querySelectorAll('.screen button')].find((x) => x.textContent.trim() === t); if (!el) return null;
    const bb = el.getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(el); const q = [...r.getClientRects()];
    return { t, h: bb.height, left: Math.min(...q.map((x) => x.left)) - bb.left, right: bb.right - Math.max(...q.map((x) => x.right)), in: bb.left >= 0 && bb.right <= innerWidth };
  }));
  for (const x of btns) {
    ok(x, `${tag}: the rest day buttons are on Home`); if (!x) continue;
    ok(x.h >= 48 && x.in, `${tag}: "${x.t}" is 48 px or taller and on the screen (${Math.round(x.h)})`);
    ok(x.left >= 8 && x.right >= 8, `${tag}: "${x.t}" has room around its words (${Math.round(x.left)} and ${Math.round(x.right)} px)`);
  }
  // (1) Add food
  await tab(p, 'Nutrition');
  await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(500);
  const seg = await p.evaluate(() => { const bs = [...document.querySelectorAll('.sheet .seg button')]; const by = {}; for (const x of bs) { const t = Math.round(x.getBoundingClientRect().top); by[t] = (by[t] || 0) + 1; }
    return { n: bs.length, rows: Object.values(by), h: Math.min(...bs.map((x) => x.getBoundingClientRect().height)), in: bs.every((x) => x.getBoundingClientRect().right <= innerWidth && x.scrollWidth <= x.clientWidth + 1), same: new Set(bs.map((x) => Math.round(x.getBoundingClientRect().width))).size === 1 }; });
  ok(seg.n === 4, `${tag}: Add food has its four tabs`);
  ok(seg.rows.length === rows && seg.rows.every((n) => n === 4 / rows), `${tag}: the tabs sit ${rows === 1 ? 'in one row' : 'two by two'} (${seg.rows.join(' + ')})`);
  ok(seg.h >= 48 && seg.in && seg.same, `${tag}: every tab is 48 px tall or more, shows its whole word and is the same width`);
  await p.getByRole('tab', { name: 'Manual' }).tap(); await p.waitForTimeout(300);
  // Eighth pass (2026-12-14): (22) the four meal buttons (Breakfast, Lunch, Dinner, Snacks) sit in one row or two by two, never three and one.
  const mc = await p.evaluate(() => { const bs = [...document.querySelectorAll('.sheet .m4 button')]; const by = {}; for (const x of bs) { const t = Math.round(x.getBoundingClientRect().top); by[t] = (by[t] || 0) + 1; }
    return { t: bs.map((x) => x.textContent.trim()).join(' '), rows: Object.values(by), ok: bs.every((x) => { const r = x.getBoundingClientRect(); return r.height >= 48 && r.left >= 0 && r.right <= innerWidth && x.scrollWidth <= x.clientWidth + 1; }) }; });
  ok(mc.t === 'Breakfast Lunch Dinner Snacks' && mc.ok, `${tag}: Add food: the four meal buttons are there, 48 px tall or more, with their whole word`);
  ok(mc.rows.join('+') === (width === 390 ? '4' : '2+2'), `${tag}: Add food: the meal buttons sit ${width === 390 ? 'in one row' : 'two by two'} (${mc.rows.join(' + ')})`);
  ok(await p.locator('.sheet .seg button.on').innerText() === 'Manual', `${tag}: the Manual tab still opens`);
  await p.context().close();
  // Second pass (2026-12-12): (3) the diary's color key sits in even columns, (4) "5-minute" stays in one piece,
  // (5) the planner's "Nothing planned yet" note keeps a gap under the card above, (6) a label that wraps keeps a gentle corner.
  const q = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  if (zoom !== 1) await q.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  const shot = async (n) => { if (process.env.SHOTS) await q.screenshot({ path: `${process.env.SHOTS}/${n}-${width}-${zoom}.png` }); };
  await tab(q, 'Home');
  const five = await q.evaluate(() => { const el = document.querySelector('#rest-stretch span span'); if (!el) return null; el.scrollIntoView({ block: 'center' }); const bb = el.closest('button').getBoundingClientRect();
    return { lines: new Set([...el.getClientRects()].map((r) => Math.round(r.top))).size, text: el.closest('button').textContent.trim(), in: bb.left >= 0 && bb.right <= innerWidth && el.closest('button').scrollWidth <= el.closest('button').clientWidth + 1 && el.parentElement.getBoundingClientRect().right <= bb.right - 8, h: bb.height }; });
  ok(five && five.lines === 1 && five.text === 'Try a 5-minute stretch', `${tag}: "5-minute" stays in one piece on the stretch button`);
  ok(five && five.in && five.h >= 48, `${tag}: the stretch button shows all its words, is on the screen and 48 px or taller`);
  await shot('home');
  await tab(q, 'Nutrition');
  const key = await q.evaluate(() => { const box = document.querySelector('.legend.g2'); if (!box) return null; box.scrollIntoView({ block: 'center' }); const it = [...box.children].map((x) => x.getBoundingClientRect()); const by = {};
    for (const r of it) { const t = Math.round(r.top); by[t] = (by[t] || 0) + 1; }
    return { n: it.length, rows: Object.values(by), lefts: new Set(it.map((r) => Math.round(r.left))).size, in: it.every((r) => r.left >= 0 && r.right <= innerWidth), fit: [...box.children].every((x) => x.scrollWidth <= x.clientWidth + 1) }; });
  ok(key && key.n === 4, `${tag}: the diary key shows the four meals`);
  ok(key && new Set(key.rows).size === 1 && key.lefts === key.rows[0], `${tag}: the diary key sits in even columns (${key && key.rows.join(' + ')})`);
  ok(key && key.in && key.fit, `${tag}: every word of the diary key is on the screen`);
  await shot('diary');
  await q.locator('#meal-plan-open').tap(); await q.waitForTimeout(500);
  const gap = await q.evaluate(() => { const n = document.querySelector('#plan-empty'); if (!n) return null; const note = n.closest('.notice'); return Math.round(note.getBoundingClientRect().top - note.previousElementSibling.getBoundingClientRect().bottom); });
  ok(gap !== null && gap >= 10, `${tag}: "Nothing planned yet" keeps a gap under the card above it (${gap} px)`);
  await shot('plan');
  await q.getByRole('button', { name: 'Close' }).first().tap().catch(() => {}); await q.waitForTimeout(400);
  await q.getByText('Meal ideas').first().tap(); await q.waitForTimeout(500);
  // 2026-12-30: bigger type since v418, so the first meal starts a little lower (0.76 of the screen, was 0.72); it must still show whole.
  // Seventh pass (2026-12-14, owner's note): a short intro so a meal shows when Meal ideas opens; the allergy line stays in view above the search box.
  const mi = await q.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const a = sh.querySelector('#ideas-allergy-note').getBoundingClientRect(); const c = sh.querySelector('#idea-list .card'); const cr = c.getBoundingClientRect();
    return { intro: sh.querySelector('p.small').textContent.trim(), aTop: a.top, aBot: a.bottom, sTop: sh.querySelector('#idea-search').getBoundingClientRect().top, cTop: cr.top, items: c.querySelector('.small.mt8').getBoundingClientRect().bottom, ih: innerHeight }; });
  ok(mi.intro === 'Simple meals with plenty of protein.', `${tag}: the Meal ideas intro is one short line`);
  ok(mi.aTop > 0 && mi.aBot <= mi.sTop && mi.aBot < mi.ih, `${tag}: the allergy line shows above the search box when Meal ideas opens`);
  if (zoom === 1 && width >= 375) ok(mi.cTop < mi.ih * 0.76 && mi.items <= mi.ih, `${tag}: the first meal (name, numbers and foods) shows when Meal ideas opens (starts at ${Math.round(mi.cTop)} of ${mi.ih})`);
  await shot('ideas');
  await q.locator('#idea-search').fill('slow cooker teriyaki'); await q.waitForTimeout(300);
  await q.getByRole('button', { name: 'How to make Slow cooker teriyaki chicken with broccoli and rice' }).tap(); await q.waitForTimeout(500);
  const chips = await q.evaluate(() => [...document.querySelectorAll('.sheet .chip.sm')].map((x) => { const r = x.getBoundingClientRect(); return { t: x.textContent.trim().slice(0, 12), h: r.height, rad: parseFloat(getComputedStyle(x).borderTopLeftRadius), in: r.left >= 0 && r.right <= innerWidth }; }));
  const serves = chips.find((x) => /^Serves/.test(x.t));
  ok(serves && chips.every((x) => x.in && x.h >= 48), `${tag}: the recipe labels are on the screen and 48 px or taller`);
  ok(chips.every((x) => x.rad <= 24 && x.rad >= 20), `${tag}: a recipe label keeps a gentle corner however many lines it has (${serves && Math.round(serves.h)} px tall)`);
  const under = await q.evaluate(() => { const row = document.querySelector('#recipe-view'); let prev = row; const gaps = []; for (let n = row.nextElementSibling; n && n.classList.contains('notice'); n = n.nextElementSibling) { gaps.push(Math.round(n.getBoundingClientRect().top - prev.getBoundingClientRect().bottom)); prev = n; } return gaps; });
  ok(under.length >= 1 && under.every((g) => g >= 10), `${tag}: the note under the recipe labels keeps a gap (${under.join(' and ')} px)`);
  await shot('recipe');
  // Third pass (2026-12-12): (7) Progress number tiles: a tile alone on its row fills the row, (8) the "days logged" label stays on one line and off the numbers,
  // (9) Profile targets the same as (7), (10) "cool-down" stays in one piece.
  await q.getByRole('button', { name: 'Close' }).first().tap().catch(() => {}); await q.waitForTimeout(400);
  const tiles = () => q.evaluate(() => { const box = document.querySelector('.screen .f3'); if (!box) return null; const bw = box.getBoundingClientRect(); const it = [...box.children].map((x) => x.getBoundingClientRect()); const rows = {};
    for (const r of it) (rows[Math.round(r.top)] = rows[Math.round(r.top)] || []).push(r);
    return { n: it.length, rows: Object.values(rows).map((g) => g.length), full: Object.values(rows).every((g) => Math.abs(g[0].left - bw.left) < 2 && Math.abs(g[g.length - 1].right - bw.right) < 2 && new Set(g.map((r) => Math.round(r.width))).size === 1),
      fit: [...box.querySelectorAll('.l, .tiny, b')].every((x) => x.scrollWidth <= x.clientWidth + 1 && x.getBoundingClientRect().right <= innerWidth) }; });
  await tab(q, 'Progress'); await q.waitForTimeout(400);
  const t3 = await tiles();
  ok(t3 && t3.n === 3 && t3.full && t3.fit, `${tag}: Progress: the three number tiles fill their rows evenly, none left half wide (${t3 && t3.rows.join(' + ')})`);
  ok(t3 && (width < 390 || zoom > 1 || t3.rows.length === 1), `${tag}: Progress: three tiles in one row when they fit`);
  const dl = await q.evaluate(() => { const el = document.querySelector('.screen .tag.u-nw'); if (!el) return null; el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); const o = el.previousElementSibling.getBoundingClientRect(); const c = el.closest('.card').getBoundingClientRect();
    return { text: el.textContent.trim(), lines: new Set([...el.getClientRects()].map((x) => Math.round(x.top))).size, h: r.height, in: r.left >= c.left && r.right <= c.right, clear: r.left >= o.right - 1 || r.top >= o.bottom - 1 }; });
  ok(dl && /days logged$/.test(dl.text) && dl.lines === 1, `${tag}: Progress: "${dl && dl.text}" stays on one line`);
  ok(dl && dl.in && dl.clear, `${tag}: Progress: the "days logged" label is inside its card and not on top of the numbers`);
  // Fourth pass (2026-12-13): (11) the weight chart's labels never sit on each other and stay inside the card, (12) a one-line label is still a full pill.
  const wc = await q.evaluate(() => { const svg = document.querySelector('.screen svg.chart'); if (!svg) return null; svg.scrollIntoView({ block: 'center' }); const c = svg.closest('.card').getBoundingClientRect();
    const t = [...svg.querySelectorAll('text')].filter((x) => x.textContent).map((x) => { const r = x.getBoundingClientRect(); return { t: x.textContent.replace(/\u00a0/g, ' '), l: r.left, r: r.right, top: r.top, b: r.bottom }; });
    const hit = []; for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { const a = t[i], b = t[j]; if (a.l < b.r - 1 && b.l < a.r - 1 && a.top < b.b - 1 && b.top < a.b - 1) hit.push(a.t + ' on ' + b.t); }
    const tg = svg.closest('.card').querySelector('.tag'); const tr = tg && tg.getBoundingClientRect();
    return { n: t.length, hit, out: t.filter((x) => x.l < c.left + 2 || x.r > c.right - 2).map((x) => x.t), x: t.filter((x) => /^[A-Z]/.test(x.t)).map((x) => x.t), pill: tg && (new Set([...tg.getClientRects()].map((r) => Math.round(r.top))).size > 1 || parseFloat(getComputedStyle(tg).borderTopLeftRadius) >= tr.height / 2 - 0.5) }; });
  ok(wc && wc.n >= 7 && wc.hit.length === 0, `${tag}: Progress: no weight chart label sits on another (${wc && wc.hit.join(', ')})`);
  ok(wc && wc.out.length === 0, `${tag}: Progress: every weight chart label is inside the card (${wc && wc.out.join(', ')})`);
  ok(wc && wc.x[0] === 'Oct 22' && wc.x[wc.x.length - 1] === 'Dec 3' && (zoom > 1 || wc.x.length === 4), `${tag}: Progress: the chart shows the first and the latest date (${wc && wc.x.join(', ')})`);
  ok(wc && wc.pill, `${tag}: Progress: the "since" label on one line is a full pill`);
  await shot('progress');
  await tab(q, 'Profile'); await q.waitForTimeout(400);
  const m3 = await tiles();
  ok(m3 && m3.n === 3 && m3.full && m3.fit, `${tag}: Profile: Protein, Carbs and Fat fill their rows evenly (${m3 && m3.rows.join(' + ')})`);
  const cd = await q.evaluate(() => { const el = [...document.querySelectorAll('.screen b .u-nw')].find((x) => x.textContent === 'cool-down'); if (!el) return null; el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect();
    return { lines: new Set([...el.getClientRects()].map((x) => Math.round(x.top))).size, in: r.left >= 0 && r.right <= el.closest('button').getBoundingClientRect().right, name: el.closest('button').textContent.trim() }; });
  ok(cd && cd.lines === 1 && cd.in && /^Warm-up and cool-down/.test(cd.name), `${tag}: Profile: "cool-down" stays in one piece and inside its row`);
  // Eighth pass (2026-12-14): (23) Daily targets: "1,800 kcal" stays in one piece and inside its card; the number goes under "Calories" when both do not fit.
  await q.getByRole('button', { name: 'Adjust' }).first().tap(); await q.waitForTimeout(500);
  const dt = await q.evaluate(() => { const b = [...document.querySelectorAll('.sheet .card b')].find((x) => /kcal$/.test(x.textContent)); if (!b) return null; const c = b.closest('.card').getBoundingClientRect(); const r = b.getBoundingClientRect(); const sp = b.previousElementSibling; const g = document.createRange(); g.selectNodeContents(sp);
    return { t: b.textContent, lines: new Set([...b.getClientRects()].map((x) => Math.round(x.top))).size, in: r.left >= c.left && r.right <= c.right, right: Math.round(c.right - r.right), lab: new Set([...g.getClientRects()].map((x) => Math.round(x.top / 12))).size, clash: sp.getBoundingClientRect().right > r.left && Math.abs(sp.getBoundingClientRect().top - r.top) < 8 }; });
  ok(dt && /^[\d,]+ kcal$/.test(dt.t) && dt.lines === 1 && dt.in && !dt.clash, `${tag}: Daily targets: the calorie number is on one line, inside its card and clear of the word Calories (${dt && dt.t})`);
  ok(dt && dt.right <= 24, `${tag}: Daily targets: the calorie number keeps to the right like the other numbers (${dt && dt.right} px from the edge)`);
  await shot('targets');
  await q.getByRole('button', { name: 'Close' }).first().tap(); await q.waitForTimeout(400);
  await shot('profile');
  // Fifth pass (2026-12-13): (13) My workouts: a saved workout's name and its Start button keep their whole words, (14) the player's "Done" heading stays over its own column.
  await tab(q, 'Workouts'); await q.getByRole('tab', { name: 'My workouts' }).tap(); await q.waitForTimeout(500);
  const rc = await q.evaluate(() => { const card = [...document.querySelectorAll('.screen .card')].find((x) => x.querySelector('h3')?.textContent === 'Easy strength'); if (!card) return null; card.scrollIntoView({ block: 'center' });
    const c = card.getBoundingClientRect(); const h = card.querySelector('h3'); const lines = (el) => new Set([...el.getClientRects()].map((r) => Math.round(r.top))).size; const rg = document.createRange(); rg.selectNodeContents(h);
    const tg = card.querySelector('.row.top .tag'); const tr = tg.getBoundingClientRect(); const hr = h.getBoundingClientRect();
    const bs = [...card.querySelectorAll('.row.mt16 button')].map((x) => { const r = x.getBoundingClientRect(); const q = document.createRange(); q.selectNodeContents(x); const t = q.getBoundingClientRect();
      return { t: x.textContent.trim() || x.getAttribute('aria-label'), h: r.height, w: r.width, in: r.left >= c.left && r.right <= c.right + 0.5, fit: t.left >= r.left + 4 && t.right <= r.right - 4, top: Math.round(r.top) }; });
    return { nameLines: rg.getClientRects().length, tagLines: lines(tg), tagIn: tr.left >= c.left && tr.right <= c.right, beside: Math.abs(tr.top - hr.top) < 12, bs }; });
  ok(rc && rc.nameLines === 1, `${tag}: My workouts: the name "Easy strength" is on one line, not broken inside a word (${rc && rc.nameLines} lines)`);
  ok(rc && rc.tagLines === 1 && rc.tagIn, `${tag}: My workouts: the days label is on one line inside the card`);
  ok(rc && (width < 390 || zoom > 1 || (rc.beside && new Set(rc.bs.map((x) => x.top)).size === 1)), `${tag}: My workouts: on a normal phone the days sit beside the name and the four buttons in one row`);
  ok(rc && rc.bs.length === 4 && rc.bs.every((x) => x.h >= 47.5 && x.w >= 47.5 && x.in && x.fit), `${tag}: My workouts: Start, Edit, Duplicate and Delete are 48 px or more and show their whole label (${rc && rc.bs.filter((x) => !(x.h >= 47.5 && x.w >= 47.5 && x.in && x.fit)).map((x) => x.t).join(', ')})`);
  // Eighth pass (2026-12-14): (21) no button is left alone under the others: one row of four, or Start across the card with Edit, Duplicate, Delete under it.
  const tops = rc ? [...new Set(rc.bs.map((x) => x.top))].map((t) => rc.bs.filter((x) => x.top === t)) : [];
  ok(rc && (tops.length === 1 || (tops.length === 2 && tops[0].length === 1 && /Start/.test(tops[0][0].t) && tops[1].length === 3 && tops[0][0].w > tops[1][0].w + 96 && Math.abs(tops[0][0].w - tops[1].reduce((n, x) => n + x.w, 16)) < 2)), `${tag}: My workouts: the buttons are one row, or Start across the card and the other three filling the row under it (${tops.map((r) => r.length).join(' + ')})`);
  await shot('myworkouts');
  await q.getByRole('button', { name: /^Start/ }).first().tap(); await q.waitForTimeout(900);
  { const g = q.getByText('Got it', { exact: true }); if (await g.count()) await g.first().tap().catch(() => {}); } await q.waitForTimeout(300);
  await q.getByRole('button', { name: 'Skip warm-up' }).last().tap(); await q.waitForTimeout(800);
  const sr = await q.evaluate(() => { const rows = [...document.querySelectorAll('.set-row')]; if (rows.length < 2) return null; rows[0].scrollIntoView({ block: 'center' }); const card = rows[0].closest('.card').getBoundingClientRect();
    const heads = [...rows[0].children].map((x) => { const r = document.createRange(); r.selectNodeContents(x); const t = r.getBoundingClientRect(); const c = x.getBoundingClientRect(); return { t: x.textContent, over: Math.max(c.left - t.left, t.right - c.right), right: t.right }; });
    const box = rows[1].lastElementChild.getBoundingClientRect(); const col = rows[0].lastElementChild.getBoundingClientRect();
    return { heads, room: card.right - Math.max(...heads.map((x) => x.right)), box: { w: box.width, h: box.height, off: Math.abs((box.left + box.right) / 2 - (col.left + col.right) / 2) } }; });
  ok(sr && (sr.heads.length === 4 || sr.heads.length === 3) && sr.heads.every((x) => x.over <= 1), `${tag}: player: each heading of the sets table stays over its own column (${sr && sr.heads.filter((x) => x.over > 1).map((x) => x.t).join(', ')})`);
  ok(sr && sr.room >= 8, `${tag}: player: "Done" keeps room from the card's edge (${sr && Math.round(sr.room)} px)`);
  ok(sr && sr.box.w >= 47.5 && sr.box.h >= 47.5 && sr.box.off <= 1, `${tag}: player: the Done box is 48 px and centered under its heading`);
  await shot('player');
  await q.context().close();
  // Sixth pass (2026-12-13): (15) Edit workout: an exercise's name has the row to itself (it was squeezed to one letter per line by the four
  // buttons), and each number box shows its whole number; (16) Plan: the weekly routine's day names stay whole; (17) three-tile rows fill their rows.
  const r = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  if (zoom !== 1) await r.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  const shot2 = async (n) => { if (process.env.SHOTS) await r.screenshot({ path: `${process.env.SHOTS}/${n}-${width}-${zoom}.png` }); };
  const fill = (sel) => r.evaluate((sel) => { const g = document.querySelector(sel); if (!g) return null; g.scrollIntoView({ block: 'center' }); const gr = g.getBoundingClientRect(); const rows = {};
    for (const c of g.children) { const x = c.getBoundingClientRect(); const k = Math.round(x.top); (rows[k] = rows[k] || []).push(x); }
    const split = [...g.querySelectorAll('.n, .l')].some((el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const re = /\S+/g; let m; while ((m = re.exec(n.textContent))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); if (new Set([...rg.getClientRects()].map((q) => Math.round(q.top))).size > 1) return true; } } return false; });
    return { n: g.children.length, full: Object.values(rows).every((xs) => Math.abs(Math.min(...xs.map((x) => x.left)) - gr.left) < 1.5 && Math.abs(Math.max(...xs.map((x) => x.right)) - gr.right) < 1.5), rows: Object.values(rows).map((xs) => xs.length), split }; }, sel);
  await tab(r, 'Home');
  const h3 = await fill('.screen .grid3');
  ok(h3 && h3.n === 3 && h3.full && !h3.split, `${tag}: Home: the three number tiles fill their rows and no word is split (${h3 && h3.rows.join(' + ')})`);
  await tab(r, 'Workouts'); await r.getByRole('tab', { name: 'Plan' }).tap(); await r.waitForTimeout(600);
  const wk = await r.evaluate(() => { const h = [...document.querySelectorAll('.screen h2')].find((x) => x.textContent === 'Weekly routine'); if (!h) return null; const card = h.closest('.section-title').nextElementSibling;
    return [...card.querySelectorAll('.list-item > b')].map((el) => ({ t: el.textContent, lines: new Set([...el.firstChild.parentElement.getClientRects()].map((x) => Math.round(x.top))).size, h: el.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(el).lineHeight) || 0, next: el.nextElementSibling.getBoundingClientRect().left - el.getBoundingClientRect().left })); });
  ok(wk && wk.length === 7 && wk.every((x) => x.h < x.lh * 1.5), `${tag}: Plan: each day name of the weekly routine is on one line (${wk && wk.filter((x) => !(x.h < x.lh * 1.5)).map((x) => x.t).join(', ')})`);
  ok(wk && new Set(wk.map((x) => Math.round(x.next))).size === 1, `${tag}: Plan: the workout names of the weekly routine line up under each other`);
  await shot2('plan');
  await r.getByRole('tab', { name: 'My workouts' }).tap(); await r.waitForTimeout(500); await r.getByRole('button', { name: /^Edit/ }).first().tap(); await r.waitForTimeout(700);
  const ed = await r.evaluate(() => [...document.querySelectorAll('.sheet .b-row')].map((row) => { const c = row.getBoundingClientRect(); const nm = row.querySelector('.grow b'); const rg = document.createRange(); rg.selectNodeContents(nm);
    const bs = [...row.querySelectorAll('.row > button')].map((x) => x.getBoundingClientRect()); const cells = [...row.querySelectorAll('.b-controls > div')].map((x) => x.getBoundingClientRect()); const ctl = row.querySelector('.b-controls').getBoundingClientRect(); const byRow = {}; for (const x of cells) (byRow[Math.round(x.top)] = byRow[Math.round(x.top)] || []).push(x);
    const cv = document.createElement('canvas').getContext('2d');
    return { name: nm.textContent, nameLines: rg.getClientRects().length, nameW: nm.parentElement.getBoundingClientRect().width, btn: bs.length === 4 && bs.every((x) => x.width >= 47.5 && x.height >= 47.5 && x.left >= c.left && x.right <= c.right), oneRow: new Set(bs.map((x) => Math.round(x.top))).size === 1,
      nums: [...row.querySelectorAll('.stepper input')].map((i) => { const cs = getComputedStyle(i); cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; return { v: i.value, need: cv.measureText(i.value).width, has: i.clientWidth }; }),
      lbl: [...row.querySelectorAll('.b-controls .lbl')].map((l) => ({ t: l.textContent, split: l.scrollWidth > l.clientWidth + 1 })),
      full: Object.values(byRow).every((xs) => Math.abs(Math.min(...xs.map((x) => x.left)) - ctl.left) < 1.5 && Math.abs(Math.max(...xs.map((x) => x.right)) - ctl.right) < 1.5), per: Object.values(byRow).map((xs) => xs.length) }; }));
  ok(ed.length >= 3, `${tag}: Edit workout: the exercises are listed (${ed.length})`);
  for (const x of ed) {
    ok(x.nameLines === 1 && x.nameW >= 150, `${tag}: Edit workout: "${x.name}" is on one line with room (${x.nameLines} lines, ${Math.round(x.nameW)} px wide)`);
    ok(x.btn && x.oneRow, `${tag}: Edit workout: Swap, Move up, Move down and Remove for "${x.name}" are 48 px, in one row, inside the card`);
    ok(x.nums.length === 3 && x.nums.every((n) => n.need <= n.has), `${tag}: Edit workout: every number of "${x.name}" shows whole (${x.nums.filter((n) => !(n.need <= n.has)).map((n) => `${n.v} needs ${Math.round(n.need)} has ${n.has}`).join(', ')})`);
    ok(x.full && x.lbl.every((l) => !l.split), `${tag}: Edit workout: Sets, Reps and Rest of "${x.name}" fill their rows (${x.per.join(' + ')})`);
    if (width >= 375 && zoom === 1) ok(x.per.length === 1 && x.per[0] === 3, `${tag}: Edit workout: on a normal phone Sets, Reps and Rest sit in one row as before`);
  }
  await shot2('editworkout');
  await r.getByRole('button', { name: 'Close' }).last().tap().catch(() => {}); await r.waitForTimeout(400);
  { const d = r.getByRole('button', { name: /^Discard/ }); if (await d.count()) await d.last().tap().catch(() => {}); } await r.waitForTimeout(300);
  await r.getByRole('tab', { name: 'Body map' }).tap(); await r.waitForTimeout(400);
  await r.getByRole('button', { name: /Arms|Legs|Core|Back|Chest|Shoulders/ }).first().tap(); await r.waitForTimeout(500); await r.locator('.sheet .ex-card').first().tap(); await r.waitForTimeout(600);
  const e3 = await fill('.sheet .grid3');
  ok(e3 && e3.n === 3 && e3.full && !e3.split, `${tag}: exercise sheet: sets, reps and rest tiles fill their rows (${e3 && e3.rows.join(' + ')})`);
  await shot2('exercise');
  await r.context().close();
  // Seventh pass (2026-12-14): a past workout and its "Fix this workout" sheet keep "Set 1" in one piece, every number box wide enough, the Done button whole.
  const h = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  if (zoom !== 1) await h.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await tab(h, 'Workouts'); await h.locator('#quick-past').tap(); await h.waitForTimeout(500);
  await h.locator('#past-workouts + .card button').first().tap(); await h.waitForTimeout(500);
  const lines = (sel) => h.evaluate((sel) => [...document.querySelectorAll(sel)].filter((x) => /^Set \d+$/.test(x.textContent.trim())).map((x) => { const q = document.createRange(); q.selectNodeContents(x); return new Set([...q.getClientRects()].map((c) => Math.round(c.top))).size; }), sel);
  const v = await lines('.sheet .card .row span');
  ok(v.length >= 3 && v.every((n) => n === 1), `${tag}: in a past workout every "Set 1" label is on one line (${v.join(',')})`);
  await h.locator('#fix-workout').tap(); await h.waitForTimeout(400);
  const f = await lines('.sheet .card .row span');
  ok(f.length >= 3 && f.every((n) => n === 1), `${tag}: in Fix this workout every "Set 1" label is on one line (${f.join(',')})`);
  const fx = await h.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const card = (x) => x.closest('.card').getBoundingClientRect();
    const ins = [...sh.querySelectorAll('.fix-w, .fix-r')].map((x) => { const c = x.getBoundingClientRect(); const k = card(x); return { w: c.width, h: c.height, in: c.left >= k.left && c.right <= k.right }; });
    const bs = [...sh.querySelectorAll('.card .chip')].map((x) => { const c = x.getBoundingClientRect(); const k = card(x); return { h: c.height, in: c.left >= k.left && c.right <= k.right - 8 && c.right <= innerWidth, fit: x.scrollWidth <= x.clientWidth + 1 }; });
    return { ins, bs }; });
  ok(fx.ins.length >= 4 && fx.ins.every((x) => x.w >= 60 && x.h >= 48 && x.in), `${tag}: Fix this workout: every number box is 60 px wide or more and inside its card (${fx.ins.map((x) => Math.round(x.w)).join(',')})`);
  ok(fx.bs.length >= 3 && fx.bs.every((x) => x.h >= 48 && x.in && x.fit), `${tag}: Fix this workout: every Done button is whole, inside its card and 48 px tall`);
  if (process.env.SHOTS) await h.screenshot({ path: `${process.env.SHOTS}/fix-${width}-${zoom}.png` });
  await h.context().close();
  // Ninth pass (2026-12-14): (26) Edit food and (27) the serving sheet keep their labels and numbers whole at large text, (28) the measurement boxes line up.
  const n = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  if (zoom !== 1) await n.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  const look = () => n.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const one = (x) => x.getBoundingClientRect().height < 2 * parseFloat(getComputedStyle(x).fontSize);
    const st = sh.querySelector('.stepper'); const sr = st.getBoundingClientRect(); const k = st.closest('.card').getBoundingClientRect(); const lab = st.parentElement.querySelector('.small');
    const tiles = [...sh.querySelectorAll('.f4 > div')].map((x) => { const r = x.getBoundingClientRect(); return { top: Math.round(r.top), n: one(x.querySelector('.n')), l: one(x.querySelector('.l')), fit: x.scrollWidth <= x.clientWidth + 1 && r.left >= k.left && r.right <= k.right }; });
    const tot = [...sh.querySelectorAll('.card.tint span')].find((x) => x.textContent === 'Total'); const tb = tot && tot.nextElementSibling.getBoundingClientRect(); const tk = tot && tot.closest('.card').getBoundingClientRect();
    return { lab: lab.textContent, labOne: one(lab), stIn: sr.left >= k.left + 8 && sr.right <= k.right - 8, stH: Math.min(...[...st.querySelectorAll('button')].map((x) => x.getBoundingClientRect().height)), tiles, tot: tot ? { one: one(tot), in: tb.left >= tk.left + 8 && tb.right <= tk.right - 8 } : null }; });
  await tab(n, 'Nutrition');
  await n.getByText('Chicken salad').first().tap(); await n.waitForTimeout(500);
  const ef = await look();
  ok(ef.lab === 'Servings of' && ef.labOne, `${tag}: Edit food: "Servings of" is on one line`);
  ok(ef.stIn && ef.stH >= 48, `${tag}: Edit food: the minus and plus buttons are inside the card and 48 px tall`);
  ok(ef.tot && ef.tot.one && ef.tot.in, `${tag}: Edit food: the word Total is whole and the total stays inside its card`);
  if (process.env.SHOTS) await n.screenshot({ path: `${process.env.SHOTS}/editfood-${width}-${zoom}.png` });
  await n.getByRole('button', { name: 'Close' }).first().tap(); await n.waitForTimeout(400);
  await n.getByRole('button', { name: /Add food to/ }).first().click(); await n.waitForTimeout(500);
  await n.locator('.sheet input').first().fill('chicken breast'); await n.waitForTimeout(700);
  await n.locator('.sheet .list-item').first().tap(); await n.waitForTimeout(500);
  const sv = await look(); const tr = {}; for (const x of sv.tiles) tr[x.top] = (tr[x.top] || 0) + 1; const shape = Object.values(tr).join('+');
  ok(sv.lab === 'Serving' && sv.labOne, `${tag}: serving sheet: the word Serving is on one line`);
  ok(sv.stIn && sv.stH >= 48, `${tag}: serving sheet: the minus and plus buttons are inside the card and 48 px tall`);
  ok(sv.tiles.length === 4 && sv.tiles.every((x) => x.n && x.l && x.fit), `${tag}: serving sheet: calories, protein, carbs and fat each show a whole number and a whole word`);
  ok(shape === (zoom === 1 || width === 375 ? '4' : '2+2'), `${tag}: serving sheet: the four numbers sit ${zoom === 1 ? 'in one row' : 'in one row or two by two'} (${shape})`);
  if (process.env.SHOTS) await n.screenshot({ path: `${process.env.SHOTS}/serving-${width}-${zoom}.png` });
  await n.getByRole('button', { name: 'Close' }).first().tap(); await n.waitForTimeout(400);
  await tab(n, 'Progress');
  await n.getByRole('button', { name: '+ Add' }).first().tap(); await n.waitForTimeout(500);
  const ms = await n.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const t = [...sh.querySelectorAll('.grid2 input')].map((x) => Math.round(x.getBoundingClientRect().top)); return { n: t.length, even: t.length % 2 === 0 && t.every((y, i) => y === t[i - i % 2]) }; });
  ok(ms.n === 8 && ms.even, `${tag}: Add measurements: the boxes in each row line up`);
  if (process.env.SHOTS) await n.screenshot({ path: `${process.env.SHOTS}/measure-${width}-${zoom}.png` });
  await n.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'polish320 OK'); process.exit(bad ? 1 : 0);
