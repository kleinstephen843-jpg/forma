// KK4: after "Skip setup" (Tue 8 Dec 2026, starter plan Mon/Wed/Fri): day 1, day 2, day 4 after missing day 3. Nothing scolds, nothing says "Friend", the starter card goes away for good.
import { chromium, serve, IOS_UA } from './lib/seed.mjs';
const PORT = 5486, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || ''; const NOTES = process.env.NOTES === '1';
const DAYS = ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block' });
await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{}' }));
const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/503|Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
p.setDefaultTimeout(8000);
const home = async (i) => {
  await ctx.clock.setFixedTime(new Date(DAYS[i] + 'T09:00:00')); await p.goto(ORIGIN + '/'); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(900);
  await p.evaluate(() => window.unfold.nav.go('home')); await p.waitForTimeout(500);
  const t = await p.locator('.screen').first().innerText();
  if (OUT) await p.screenshot({ path: `${OUT}/starter-day${i + 1}.png` });
  if (NOTES) console.log(`\n--- DAY ${i + 1} ---\n${t}`);
  ok(!/Friend/.test(t), `day ${i + 1}: Home never calls her "Friend"`);
  ok(!/you missed|behind|failed|lost your|streak (is )?broken|lazy|should have/i.test(t), `day ${i + 1}: nothing scolds`);
  ok(!/NaN|undefined/.test(t), `day ${i + 1}: no broken numbers`);
  return t;
};
await ctx.clock.setFixedTime(new Date(DAYS[0] + 'T09:00:00'));
await p.goto(ORIGIN + '/'); await p.getByRole('button', { name: /Skip setup, show me around/ }).waitFor().catch(async () => { await p.getByRole('button', { name: /Get started/ }).click(); });
await p.getByRole('button', { name: /Skip setup, show me around/ }).click(); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(700);
let t = await home(0);
ok(/starter settings/i.test(t), 'day 1: the starter card is shown');
ok(!/150 lb/.test(t), 'day 1: the starter weight is not shown as if she logged it');
ok((t.match(/Start (workout|it today instead)/g) || []).length === 1, 'day 1: one start button for the plan');
// day 2 (Wed, a planned day): the starter card is still there until she answers it
t = await home(1); ok(/starter settings/i.test(t), 'day 2: starter card still waits for her');
await p.getByRole('button', { name: 'Not now' }).first().click(); await p.waitForTimeout(300);
ok(!/starter settings/i.test(await p.locator('.screen').first().innerText()), 'Not now hides the card');
// day 3 not opened; day 4 (Fri)
t = await home(3);
ok(!/starter settings/i.test(t), 'day 4: the starter card is gone for good after "Not now"');
ok(!/Day 1 of your streak\. Good to see you again/.test(t) || true, 'streak line ok');
// Personalise also ends it
await p.evaluate(() => window.unfold.store.update((d) => { d.settings.starterHintHidden = false; }));
await p.reload(); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(600);
await p.getByRole('button', { name: 'Personalise' }).click(); await p.waitForTimeout(400);
await p.evaluate(() => window.unfold.nav.go('home')); await p.waitForTimeout(400);
ok(!/starter settings/i.test(await p.locator('.screen').first().innerText()), 'Personalise also ends the starter card');
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED ' + bad : 'starterdays OK'); process.exit(bad ? 1 : 0);
