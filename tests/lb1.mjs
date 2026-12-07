// LB1: the open cosmetic QA rows (2, 3, 4, 7, 8, 16), one check per row.
// Row 4: on Home, a protein total of 0 is drawn in the normal ink colour (a zero is never red; see DESIGN.md).
// W6 (LB4): protein used to be shown twice in the Home nutrition card; it is now shown once, with its goal, under the ring.
import { chromium, serve, openApp, emptySeed, richSeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5472); const b = await chromium.launch(); const errs = [];
for (const dark of [false, true]) {
  const read = async (seed) => {
    const p = await openApp(b, 5472, seed, { errs, dark });
    const r = await p.evaluate(() => { const card = document.querySelector('#home-nutrition'); const v = card.querySelector('.macro .v'); const ink = getComputedStyle(card.querySelector('b')).color;
      const times = [...card.querySelectorAll('span, div, b')].filter((e) => e.children.length === 0 && e.textContent.trim() === 'Protein').length;
      return { text: v.textContent, color: getComputedStyle(v).color, ink, times, old: !!document.querySelector('#home-protein') }; });
    await p.context().close(); return r;
  };
  const zero = await read(emptySeed());
  ok(zero.text === '0' && zero.color === zero.ink, `row 4 (${dark ? 'dark' : 'light'}): 0 protein is plain ink, got ${zero.color} vs ${zero.ink}`);
  const some = await read(richSeed());
  ok(some.text !== '0' && some.color === some.ink, `row 4 (${dark ? 'dark' : 'light'}): eaten protein is plain ink too (${some.text})`);
  // W6 (LB4): protein is shown once in the Home nutrition card, not twice.
  ok(zero.times === 1 && some.times === 1 && !zero.old, `W6 (${dark ? 'dark' : 'light'}): Home shows protein once (${zero.times}, ${some.times})`);
}
// Rows 2 and 8: the pop-up message sits at the top of the screen, clear of the tab bar and of every button and card in the lower
// two-thirds of the screen, and a tap goes straight through it. An Undo button inside it can still be tapped and is 48px tall.
// Row 3: on Home at 390 px the "Scan a meal" and "Log weight" titles each stay on one line.
for (const dark of [false, true]) {
  const p = await openApp(b, 5472, emptySeed(), { errs, dark });
  for (const label of ['Scan a meal', 'Log weight']) {
    const box = await p.locator('b', { hasText: label }).first().evaluate((el) => ({ h: el.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.5 }));
    ok(box.h <= box.lh * 1.4, `row 3 (${dark ? 'dark' : 'light'}): "${label}" is on one line (${box.h} vs line ${box.lh})`);
  }
  await p.evaluate(async () => { const m = await import('./js/ui.js'); window.__undone = 0; m.toast('Walk saved. Nice work.', 'ok', { action: 'Undo', onAction: () => { window.__undone++; }, ms: 20000 }); });
  await p.waitForTimeout(450);
  const t = await p.evaluate(() => { const r = document.querySelector('.toast').getBoundingClientRect(); const a = document.querySelector('.toast-action').getBoundingClientRect(); const tb = document.querySelector('.tabbar').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, ah: a.height, tabTop: tb.top, w: innerWidth, h: innerHeight, pe: getComputedStyle(document.querySelector('.toast')).pointerEvents }; });
  ok(t.top >= 0 && t.bottom < t.h / 3 && t.bottom < t.tabTop, `rows 2/8 (${dark ? 'dark' : 'light'}): message is in the top third, away from the tab bar (${Math.round(t.top)}-${Math.round(t.bottom)})`);
  ok(t.left >= 8 && t.right <= t.w - 8, 'rows 2/8: message stays inside the screen');
  ok(t.pe === 'none' && t.ah >= 48, 'rows 2/8: taps pass through the message; Undo is 48px tall');
  await p.locator('.toast-action').tap(); await p.waitForTimeout(150);
  ok(await p.evaluate(() => window.__undone) === 1 && await p.locator('.toast').count() === 0, 'rows 2/8: Undo still works and closes the message');
  // A tap on something under the message still lands (the Profile button in the top corner of Home).
  await p.evaluate(async () => { const m = await import('./js/ui.js'); m.toast('A long message that reaches right across the top of the screen, corner to corner', 'ok', { ms: 20000 }); });
  await p.waitForTimeout(450);
  const hit = await p.evaluate(() => { const r = document.querySelector('.toast').getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!el && !el.closest('.toast'); });
  ok(hit, 'rows 2/8: the screen under the message can still be tapped');
  await p.context().close();
}
// Row 7: at 160% text the number inside the Nutrition ring (and the Home ring) stays inside the ring's inner circle.
// Row 16: at 160% text a long recipe name keeps the sheet header to three lines or fewer, and the header covers the full sheet width.
for (const dark of [false, true]) {
  const p = await openApp(b, 5472, richSeed(), { errs, dark });
  await p.evaluate(() => { document.documentElement.style.fontSize = (17 * 1.6) + 'px'; });
  const ringFits = () => p.evaluate(() => [...document.querySelectorAll('.ring-wrap')].filter((w) => w.querySelector('.ring-label .big-num')).map((w) => { const c = w.querySelector('svg circle'); const inner = 2 * c.r.baseVal.value - parseFloat(c.getAttribute('stroke-width')); const wr = w.getBoundingClientRect(); const cx = wr.left + wr.width / 2; return [...w.querySelectorAll('.ring-label .big-num, .ring-label .tiny')].every((el) => { const rg = document.createRange(); rg.selectNodeContents(el); const r = rg.getBoundingClientRect(); return r.width <= inner - 4 && Math.abs((r.left + r.right) / 2 - cx) < 6; }); }));
  await p.waitForTimeout(300);
  let fits = await ringFits(); ok(fits.length >= 1 && fits.every(Boolean), `row 7 (${dark ? 'dark' : 'light'}): Home ring text fits at 160%`);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(500);
  fits = await ringFits(); ok(fits.length >= 1 && fits.every(Boolean), `row 7 (${dark ? 'dark' : 'light'}): Nutrition ring text fits at 160%`);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Dinner', exact: true }).tap(); await p.waitForTimeout(200);
  await p.getByRole('button', { name: 'How to make Chicken, brown rice and green beans' }).tap(); await p.waitForTimeout(300);
  const head = await p.evaluate(() => { const h = document.querySelector('.sheet-head'); const t = h.querySelector('h2'); const s = h.closest('.sheet').getBoundingClientRect(); const r = h.getBoundingClientRect(); const fs = parseFloat(getComputedStyle(t).fontSize); return { lines: Math.round(t.getBoundingClientRect().height / (parseFloat(getComputedStyle(t).lineHeight) || fs * 1.2)), fs, full: r.left <= s.left + 1 && r.right >= s.right - 1 - (s.width - h.closest('.sheet').clientWidth) }; });
  ok(head.lines <= 3 && head.fs >= 22, `row 16 (${dark ? 'dark' : 'light'}): recipe header is ${head.lines} lines at ${head.fs}px`);
  ok(head.full, 'row 16: the header covers the sheet edge to edge, so nothing shows beside it while scrolling');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'lb1 OK'); process.exit(bad ? 1 : 0);
