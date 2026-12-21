// Plan step 3 (appearance), twenty-ninth pass (2026-12-21): on Progress a date is never split between its month and its day number
// ("Last logged Thu, Dec" / "3", "Week of Nov" / "30 (latest)", "the week of Mon, Nov" / "23").
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5682; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.onboarded = true;
// Every "Dec 3" inside `sel`: are the month and the number on one line?
const dates = (p, sel) => p.evaluate((sel) => { const out = { n: 0, split: 0, text: '' };
  const top = (node, a, z) => { const r = document.createRange(); r.setStart(node, a); r.setEnd(node, z); const q = r.getClientRects(); return q.length ? Math.round(q[0].top) : null; };
  for (const el of document.querySelectorAll(sel)) { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const re = /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s(\d{1,2})/g; let m;
      while ((m = re.exec(n.textContent))) { out.n++; const a = top(n, m.index, m.index + 1); const z = top(n, m.index + m[0].length - 1, m.index + m[0].length);
        if (a !== z) { out.split++; out.text = out.text || n.textContent; } } } }
  return out; }, sel);
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [360, 1.3], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: /^Progress/ }).last().tap(); await p.waitForTimeout(900);
  const main = await p.evaluate(() => document.querySelector('main') ? 'main' : '#app');
  ok(/Last logged \w{3}, \w{3}\s\d/.test(await p.locator(main).innerText()), `${tag}: the weight card says when the weight was last logged`);
  const r = await dates(p, `${main} .chart-readout`);
  ok(r.n >= 4, `${tag}: the four charts say their date (${r.n})`);
  ok(r.split === 0, `${tag}: charts: no date is split between month and day (${r.split}; "${r.text}")`);
  const a = await dates(p, `${main} .tiny, ${main} p`);
  ok(a.n >= 3, `${tag}: "Last logged" and "Since you started" show their dates (${a.n})`);
  ok(a.split === 0, `${tag}: the small lines: no date is split between month and day (${a.split}; "${a.text}")`);
  // a tapped bar keeps its date whole too
  const bar = p.locator(`${main} .chart-wrap svg [role="button"], ${main} .chart-wrap svg rect[tabindex]`).first();
  if (await bar.count()) { await bar.tap({ force: true }).catch(() => {}); await p.waitForTimeout(200); const t = await dates(p, `${main} .chart-readout`); ok(t.split === 0, `${tag}: after tapping a bar no date is split (${t.split}; "${t.text}")`); }
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: no sideways scroll`);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `${bad} FAILED` : 'polishdates: ALL PASS'); process.exit(bad ? 1 : 0);
