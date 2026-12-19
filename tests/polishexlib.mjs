// Plan step 3 (appearance), twenty-fourth pass (2026-12-19). The exercise list behind the body map and the sheet of one exercise.
// (1) A long word in a move's name ("Concentration") is never split in the middle (a break after a hyphen is fine): in the list card and in the sheet's title.
// (2) "Your level": the three buttons share one row, or each has its own row; never two and one.
// (3) The hint over the body map does not leave "it" alone on a line.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5677; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.15], [375, 1], [375, 1.15], [390, 1], [390, 1.3], [430, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const s = richSeed(NOW); s.settings.badgesSeen = ['x'];
  const p = await openApp(b, PORT, s, { errs, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: 'Workouts' }).first().click(); await p.waitForTimeout(400);
  await p.locator('.seg button', { hasText: 'Body map' }).first().click(); await p.waitForTimeout(400);
  const hint = await p.evaluate(() => { const h = document.querySelector('#map-hint'), tn = h.firstChild, tops = [];
    for (const m of h.textContent.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(tn, m.index); r.setEnd(tn, m.index + m[0].length); tops.push(Math.round(r.getBoundingClientRect().top)); }
    return { last: tops.filter((t) => t === tops[tops.length - 1]).length, n: tops.length }; });
  ok(hint.n === 8 && hint.last >= 2, `${tag}: the hint over the body map does not leave one word alone on its last line (${hint.last})`);
  await p.locator('.muscle-pills button').filter({ hasText: 'Arms' }).first().click(); await p.waitForTimeout(500);
  await p.locator('.sheet input[type=checkbox]').first().uncheck(); await p.waitForTimeout(300);
  const words = (sel) => p.evaluate((sel) => { const W = document.documentElement.clientWidth, out = [];
    for (const el of document.querySelectorAll(sel)) { const tn = el.firstChild, box = (el.closest('.ex-card') || el.closest('.sheet')).getBoundingClientRect();
      for (const m of el.textContent.matchAll(/[^\s-]+-?/g)) { const r = document.createRange(); r.setStart(tn, m.index); r.setEnd(tn, m.index + m[0].length); const q = [...r.getClientRects()];
        out.push({ w: m[0], lines: new Set(q.map((x) => Math.round(x.top))).size, in: q.every((x) => x.left >= box.left && x.right <= Math.min(W, box.right) + 0.5), px: parseFloat(getComputedStyle(el).fontSize) }); } }
    return { out, root: parseFloat(getComputedStyle(document.documentElement).fontSize), side: document.documentElement.scrollWidth > W + 1 }; }, sel);
  const list = await words('.sheet .ex-card b');
  ok(list.out.length > 30 && list.out.some((x) => x.w === 'Concentration'), `${tag}: the Arms list shows its moves (${list.out.length} words)`);
  for (const x of list.out) ok(x.lines === 1 && x.in, `${tag}: in the list the word "${x.w}" is in one piece, inside its card`);
  ok(list.out.every((x) => x.px >= 17 || x.px === list.root), `${tag}: a move's name in the list is never smaller than 17 px or the normal text (${list.out[0].px})`);
  if (zoom === 1 && width >= 375) ok(list.out.every((x) => x.px === list.root), `${tag}: a move's name in the list keeps its usual size`);
  ok(!list.side, `${tag}: the list has no sideways scroll`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/lib-${width}-${zoom}.png` });
  await p.locator('.ex-card').filter({ hasText: 'Concentration' }).first().click(); await p.waitForTimeout(500);
  const head = await words('.sheet-head h2');
  ok(head.out.length === 2, `${tag}: the sheet's title is the move's name`);
  for (const x of head.out) ok(x.lines === 1 && x.in, `${tag}: in the sheet's title the word "${x.w}" is in one piece`);
  ok(head.out[0].px >= 22 || head.out[0].px >= 1.375 * head.root - 0.1, `${tag}: the sheet's title stays large (${head.out[0].px})`);
  if (width >= 375) ok(Math.abs(head.out[0].px - Math.min(1.375 * head.root, 26)) < 0.1, `${tag}: the sheet's title keeps its usual size (${head.out[0].px})`);
  const lv = await p.evaluate(() => { const seg = document.querySelector('.lv .seg'); seg.scrollIntoView({ block: 'center' }); const bs = [...seg.children].map((x) => x.getBoundingClientRect());
    return { n: bs.length, rows: new Set(bs.map((r) => Math.round(r.top))).size, ws: bs.map((r) => Math.round(r.width)), h: Math.min(...bs.map((r) => r.height)), in: bs.every((r) => r.left >= 0 && r.right <= document.documentElement.clientWidth) }; });
  ok(lv.n === 3 && (lv.rows === 1 || lv.rows === 3), `${tag}: "Your level" is one row of three or three rows, never two and one (${lv.rows} rows)`);
  ok((lv.rows === 1 || new Set(lv.ws).size === 1) && lv.h >= 48 && lv.in, `${tag}: the three level buttons are 48 px tall or more, on the screen, and the same width when stacked (${lv.ws})`);
  if (zoom === 1) ok(lv.rows === 1, `${tag}: at normal text the three levels share one row`);
  await p.locator('.lv .seg button', { hasText: 'Advanced' }).click(); await p.waitForTimeout(300);
  ok(await p.locator('.lv .seg button.on', { hasText: 'Advanced' }).count() === 1 && await p.getByText('Make it harder:').count() === 1, `${tag}: tapping Advanced still picks it`);
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)), `${tag}: the exercise sheet has no sideways scroll`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/ex-${width}-${zoom}.png` });
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishexlib OK'); process.exit(bad ? 1 : 0);
