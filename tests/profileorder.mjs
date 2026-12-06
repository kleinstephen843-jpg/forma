// Phase 29 Q1 (QA W10): while purchases are paused, Premium is not the third thing on Profile. Settings come first; Premium sits below them.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
const PORT = 5493, ORIGIN = `http://127.0.0.1:${PORT}`; const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
for (const [scheme, scale] of [['light', 1], ['dark', 1], ['light', 1.6]]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: scheme });
  await ctx.clock.setFixedTime(NOW);
  const seed = richSeed(NOW); seed.settings.onboarded = true;
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":false,"status":"none"}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(700);
  if (scale !== 1) await p.addStyleTag({ content: `html{font-size:${scale * 100}%}` });
  await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(500);
  const y = await p.evaluate(() => { const top = (t) => [...document.querySelectorAll('h2')].find((h) => h.textContent.trim() === t)?.getBoundingClientRect().top + scrollY; return { settings: top('Settings'), premium: top('Premium') }; });
  ok(y.settings > 0 && y.premium > 0, `${scheme} ${scale}: both headings exist ` + JSON.stringify(y));
  ok(y.settings < y.premium, `${scheme} ${scale}: Settings come before Premium on Profile ` + JSON.stringify(y));
  await p.evaluate(() => document.getElementById('premium').scrollIntoView()); await p.waitForTimeout(200);
  await p.screenshot({ path: `/tmp/profile-premium-${scheme}-${scale}.png` });
  await ctx.close();
}
ok(errs.length === 0, 'console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? `${bad} FAILED` : 'ALL OK'); process.exit(bad ? 1 : 0);
