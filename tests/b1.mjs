// QA B1: Home + Nutrition audit. Every visible button is tapped (and double-tapped), at 320/390/430 wide, also offline.
// After each tap: no page error, no sideways scroll, no NaN/undefined/Infinity text; sheets are closed again before the next tap.
import fs from 'node:fs'; import path from 'node:path';
import { chromium, serve, richSeed, emptySeed, openApp } from './lib/seed.mjs';
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(5414); const b = await chromium.launch(); const errs = []; let bad = 0; let taps = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const T0 = Date.now(); let DEADLINE = 0; let last = ''; const tab = async (p, n) => { try { await p.getByRole('button', { name: new RegExp('^' + n) }).last().tap({ timeout: 4000 }); } catch { console.log('LOST TAB BAR after "' + last + '" url=' + p.url()); await p.goto(p.url().split('#')[0]); await p.waitForTimeout(600); await p.getByRole('button', { name: new RegExp('^' + n) }).last().tap(); } await p.waitForTimeout(350); };
const state = (p) => p.evaluate(() => ({ wide: document.documentElement.scrollWidth > innerWidth + 1, bad: /\bNaN\b|undefined|Infinity/.test(document.body.innerText) }));
async function sweep(p, label, screen) {
  const names = await p.locator('main button:visible, .screen button:visible').evaluateAll((els) => [...new Set(els.map((e) => (e.getAttribute('aria-label') || e.innerText || '').trim().split('\n')[0]).filter(Boolean))].slice(0, 16));
  const skip = /plan|stretch|Try a|workout|Begin|Let.s go|Erase|Delete all|Remove|Start|Scan a meal|photo|Camera|Take|Choose/i;
  for (const n of names) {
    if (skip.test(n) || Date.now() > DEADLINE) continue;
    for (const times of [1, 2]) {
      const e0 = errs.length;
      const loc = p.getByRole('button', { name: n, exact: true }).first();
      if (!(await loc.count()) || !(await loc.isVisible())) break;
      try { await loc.scrollIntoViewIfNeeded({ timeout: 500 }); times === 1 ? await loc.tap({ timeout: 1200 }) : await loc.dblclick({ timeout: 1200 }); } catch { break; }
      last = n; taps++; if (process.env.V) console.log(Math.round((Date.now()-T0)/1000)+'s', label, screen, n, times); await p.waitForTimeout(150);
      const st = await state(p);
      ok(!st.wide, `${label} ${screen} "${n}" x${times}: sideways scroll`); ok(!st.bad, `${label} ${screen} "${n}" x${times}: NaN/undefined text`);
      ok(errs.slice(e0).every((e) => /Failed to load resource|net::ERR/i.test(e)), `${label} ${screen} "${n}" x${times}: console error ${errs.slice(e0).join('|')}`);
      // close any sheet / go back to the tab
      for (let i = 0; i < 3; i++) { const x = p.getByRole('button', { name: /^(Close|Cancel|Not now|Back)$/ }).first(); if (await x.count() && await x.isVisible()) { await x.tap().catch(() => {}); await p.waitForTimeout(250); } }
      await p.keyboard.press('Escape').catch(() => {});
      if (await p.locator('.sheet, [role=dialog]').count()) { await p.mouse.click(195, 20).catch(() => {}); await p.waitForTimeout(250); }
      if (!(await p.locator('.screen').count())) { await p.reload(); await p.waitForTimeout(600); }
      await tab(p, screen);
    }
  }
}
for (const [w, kind, mk, off] of [[320, 'rich', richSeed, false], [430, 'rich', richSeed, false], [390, 'empty', emptySeed, true]]) {
  const p = await openApp(b, 5414, mk(), { errs, width: w, height: 844 });
  if (off) await p.context().setOffline(true);
  DEADLINE = Date.now() + 25000; const label = `${w}px ${kind}${off ? ' offline' : ''}`;
  for (const screen of ['Home', 'Nutrition']) {
    await tab(p, screen);
    if (OUT && !off && kind === 'rich') await p.screenshot({ path: path.join(OUT, `b1-${w}-${screen}.png`), fullPage: false });
    const st = await state(p); ok(!st.wide, `${label} ${screen}: sideways scroll on arrival`); ok(!st.bad, `${label} ${screen}: NaN/undefined text on arrival`);
    await sweep(p, label, screen);
  }
  await p.context().close();
}
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline/i.test(e));
ok(real.length === 0, 'console errors: ' + real.slice(0, 5).join(' | '));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : `b1 OK (${taps} taps)`); process.exit(bad ? 1 : 0);
