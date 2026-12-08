// KK5 persona 36 follow-up: Progress on day one at 160% text has a plain next step in the first screen, and no badge word splits mid-word.
import { chromium, serve, IOS_UA } from './lib/seed.mjs';
const PORT = 5599; const NOW = new Date(2026, 11, 9, 10); const srv = await serve(PORT); let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const seed = { version: 1, profile: { name: 'Sam', units: 'imperial', sex: 'f', age: 40, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: NOW.getTime(), equipment: [] }, settings: { onboarded: true } };
const b = await chromium.launch();
for (const [w, h] of [[390, 844], [320, 568]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, userAgent: IOS_UA, serviceWorkers: 'block' }); await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${PORT}/`); await p.waitForTimeout(700);
  await p.addStyleTag({ content: 'html{font-size:160%}' });
  await p.evaluate(() => window.unfold.nav.go('progress')); await p.waitForTimeout(900);
  const r = await p.evaluate(() => { const tb = document.querySelector('nav.tabbar').getBoundingClientRect().top; const f = document.querySelector('#first-step'); const fb = f && f.getBoundingClientRect();
    const split = [...document.querySelectorAll('.badge b')].filter((e) => { const rg = document.createRange(); rg.selectNodeContents(e); const words = e.textContent.trim().split(/\s+/); return words.some((wd) => { const a = document.createElement('span'); a.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + getComputedStyle(e).font; a.textContent = wd; document.body.appendChild(a); const ww = a.getBoundingClientRect().width; a.remove(); return ww > e.clientWidth + 1; }); }).map((e) => e.textContent);
    return { shown: !!f && fb.top > 0 && fb.bottom < tb, split, side: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
  if (w > 340) ok(r.shown, `${w}: first-step button is on the first screen`); ok(!r.split.length, `${w}: badge words fit: ${r.split}`); ok(r.side <= 1, `${w}: no sideways scroll`);
  await p.locator('#first-step').scrollIntoViewIfNeeded(); await p.locator('#first-step').click(); await p.waitForTimeout(700);
  ok(await p.evaluate(() => (document.querySelector('h1')?.textContent||'').trim() !== 'Your progress'), `${w}: tap goes to Workouts`);
  ok(!errs.length, 'no errors ' + errs);
  await ctx.close();
}
await b.close(); srv.kill(); console.log(bad ? bad + ' failures' : 'progressstep ok'); process.exit(bad ? 1 : 0);
