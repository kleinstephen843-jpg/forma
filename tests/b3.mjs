// QA B3: Progress, Profile (every row and sheet at 320/390/430, close by X / backdrop / Escape), onboarding forward/back/skip.
import fs from 'node:fs'; import path from 'node:path';
import { chromium, serve, richSeed, emptySeed, openApp, data } from './lib/seed.mjs';
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(5417); const b = await chromium.launch(); const errs = []; let bad = 0; let sheets = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const tab = async (p, n) => { await p.getByRole('button', { name: new RegExp('^' + n) }).last().tap({ timeout: 4000 }); await p.waitForTimeout(350); };
const st = (p) => p.evaluate(() => ({ wide: document.documentElement.scrollWidth > innerWidth + 1, bad: /\bNaN\b|undefined|Infinity/.test(document.body.innerText) }));
const shot = (p, n) => OUT && p.screenshot({ path: path.join(OUT, n + '.png') });
const sheetOpen = (p) => p.locator('.sheet').count();

for (const [w, mk, label] of [[320, richSeed, 'rich'], [390, emptySeed, 'empty'], [430, richSeed, 'rich']]) {
  const p = await openApp(b, 5417, mk(), { errs, width: w, height: 844 }); p.setDefaultTimeout(3000); const L = `${w}px ${label}`;
  // Progress
  await tab(p, 'Progress'); await shot(p, `b3-${w}-progress`); let s = await st(p); ok(!s.wide, `${L} Progress: sideways scroll`); ok(!s.bad, `${L} Progress: NaN text`);
  // Profile rows
  await tab(p, 'Profile'); await shot(p, `b3-${w}-profile`);
  const rows = await p.locator('main .list-item:visible, main button.list-item:visible').evaluateAll((els) => els.map((e) => (e.innerText || '').trim().split('\n')[0]).filter(Boolean));
  const skip = /Erase|Warm-up|Sounds|Gentle/;
  const closers = ['x', 'backdrop', 'escape'];
  let ci = 0;
  for (const r of [...new Set(rows)]) {
    if (skip.test(r)) continue;
    const loc = p.locator('main .list-item', { hasText: r }).first(); if (!(await loc.count())) continue;
    const e0 = errs.length;
    try { await loc.scrollIntoViewIfNeeded(); await loc.tap(); } catch { continue; } await p.waitForTimeout(350);
    if (!(await sheetOpen(p))) { await tab(p, 'Profile'); continue; } sheets++;
    s = await st(p); ok(!s.wide, `${L} sheet "${r}": sideways scroll`); ok(!s.bad, `${L} sheet "${r}": NaN text`);
    const box = await p.locator('.sheet').first().boundingBox(); ok(box && box.x >= -1 && box.x + box.width <= w + 1, `${L} sheet "${r}": fits width`);
    if (w === 320 && label === 'rich') await shot(p, `b3-320-sheet-${sheets}`);
    const how = closers[ci++ % 3];
    if (how === 'x') await p.getByRole('button', { name: 'Close' }).first().tap(); else if (how === 'escape') await p.keyboard.press('Escape'); else { await p.waitForTimeout(500); await p.mouse.click(w / 2, 12); }
    await p.waitForTimeout(350); ok(!(await sheetOpen(p)), `${L} sheet "${r}": closes by ${how}`);
    ok(errs.length === e0, `${L} sheet "${r}": console error ${errs.slice(e0).join('|')}`);
    if (!(await p.locator('nav.tabbar').count())) await p.reload(); await tab(p, 'Profile');
  }
  await p.context().close();
}

// Onboarding: forward, Back, every Skip, then finish; typing nasty values does not crash
{
  const p = await openApp(b, 5417, { version: 1 }, { errs }); p.setDefaultTimeout(5000);
  const click = async (re) => { const x = p.getByRole('button', { name: re }).first(); if (await x.count()) { await x.tap(); await p.waitForTimeout(250); return true; } return false; };
  await click(/Get started/); await p.getByPlaceholder('Your first name').fill('  Ann 😀 '); await click(/Continue/);
  ok(await click(/^Back/), 'onboarding has a Back button'); ok(await p.getByPlaceholder('Your first name').inputValue() !== '', 'name kept after Back');
  await click(/Continue/); await p.getByLabel('Age').fill('55'); await click(/Continue/);
  await click(/^Back/); ok((await p.getByLabel('Age').inputValue()) === '55', 'age kept after Back'); await click(/Continue/);
  await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('4'); await p.getByLabel('Weight').fill('160'); await click(/Continue/);
  for (let i = 0; i < 14 && !(await p.getByText(/Your plan is ready/).count()); i++) { { const g = p.getByRole('button', { name: /Feel healthier/ }).first(); if (await g.count()) await g.click().catch(() => {}); } if (!(await click(/Skip this one|Skip/))) { if (!(await click(/Continue/))) break; } let x = await st(p); ok(!x.wide && !x.bad, 'onboarding step ' + i + ' clean'); }
  await p.getByText(/Your plan is ready/).waitFor({ timeout: 6000 }).catch(() => ok(false, 'plan ready screen reached via skips')); await shot(p, 'b3-plan-ready');
  await click(/Start using Kindstart/); await p.waitForSelector('nav.tabbar').catch(() => ok(false, 'reached app')); const d = await data(p); ok(d.profile.name && d.profile.name.trim() === d.profile.name, 'name trimmed: ' + JSON.stringify(d.profile.name));
  await p.context().close();
}
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline/i.test(e));
ok(real.length === 0, 'console errors: ' + real.slice(0, 5).join(' | '));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : `b3 OK (${sheets} sheets)`); process.exit(bad ? 1 : 0);
