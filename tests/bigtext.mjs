// U2 + U3: the five main screens at 160% and 200% text. Fails if a button is narrower than its longest word (T4-type squeeze),
// a heading breaks one or two letters per line, text is clipped inside its button, content sideways-scrolls, or a heading hides behind the tab bar.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
const PORT = 5595, ORIGIN = `http://127.0.0.1:${PORT}`; const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
for (const scale of [1.6, 2]) for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: scheme });
  await ctx.clock.setFixedTime(NOW);
  const seed = richSeed(NOW); seed.settings.onboarded = true;
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":false,"status":"none"}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(700);
  await p.addStyleTag({ content: `html{font-size:${scale * 100}%}` });
  for (const tab of ['home', 'nutrition', 'workouts', 'progress', 'profile']) {
    await p.evaluate((t) => window.unfold.nav.go(t), tab); await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
      const bad = []; const tb = document.querySelector('nav.tabbar'); const tbTop = tb ? tb.getBoundingClientRect().top : innerHeight;
      for (const el of document.querySelectorAll('main button, .screen button, .screen .btn, .screen a.btn, nav.tabbar button, nav.tabbar a')) {
        const bb = el.getBoundingClientRect(); if (!bb.width || !bb.height || getComputedStyle(el).visibility === 'hidden') continue;
        const text = (el.innerText || '').trim(); if (!text) continue;
        const fs = parseFloat(getComputedStyle(el).fontSize); const words = text.split(/\s+/);
        const longest = Math.max(...words.map((w) => w.length));
        if (bb.width < Math.min(longest, 8) * fs * 0.42) bad.push(`"${text.slice(0, 24)}" squeezed to ${Math.round(bb.width)}px`);
        if (el.scrollWidth > el.clientWidth + 3 && getComputedStyle(el).overflow !== 'visible') bad.push(`"${text.slice(0, 24)}" clipped`);
      }
      for (const h of document.querySelectorAll('.screen h1, .screen h2, .screen h3')) {
        const bb = h.getBoundingClientRect(); if (!bb.width) continue; const fs = parseFloat(getComputedStyle(h).fontSize);
        const lines = Math.round(bb.height / (fs * 1.1)); const chars = h.innerText.trim().length;
        if (chars > 3 && lines >= chars / 2.5 && lines > 3) bad.push(`heading "${h.innerText.slice(0, 20)}" breaks into ${lines} lines`);
      }
      return { bad, side: document.documentElement.scrollWidth > innerWidth + 1, firstH: (() => { const h = document.querySelector('.screen h1, .screen h2'); return h ? Math.round(h.getBoundingClientRect().top) : null; })(), tbTop };
    });
    const tag = `${tab} ${scheme} ${scale}`;
    for (const m of r.bad) ok(false, `${tag}: ${m}`);
    ok(!r.side, tag + ': no sideways scroll');
    ok(r.firstH === null || r.firstH < r.tbTop, tag + ': first heading is above the tab bar');
    if (OUT) await p.screenshot({ path: `${OUT}/big-${tab}-${scheme}-${scale}.png` });
  }
  await ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'bigtext OK'); process.exit(bad ? 1 : 0);
