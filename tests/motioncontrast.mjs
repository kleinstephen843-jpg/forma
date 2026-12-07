// X3: with "reduce motion" nothing loops or flashes; with "increase contrast" lines and small text get stronger. Light and dark, five tabs.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
const PORT = 5613, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const seed = richSeed(NOW); seed.settings.onboarded = true;
const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
const ratio = (a, c) => { const x = lum(a), y = lum(c); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
for (const scheme of ['light', 'dark']) {
  const mk = async (opts) => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: scheme, ...opts }); await ctx.clock.setFixedTime(NOW);
    await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
    await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{}' }));
    const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message)); await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); return { ctx, p }; };
  { // reduced motion: no animation anywhere may loop (infinite) on any tab
    const { ctx, p } = await mk({ reducedMotion: 'reduce' });
    for (const tab of ['home', 'plan', 'nutrition', 'progress', 'profile']) { await p.evaluate((t) => window.unfold.nav.go(t), tab); await p.waitForTimeout(500);
      const loops = await p.evaluate(() => document.getAnimations().filter((a) => { const t = a.effect && a.effect.getComputedTiming(); return t && t.iterations === Infinity; }).map((a) => (a.animationName || a.transitionProperty || 'x') + ':' + (a.effect.target && a.effect.target.className)));
      ok(loops.length === 0, `${scheme} ${tab}: looping animations with reduced motion: ${loops.join(', ')}`); }
    await ctx.close();
  }
  { // increase contrast: the line colour and the grey text get strong enough
    const { ctx, p } = await mk({ contrast: 'more' }); await p.waitForTimeout(300);
    const v = await p.evaluate(() => { const cs = getComputedStyle(document.documentElement); return { line: cs.getPropertyValue('--line').trim(), muted: cs.getPropertyValue('--muted').trim(), bg: getComputedStyle(document.body).backgroundColor, surface: cs.getPropertyValue('--surface').trim() }; });
    const hex = (h) => { h = h.replace('#', ''); return `rgb(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)})`; };
    ok(ratio(hex(v.line), v.bg) >= 3, `${scheme}: lines are at least 3:1 against the page (${v.line} on ${v.bg}, ${ratio(hex(v.line), v.bg).toFixed(2)})`);
    const mutedRgb = await p.evaluate(() => { const e = document.createElement('i'); e.style.color = 'var(--muted)'; document.body.appendChild(e); const c = getComputedStyle(e).color; e.remove(); return c; });
    ok(ratio(mutedRgb, v.bg) >= 7, `${scheme}: small grey text is at least 7:1 (${ratio(mutedRgb, v.bg).toFixed(2)})`);
    for (const tab of ['home', 'profile']) { await p.evaluate((t) => window.unfold.nav.go(t), tab); await p.waitForTimeout(400); ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), `${scheme} ${tab}: no sideways scroll`); }
    await ctx.close();
  }
  { // normal settings are untouched
    const { ctx, p } = await mk({}); const line = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--line').trim());
    ok(line === (scheme === 'dark' ? '#3C3730' : '#E8E3DB'), `${scheme}: normal line colour unchanged (${line})`); await ctx.close();
  }
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'motioncontrast OK'); process.exit(bad ? 1 : 0);
