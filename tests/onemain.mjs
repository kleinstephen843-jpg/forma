// Persona 9 (VoiceOver): every screen has exactly one main landmark and one h1, and every visible button has a name.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
const srv = await serve(5655); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const p = await openApp(b, 5655, richSeed(), { errs });
for (const tab of ['home', 'nutrition', 'workouts', 'progress', 'profile']) {
  await p.evaluate((t) => window.unfold.nav.go(t), tab); await p.waitForTimeout(500);
  const r = await p.evaluate(() => ({ main: document.querySelectorAll('main,[role=main]').length, h1: document.querySelectorAll('h1').length,
    noName: [...document.querySelectorAll('button,a[href]')].filter((e) => e.offsetParent && !(e.getAttribute('aria-label') || e.innerText || '').trim()).length }));
  ok(r.main === 1, tab + ': one main landmark, got ' + r.main); ok(r.h1 === 1, tab + ': one h1'); ok(r.noName === 0, tab + ': every button has a name');
}
ok(errs.length === 0, 'zero console errors: ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED ' + bad : 'onemain OK'); process.exit(bad ? 1 : 0);
