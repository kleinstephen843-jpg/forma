// C5: motion and touch feel. Shared timings are tokens, tappables have a pressed state, sheets slide in within 220 ms,
// the Home ring number counts up and ends on the right value, and reduced-motion shows the final value with no animation.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
const PORT = 5496; const server = await serve(PORT); let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
try {
  const b = await chromium.launch();
  const errs = []; const p = await openApp(b, PORT, richSeed(), { errs });
  await p.waitForTimeout(1200);
  const css = await p.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const btn = document.querySelector('.btn, .chip, .tab');
    return { press: root.getPropertyValue('--t-press').trim(), sheet: root.getPropertyValue('--t-sheet').trim(), page: root.getPropertyValue('--t-page').trim(),
      btnDur: btn ? getComputedStyle(btn).transitionDuration : '' };
  });
  if (css.press !== '.12s' || css.sheet !== '.22s' || css.page !== '.3s') fail('timing tokens ' + JSON.stringify(css));
  if (!/0\.12s/.test(css.btnDur)) fail('tappable press duration ' + css.btnDur);
  const big = await p.locator('.big-num').first().innerText();
  if (!/^[\d,]+$/.test(big.trim())) fail('ring number not a clean number: ' + big);
  const sheetAnim = await p.evaluate(() => { const s = document.createElement('div'); s.className = 'sheet'; document.body.appendChild(s); const a = getComputedStyle(s).animationDuration; s.remove(); return a; });
  if (!/0\.22s/.test(sheetAnim)) fail('sheet slide duration ' + sheetAnim);
  await b.close();
  // reduced motion: no animation, final value right away
  const b2 = await chromium.launch(); const e2 = [];
  const ctxP = await openApp(b2, PORT, richSeed(), { errs: e2 });
  await ctxP.emulateMedia({ reducedMotion: 'reduce' });
  await ctxP.waitForTimeout(400);
  const dur = await ctxP.evaluate(() => getComputedStyle(document.querySelector('.card')).transitionDuration + '|' + getComputedStyle(document.querySelector('.big-num')).animationDuration);
  if (/[1-9]\d*(\.\d+)?s/.test(dur.replace(/0\.01ms|0s/g, '')) && !/0\.00001s|1e-05s/.test(dur)) fail('reduced motion durations ' + dur);
  const big2 = await ctxP.locator('.big-num').first().innerText();
  if (big2.trim() !== big.trim()) fail('count-up final value differs: ' + big2 + ' vs ' + big);
  if (e2.length || errs.length) fail('console errors ' + JSON.stringify([...errs, ...e2]));
  await b2.close();
} finally { server.kill(); }
console.log(bad ? 'C5 FAILED' : 'C5 PASS'); process.exit(bad ? 1 : 0);
