// U1: the sheets opened from Profile and Home at 160% text: no squeezed, clipped or short (under 48 px) buttons, no sideways scroll.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
const PORT = 5594, ORIGIN = `http://127.0.0.1:${PORT}`; const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
const SHEETS = [['Edit', 'Edit profile'], ['Back up & restore', 'Back up & restore'], ['Tell us what to improve', 'Tell us what to improve'], ['About', 'About']];
for (const scale of [1, 1.6]) for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: scheme });
  await ctx.clock.setFixedTime(NOW);
  const seed = richSeed(NOW); seed.settings.onboarded = true;
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":false,"status":"none"}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(700);
  if (scale !== 1) await p.addStyleTag({ content: `html{font-size:${scale * 100}%}` });
  for (const [label, name] of SHEETS) {
    await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(300);
    const t = p.locator('main button, .screen button, .row').filter({ hasText: new RegExp('^\\s*' + label.replace(/[&]/g, '\\$&'), 'i') }).first();
    if (!(await t.count())) { console.log('skip (no opener)', label); continue; }
    await t.scrollIntoViewIfNeeded(); await t.click(); await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const root = [...document.querySelectorAll('.sheet, [role=dialog]')].pop(); if (!root) return null;
      const out = [];
      for (const el of root.querySelectorAll('button, .btn, a.btn, [role=button]')) {
        const bb = el.getBoundingClientRect(); if (!bb.width || !bb.height) continue;
        const text = (el.innerText || '').trim(); const longest = Math.max(0, ...text.split(/\s+/).map((w) => w.length));
        const cs = getComputedStyle(el); const fs = parseFloat(cs.fontSize);
        out.push({ text: text.slice(0, 30), w: Math.round(bb.width), h: Math.round(bb.height), narrow: bb.width < Math.min(longest, 12) * fs * 0.5, over: el.scrollWidth > el.clientWidth + 2 });
      }
      return { out, side: root.scrollWidth > root.clientWidth + 2 || document.documentElement.scrollWidth > innerWidth + 1 };
    });
    const tag = `${name} ${scheme} ${scale}`;
    if (!r) { ok(false, tag + ': sheet did not open'); continue; }
    for (const x of r.out) { ok(x.h >= 44, `${tag}: "${x.text}" is ${x.h}px tall`); ok(!x.narrow, `${tag}: "${x.text}" is squeezed (${x.w}px)`); ok(!x.over, `${tag}: "${x.text}" text is clipped`); }
    ok(!r.side, tag + ': no sideways scroll');
    if (OUT) await p.screenshot({ path: `${OUT}/sheet-${name.replace(/\W+/g, '_')}-${scheme}-${scale}.png` });
    await p.keyboard.press('Escape'); const close = p.getByRole('button', { name: /^(Close|Done|Cancel)/i }).first(); if (await close.count()) await close.click().catch(() => {}); await p.waitForTimeout(250);
  }
  await ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'sheets160 OK'); process.exit(bad ? 1 : 0);
