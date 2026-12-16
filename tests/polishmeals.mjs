// Plan step 3 (appearance), fifteenth pass (2026-12-16): Meal ideas and This week's meals on small phones and at large text.
// (1) The four meal buttons (Breakfast, Lunch, Dinner, Snacks) in Meal ideas and in the planner's "A meal for ..." picker sit in one row
//     or two by two, never three and one.  (2) In a meal's small numbers line the dot stays next to "protein" and the number stays next
//     to "calories" ("36 g protein ·" / "541 calories", never "· 541" / "calories").
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5668; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.onboarded = true;
seed.mealPlan = { days: { mon: ['d10', 'b9', 'l5'], tue: ['d57'], wed: ['d15', 's30'], fri: ['l60', 'd52'], sun: ['b40'] }, cook: 2 };
const chips = (p) => p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const bs = [...sh.querySelectorAll('[aria-label="Which meal"] button')]; const by = {};
  for (const x of bs) { const t = Math.round(x.getBoundingClientRect().top); by[t] = (by[t] || 0) + 1; }
  return { t: bs.map((x) => x.textContent.trim()).join(' '), rows: Object.values(by).join('+'), ok: bs.every((x) => { const r = x.getBoundingClientRect(); return r.height >= 48 && r.left >= 0 && r.right <= innerWidth && x.scrollWidth <= x.clientWidth + 1; }) }; });
// For every numbers line under `sel`: is the dot on the line of the word before it, and the number on the line of "calories"?
const nums = (p, sel) => p.evaluate((sel) => { const sh = [...document.querySelectorAll('.sheet')].pop(); const out = { n: 0, dot: 0, cal: 0, wide: 0, text: '' };
  const top = (node, a, z) => { const r = document.createRange(); r.setStart(node, a); r.setEnd(node, z); const q = r.getClientRects(); return q.length ? Math.round(q[0].top) : null; };
  for (const el of sh.querySelectorAll(sel)) { if (!/calories/.test(el.textContent)) continue; out.n++; out.text = out.text || el.textContent;
    const pr = el.parentElement.getBoundingClientRect(); if (el.getBoundingClientRect().right > pr.right + 1) out.wide++;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let prevTop = null;
    for (let n = w.nextNode(); n; n = w.nextNode()) { const s = n.textContent; const d = s.indexOf('·');
      if (d >= 0) { const before = s.slice(0, d).trimEnd().length; const wordTop = before ? top(n, before - 1, before) : prevTop; if (wordTop !== null && top(n, d, d + 1) !== wordTop) out.dot++; }
      const m = /(\d+)\s(calories)/.exec(s); if (m && top(n, m.index, m.index + 1) !== top(n, m.index + m[1].length + 1, m.index + m[0].length)) out.cal++;
      const last = s.trimEnd().length; if (last) prevTop = top(n, last - 1, last); } }
  return out; }, sel);
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1], [390, 1], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`; const one = zoom === 1 && width >= 375;
  const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(700);
  let c = await chips(p);
  ok(c.t === 'Breakfast Lunch Dinner Snacks' && c.ok, `${tag}: Meal ideas: the four meal buttons are there, 48 px tall or more, with their whole word`);
  ok(c.rows === (one ? '4' : '2+2'), `${tag}: Meal ideas: the meal buttons sit ${one ? 'in one row' : 'two by two'} (${c.rows})`);
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(400);
  ok(await p.locator('.sheet [aria-label="Which meal"] button.on').innerText() === 'Dinner', `${tag}: Meal ideas: tapping Dinner picks it`);
  let n = await nums(p, '.idea-nums');
  ok(n.n >= 50, `${tag}: Meal ideas: the dinners show their numbers (${n.n})`);
  ok(n.dot === 0 && n.cal === 0 && n.wide === 0, `${tag}: Meal ideas: the dot stays with "protein" and the number with "calories" (${n.dot} dots, ${n.cal} numbers apart, ${n.wide} too wide; "${n.text}")`);
  await p.context().close();
  const q = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  if (zoom !== 1) await q.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await q.getByRole('button', { name: /^Nutrition/ }).last().tap(); await q.waitForTimeout(400);
  await q.locator('#meal-plan-open').tap(); await q.waitForTimeout(800);
  n = await nums(q, '.tiny');
  ok(n.n === 9, `${tag}: planner: the 9 planned meals show their numbers (${n.n})`);
  ok(n.dot === 0 && n.cal === 0 && n.wide === 0, `${tag}: planner: the dot stays with "protein" and the number with "calories" (${n.dot} dots, ${n.cal} numbers apart, ${n.wide} too wide)`);
  await q.getByRole('button', { name: /Add a meal/ }).first().tap(); await q.waitForTimeout(800);
  c = await chips(q);
  ok(c.t === 'Breakfast Lunch Dinner Snacks' && c.ok, `${tag}: picker: the four meal buttons are there, 48 px tall or more, with their whole word`);
  ok(c.rows === (one ? '4' : '2+2'), `${tag}: picker: the meal buttons sit ${one ? 'in one row' : 'two by two'} (${c.rows})`);
  n = await nums(q, '#plan-pick-list .tiny');
  ok(n.n >= 50 && n.dot === 0 && n.cal === 0 && n.wide === 0, `${tag}: picker: ${n.n} dinners, the dot stays with "protein" and the number with "calories" (${n.dot}, ${n.cal}, ${n.wide})`);
  await q.getByRole('button', { name: 'Lunch', exact: true }).tap(); await q.waitForTimeout(400);
  ok(await q.locator('.sheet [aria-label="Which meal"] button.on').last().innerText() === 'Lunch', `${tag}: picker: tapping Lunch picks it`);
  await q.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `${bad} FAILED` : 'polishmeals: ALL PASS'); process.exit(bad ? 1 : 0);
