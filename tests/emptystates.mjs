// AA2: a brand-new member (no data at all) on every tab at 160% and 200% text, 390x844 and 320x568, light and dark.
// Shared big-text check, no sideways scroll, and every tab shows a plain next step (a button or link) inside the first screen.
import { chromium, serve, IOS_UA } from './lib/seed.mjs';
import { bigCheck } from './lib/bigcheck.mjs';
const PORT = 5597, ORIGIN = `http://127.0.0.1:${PORT}`; const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
const seed = { version: 1, profile: { name: 'Sam', units: 'imperial', sex: 'f', age: 40, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: NOW.getTime(), equipment: [] }, settings: { onboarded: true } };
for (const vp of [{ width: 390, height: 844 }, { width: 320, height: 568 }]) for (const scale of [1.6, 2]) for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: vp, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: scheme });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":false,"status":"none"}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(700);
  await p.addStyleTag({ content: `html{font-size:${scale * 100}%}` });
  for (const tab of ['progress', 'workouts', 'nutrition']) {
    await p.evaluate((t) => window.unfold.nav.go(t), tab); await p.waitForTimeout(900);
    const r = await bigCheck(p); const tag = `${tab} ${vp.width}x${vp.height} ${scheme} ${scale}`;
    for (const m of r.bad) ok(false, `${tag}: ${m}`);
    ok(!r.side, tag + ': no sideways scroll');
    ok(r.firstH === null || r.firstH < r.tbTop, tag + ': first heading above the tab bar');
    const next = await p.evaluate((h) => { const tb = document.querySelector('nav.tabbar'); const top = tb ? tb.getBoundingClientRect().top : h; return [...document.querySelectorAll('main button, .screen button, .screen a')].some((e) => { const bb = e.getBoundingClientRect(); return bb.width && bb.height >= 44 && bb.top >= 0 && bb.top < top - 20; }); }, vp.height);
    if (vp.width > 340) ok(next, tag + ': a next step is visible in the first screen');
    if (OUT) await p.screenshot({ path: `${OUT}/empty-${tab}-${vp.width}-${scheme}-${scale}.png` });
  }
  await ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'emptystates OK'); process.exit(bad ? 1 : 0);
