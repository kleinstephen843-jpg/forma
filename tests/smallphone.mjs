// W2: small phones (iPhone SE 375x667, tiny 320x568) at normal and 160% text.
// U2 + U3 (original): the five main screens at 160% and 200% text. Fails if a button is narrower than its longest word (T4-type squeeze),
// a heading breaks one or two letters per line, text is clipped inside its button, content sideways-scrolls, or a heading hides behind the tab bar.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
import { bigCheck } from './lib/bigcheck.mjs';
const PORT = 5599, ORIGIN = `http://127.0.0.1:${PORT}`; const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
for (const [W, H] of [[375, 667], [320, 568]]) for (const scale of [1, 1.6]) for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: scheme });
  await ctx.clock.setFixedTime(NOW);
  const seed = richSeed(NOW); seed.settings.onboarded = true;
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":false,"status":"none"}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(700);
  await p.addStyleTag({ content: `html{font-size:${scale * 100}%}` });
  for (const tab of ['home', 'nutrition', 'workouts', 'progress', 'profile']) {
    await p.evaluate((t) => window.unfold.nav.go(t), tab); await p.waitForTimeout(700);
    const r = await bigCheck(p);
    const tag = `${tab} ${W}x${H} ${scheme} ${scale}`;
    for (const m of r.bad) ok(false, `${tag}: ${m}`);
    ok(!r.side, tag + ': no sideways scroll');
    ok(r.firstH === null || r.firstH < r.tbTop, tag + ': first heading is above the tab bar');
    if (OUT) await p.screenshot({ path: `${OUT}/small-${tab}-${W}-${scheme}-${scale}.png` });
  }
  await ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'smallphone OK'); process.exit(bad ? 1 : 0);
