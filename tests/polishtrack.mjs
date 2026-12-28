// Plan step 3 (appearance), pass 49 (2026-12-28). Two small things on the new "track" rows (added 2026-12-27):
// 1. Setup, "You're all set": at large text the "Change" link beside "Your track" was squeezed narrower than its own word,
//    so the word stuck out past the card's inner edge. The link now keeps its full width; the words beside it wrap instead.
// 2. Profile, the "Track" row was 46.5 px tall at normal text. Every tap target is 48 px or more (DESIGN.md).
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5699; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => (z === 1 ? null : p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, z));
for (const [width, zoom, dark] of [[320, 1], [320, 1.3], [320, 1.6, true], [375, 1], [390, 1.3], [390, 1.6], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  // 1. setup
  const p = await openApp(b, PORT, { version: 1 }, { errs, width, scale: 1, dark: !!dark }); await zoomTo(p, zoom);
  const cont = async () => { await p.getByRole('button', { name: /Continue/ }).tap(); await p.waitForTimeout(300); };
  await p.getByRole('button', { name: /Get started/ }).tap(); await p.waitForTimeout(300);
  await p.getByPlaceholder('Your first name').fill('Ann'); await cont(); await p.getByLabel('Age').fill('52'); await cont();
  await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('5'); await p.getByLabel('Weight').fill('150'); await cont();
  await p.getByRole('button', { name: /Feel healthier/ }).tap(); await cont();
  for (let i = 0; i < 8 && !(await p.locator('#setup-track').count()); i++) { const s = p.getByRole('button', { name: /Skip this one/ }); if (await s.count()) await s.tap(); else await cont(); await p.waitForTimeout(300); }
  ok(await p.locator('#setup-track').count() === 1, `${tag}: setup reaches "You're all set" with the track card`);
  await p.waitForTimeout(500); // let the step finish sliding in before measuring
  const seen = [];
  for (let k = 0; k < 3; k++) {
    const m = await p.evaluate(() => { const c = document.querySelector('#setup-track'), l = document.querySelector('#track-change'); const cr = c.getBoundingClientRect(), lr = l.getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(l); const wr = r.getBoundingClientRect(); const d = c.querySelector('.row > div'); const dr = d.getBoundingClientRect();
      return { t: c.querySelector('b').textContent, in: cr.right - parseFloat(getComputedStyle(c).paddingRight), wordL: wr.left, wordR: wr.right, linkL: lr.left, linkR: lr.right, h: lr.height, divR: dr.right, side: document.documentElement.scrollWidth > innerWidth + 1, sw: document.documentElement.scrollWidth }; });
    seen.push(m.t);
    ok(m.wordR <= m.in + 0.5, `${tag} ${m.t}: the word "Change" stays inside the card (word ends at ${Math.round(m.wordR)}, card's inner edge ${Math.round(m.in)})`);
    ok(m.wordL >= m.linkL - 0.5 && m.wordR <= m.linkR + 0.5, `${tag} ${m.t}: the "Change" link is as wide as its word`);
    ok(m.divR <= m.wordL + 0.5, `${tag} ${m.t}: "Your track" does not run under "Change"`);
    ok(m.h >= 48 && !m.side, `${tag} ${m.t}: "Change" is 48 px tall or more and nothing scrolls sideways (${Math.round(m.h)} px tall, page ${m.sw} px wide)`);
    await p.locator('#track-change').tap(); await p.waitForTimeout(200);
  }
  ok(new Set(seen).size === 3, `${tag}: "Change" still steps through three tracks (${seen.join(', ')})`);
  if (process.env.SHOTS) await p.locator('#setup-track').screenshot({ path: `${process.env.SHOTS}/track-${width}-${Math.round(zoom * 100)}.png` });
  await p.context().close();
  // 2. Profile
  const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.badgesSeen = ['x'];
  const q = await openApp(b, PORT, seed, { errs, width, scale: 1, dark: !!dark, path: '/#profile' }); await zoomTo(q, zoom); await q.waitForTimeout(300);
  const h = await q.evaluate(() => document.querySelector('#track-row').getBoundingClientRect().height);
  ok(h >= 48, `${tag}: Profile "Track" row is 48 px tall or more (${h})`);
  await q.locator('#track-row').tap(); await q.waitForTimeout(400);
  ok(await q.locator('.sheet [data-track]').count() >= 3, `${tag}: the Track row still opens "Your track"`);
  await q.context().close();
}
ok(!errs.length, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `polishtrack: ${bad} FAILED` : 'polishtrack ok'); process.exit(bad ? 1 : 0);
