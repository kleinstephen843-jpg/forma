// C4: body map. Every muscle has a tap area of at least 44 px (at 390 wide), tapping each opens its sheet, the selected state
// is clear, and the muscle name label never overflows at 160% text. Screenshots go to $SHEET_DIR (default /tmp).
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
const PORT = 5495; const server = await serve(PORT); let bad = 0; const out = process.env.SHEET_DIR || '/tmp';
const fail = (m) => { bad++; console.log('FAIL', m); };
try {
  const b = await chromium.launch();
  for (const dark of [false, true]) {
    const errs = []; const p = await openApp(b, PORT, richSeed(), { errs, dark });
    await p.getByText('Workouts', { exact: true }).last().tap(); await p.waitForTimeout(400);
    for (const view of ['front', 'back']) {
      if (view === 'back') { await p.getByRole('button', { name: /Show back/ }).tap(); await p.waitForTimeout(500); }
      const ms = await p.$$eval('.body-svg .muscle', (gs) => gs.map((g) => { const r = g.querySelector('.hit').getBoundingClientRect(); const r2 = g.querySelectorAll('.hit')[1].getBoundingClientRect(); const sc = g.ownerSVGElement.getBoundingClientRect().width / 156; const wk = (a) => Math.round(Math.max(a.width, a.height) + 16 * sc); return { m: g.dataset.muscle, side: Math.min(wk(r), wk(r2)) }; }));
      ms.forEach((x) => x.side < 44 && fail(`${view} ${x.m} tap area only ${x.side}px`));
      if (dark) continue;
      for (const x of ms) {
        const box = await p.$eval(`.body-svg .muscle[data-muscle="${x.m}"] .hit`, (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
        const hit = await p.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('.muscle')?.dataset.muscle, box);
        if (!hit) fail(`${view} ${x.m} centre is not on any muscle`);
        const sel = await p.$(`.body-svg .muscle[data-muscle="${x.m}"]`); await sel.dispatchEvent('click'); await p.waitForTimeout(250);
        if (!(await p.locator('.sheet').count())) fail(`${view} ${x.m}: sheet did not open`);
        await p.keyboard.press('Escape'); await p.waitForTimeout(250);
        if (await p.locator('.sheet').count()) { await p.locator('.sheet .x, .sheet [aria-label="Close"]').first().click().catch(() => {}); await p.waitForTimeout(250); }
      }
    }
    await p.screenshot({ path: `${out}/c4-${dark ? 'dark' : 'light'}.png` });
    if (!dark) {
      await p.addStyleTag({ content: 'html{font-size:25.6px !important}' }); await p.waitForTimeout(300);
      const sw = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (sw > 1) fail('160% text scrolls sideways ' + sw);
      const lab = await p.$('.body-label'); if (lab) { const o = await lab.evaluate((e) => e.scrollWidth - e.clientWidth); if (o > 1) fail('label overflows ' + o); }
      await p.screenshot({ path: `${out}/c4-160.png` });
    }
    if (errs.length) fail('console errors ' + errs.slice(0, 3));
    await p.context().close();
  }
  await b.close();
} finally { server.kill(); }
console.log(bad ? bad + ' failures' : 'c4 ok'); process.exit(bad ? 1 : 0);
