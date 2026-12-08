// Phase 25 X4: "Tell us what to improve" in Profile. Nothing is sent by the app: it opens the share sheet (or copies).
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
const PORT = 5493, ORIGIN = `http://127.0.0.1:${PORT}`; const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0; const OUT = process.env.SHOTS || '';
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
async function phone({ share = true, dark = false, scale = 0 } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  const seed = richSeed(NOW); seed.settings.onboarded = true;
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    window.__net = []; const f = window.fetch; window.fetch = (...a) => { window.__net.push(String(a[0])); return f(...a); };
    if (o.scale) document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.scale) + 'px'; });
    window.__clip = ''; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip = t; }, readText: async () => window.__clip }, configurable: true }); } catch (e) {}
    window.__shared = []; if (o.share) navigator.share = async (d) => { window.__shared.push(d); }; else Object.defineProperty(navigator, 'share', { value: undefined }); }, { seed, share, scale });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(800); await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Tell us what to improve/ }).click(); await p.waitForTimeout(300); return { ctx, p };
}
{ const { ctx, p } = await phone(); const row = p.locator('#fb-text');
  ok(await p.locator('#fb-send').isDisabled(), 'Send is off until she has typed something');
  await row.fill('Please make the buttons bigger on the food screen.'); ok(!(await p.locator('#fb-send').isDisabled()), 'Send turns on');
  ok((await p.locator('#fb-send').boundingBox()).height >= 48, 'big Send button');
  if (OUT) await p.screenshot({ path: OUT + '/feedback.png' });
  await p.locator('#fb-send').click(); await p.waitForTimeout(300);
  const sh = await p.evaluate(() => window.__shared); ok(sh.length === 1 && /bigger on the food screen/.test(sh[0].text) && /^Kindstart feedback:/.test(sh[0].text), 'her words go to the share sheet: ' + JSON.stringify(sh));
  ok(await p.locator('#fb-text').count() === 0, 'the sheet closes after sharing');
  const net = await p.evaluate(() => window.__net.filter((u) => !u.startsWith(location.origin))); ok(net.length === 0, 'the app itself sends nothing anywhere: ' + net.join()); await ctx.close(); }
{ const { ctx, p } = await phone({ share: false }); await p.locator('#fb-text').fill('I love the walking videos.'); await p.locator('#fb-send').click(); await p.waitForTimeout(300);
  ok(/Copied/.test(await p.locator('[role=status]').innerText()) && /I love the walking videos/.test(await p.evaluate(() => navigator.clipboard.readText())), 'no share sheet: copied with a kind line'); await ctx.close(); }
{ const { ctx, p } = await phone({ dark: true, scale: 1.6 }); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll at 160%'); if (OUT) await p.screenshot({ path: OUT + '/feedback-dark160.png' }); await ctx.close(); }
await b.close(); srv.kill();
ok(!errs.length, 'console errors: ' + errs.slice(0, 3).join(' | '));
console.log(bad ? bad + ' FAILED' : 'feedbackui ok'); process.exit(bad ? 1 : 0);
