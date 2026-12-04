// C7: charts show a readout for the latest value, tapping a point/bar changes it, big numbers are tabular, chart text is readable.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
const PORT = 5499; const server = await serve(PORT); let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
try {
  const b = await chromium.launch();
  for (const dark of [false, true]) {
    const errs = []; const p = await openApp(b, PORT, richSeed(), { errs, dark });
    await p.waitForTimeout(600);
    await p.locator('.tab', { hasText: 'Progress' }).click(); await p.waitForTimeout(700);
    const n = await p.locator('.chart-readout').count();
    if (n < 3) fail('readouts ' + n);
    const bar = p.locator('.chart-wrap').nth(1);
    await bar.scrollIntoViewIfNeeded();
    const before = await bar.locator('.chart-readout').innerText();
    if (!/latest/i.test(before)) fail('no latest marker: ' + before);
    const box = await bar.locator('svg').boundingBox();
    await p.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.5); await p.waitForTimeout(200);
    const after = await bar.locator('.chart-readout').innerText();
    if (after === before) fail('tap did not change readout: ' + after);
    const tn = await p.evaluate(() => getComputedStyle(document.querySelector('.big-num')).fontVariantNumeric + '|' + getComputedStyle(document.querySelector('.chart text')).fontVariantNumeric);
    if (!/tabular/.test(tn.split('|')[0]) || !/tabular/.test(tn.split('|')[1])) fail('tabular ' + tn);
    const small = await p.evaluate(() => [...document.querySelectorAll('.chart text')].filter((t) => t.getBoundingClientRect().height && t.getBoundingClientRect().height < 11).length);
    if (small) fail('tiny chart text ' + small);
    if (process.env.SHOTS) await bar.screenshot({ path: `${process.env.SHOTS}/c7-${dark ? 'dark' : 'light'}.png` });
    if (errs.length) fail('console errors ' + JSON.stringify(errs));
    await p.close();
  }
  await b.close();
} finally { server.kill(); }
console.log(bad ? 'C7 FAILED' : 'C7 PASS'); process.exit(bad ? 1 : 0);
