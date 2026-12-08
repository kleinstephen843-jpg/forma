// KK2: Progress on day one. Starter weight is not called "logged", no Share button with 0 workouts, streak badges are tucked away until needed, empty charts say one warm line.
import { chromium, serve, emptySeed, richSeed, openApp } from './lib/seed.mjs';
import { lbToKg } from '../js/calc.js';
const srv = await serve(5614); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const shots = process.env.SHOTS; const errs = []; const b = await chromium.launch();
async function go(seed, tag, dark = false, big = false) {
  const p = await openApp(b, 5614, seed, { errs, dark });
  await p.evaluate(() => window.unfold.nav.go('progress')); await p.waitForTimeout(600);
  if (big) await p.addStyleTag({ content: 'html{font-size:160% !important}' });
  const text = await p.locator('body').innerText();
  if (shots) await p.screenshot({ path: `${shots}/${tag}.png`, fullPage: true });
  return { p, text };
}
// day one after "Skip setup"
const s1 = emptySeed(); s1.settings.starterDefaults = true; s1.profile.weightKg = lbToKg(150); s1.weights = [{ date: '2026-12-03', kg: lbToKg(150) }];
{
  const { p, text } = await go(s1, 'day1-light');
  ok(/Starter number\. Log your real weight/.test(text), 'starter weight is called a starter number');
  ok(!/Last logged/.test(text), 'no "Last logged" for the starter number');
  ok(!/Share my week/.test(text), 'no Share my week with nothing done');
  const n = await p.locator('#badge-grid .badge').count(); ok(n > 0 && n < 12, 'badge grid is short on day one: ' + n);
  ok(!/365-day streak/.test(await p.locator('#badge-grid').innerText() + await p.locator('#badge-grid').evaluate((e) => [...e.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')).join(' '))), 'the 365-day streak badge is tucked away');
  ok((await p.locator('.first-week-line').count()) >= 3, 'empty charts show the warm line: ' + await p.locator('.first-week-line').count());
  ok(await p.locator('#badges-all').count() === 1, 'See all badges is offered');
  await p.locator('#badges-all').scrollIntoViewIfNeeded(); await p.locator('#badges-all').tap(); await p.waitForTimeout(200);
  ok(await p.locator('#badge-grid .badge').count() === 12, 'See all badges shows all 12');
  ok(JSON.stringify((await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).weights))) === JSON.stringify(s1.weights), 'weights untouched');
  await p.context().close();
}
await go(s1, 'day1-dark-big', true, true).then(({ p }) => p.context().close());
// a real logger keeps everything
{
  const { p, text } = await go(richSeed(), 'rich');
  ok(/Last logged/.test(text), 'a real weight still says Last logged');
  ok((await p.locator('.first-week-line').count()) === 0, 'no empty-state lines for someone with data');
  await p.context().close();
}
{
  const s3 = emptySeed(); s3.activities = [{ id: 'a1', date: '2026-12-03', type: 'walk', minutes: 20, startedAt: Date.now() }];
  const { p, text } = await go(s3, 'one-walk'); ok(/Share my week/.test(text), 'Share my week appears once there is something this week'); await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED ' + bad : 'progressday1 OK'); process.exit(bad ? 1 : 0);
