// Plan step 3 (appearance), pass 61 (2027-01-01). After the owner switched phone reminders on and split the Home greeting:
// 1. Profile > Calendar reminders (Lock In, Lift, Prep) with reminders on: "Reminders are on. One a day at most, never on a day
//    you trained." was squeezed into a column a few words wide beside "Turn off" on small phones at large text. The sentence now
//    keeps a readable width and "Turn off" drops under it, at the right, when the two do not fit side by side.
// 2. Home, the small line under the greeting ("You showed up"): it had a fixed size, so it stayed small when she uses large
//    text. It now grows with her text size; at normal text it is exactly as the owner set it (18 px).
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5709; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, z);
const EVENING = new Date(2026, 11, 3, 20);
const splits = (el) => { let split = 0; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) for (const m of n.data.matchAll(/\S+/g)) { const tops = new Set(); for (let i = m.index; i < m.index + m[0].length; i++) { const q = document.createRange(); q.setStart(n, i); q.setEnd(n, i + 1); const c = q.getClientRects()[0]; if (c) tops.add(Math.round(c.top / 4)); } if (tops.size > 1) split++; } return split; };
for (const [width, zoom, dark] of [[320, 1], [320, 1.3], [320, 1.6], [320, 1.6, true], [375, 1], [375, 1.6], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%${dark ? ' dark' : ''}`;
  // 1. reminders on
  for (const track of ['lockin', 'lift']) {
    const seed = richSeed(NOW); seed.settings.badgesSeen = ['x']; seed.settings.levelSeen = 9; seed.profile.track = track; seed.settings.pushOn = true; seed.settings.pushId = 'test';
    const p = await openApp(b, PORT, seed, { errs, width, scale: 1, dark: !!dark }); await zoomTo(p, zoom); await p.waitForTimeout(300);
    await p.locator('nav.tabbar').getByText(/profile/i).first().click(); await zoomTo(p, zoom); await p.waitForTimeout(300);
    // Playwright's WebKit on Linux has no push support, so the app would hide the row; a real iPhone has it. Stand in for it before the sheet opens.
    await p.evaluate(() => { window.PushManager = window.PushManager || function () {}; window.Notification = window.Notification || function () {}; });
    await p.getByText('Calendar reminders').click(); await p.waitForTimeout(400);
    const m = await p.evaluate(`(() => { const splits = ${splits.toString()}; const blk = document.querySelector('#nudge-block'); if (!blk) return null; const link = [...blk.querySelectorAll('button.link')].find((e) => /Turn off/.test(e.textContent)); if (!link) return { none: true };
      const row = link.parentElement; const span = row.querySelector('span'); const R = row.getBoundingClientRect(), S = span.getBoundingClientRect(), L = link.getBoundingClientRect(); const sheet = blk.closest('.sheet');
      return { rowW: R.width, spanW: S.width, lines: Math.round(S.height / parseFloat(getComputedStyle(span).lineHeight)), under: L.top >= S.bottom - 1, right: R.right - L.right, lw: L.width, lh: L.height, split: splits(span) + splits(link), txt: span.textContent, side: document.documentElement.scrollWidth > innerWidth + 1 || sheet.scrollWidth > sheet.clientWidth + 1 }; })()`);
    ok(m && !m.none, `${tag} ${track}: the reminders-on line and "Turn off" show`);
    if (!m || m.none) { await p.context().close(); continue; }
    ok(m.txt === 'Reminders are on. One a day at most, never on a day you trained.', `${tag} ${track}: the sentence reads the same (${m.txt})`);
    ok(m.under ? m.spanW >= m.rowW - 1 : m.spanW >= m.rowW * 0.55, `${tag} ${track}: the sentence keeps a readable width (${Math.round(m.spanW)} of ${Math.round(m.rowW)}, button ${m.under ? 'under' : 'beside'})`);
    ok(m.lines <= 4, `${tag} ${track}: the sentence takes 4 lines at most (${m.lines})`);
    ok(m.split === 0 && !m.side, `${tag} ${track}: no word broken, nothing scrolls sideways`);
    ok(Math.abs(m.right) <= 1.5 && m.lw >= 47.5 && m.lh >= 47.5, `${tag} ${track}: "Turn off" sits at the right edge and is 48 px or more (${Math.round(m.lw)}x${Math.round(m.lh)}, ${Math.round(m.right)} from the edge)`);
    if (width >= 375 && zoom === 1) ok(!m.under, `${tag} ${track}: at normal text on an ordinary phone the two stay side by side, as before`);
    if (process.env.SHOTS && track === 'lockin') await p.screenshot({ path: `${process.env.SHOTS}/nudge-${tag.replace(/\W+/g, '-')}.png` });
    await p.context().close();
  }
  // 2. the line under the greeting
  for (const track of ['gentle', 'lockin', 'lift', 'prep']) {
    const seed = richSeed(NOW); seed.settings.badgesSeen = ['x']; seed.settings.levelSeen = 9; seed.settings.prepSafetySeen = true; seed.profile.track = track; seed.profile.name = 'Christopher';
    const p = await openApp(b, PORT, seed, { errs, width, scale: 1, dark: !!dark, now: EVENING }); await zoomTo(p, zoom); await p.waitForTimeout(350);
    const g = await p.evaluate(`(() => { const splits = ${splits.toString()}; const t = document.querySelector('.greet-tag'); if (!t) return null; const r = document.createRange(); r.selectNodeContents(t); const br = r.getBoundingClientRect(); const cs = getComputedStyle(t);
      return { fs: parseFloat(cs.fontSize), h1: parseFloat(getComputedStyle(document.querySelector('h1.greet')).fontSize), right: br.right, split: splits(t), lines: Math.round(br.height / parseFloat(cs.lineHeight)), txt: t.textContent, side: document.documentElement.scrollWidth > innerWidth + 1 }; })()`);
    if (track === 'gentle') { ok(g === null, `${tag} gentle: no extra line under the greeting`); await p.context().close(); continue; }
    ok(g && g.txt.length > 3, `${tag} ${track}: the line under the greeting shows (${g && g.txt})`);
    if (g) {
      ok(Math.abs(g.fs - 18 * zoom) < 0.6, `${tag} ${track}: the line grows with her text size (${g.fs} px, wanted ${18 * zoom})`);
      ok(g.fs < g.h1, `${tag} ${track}: it stays smaller than the greeting (${Math.round(g.fs)} of ${Math.round(g.h1)})`);
      ok(g.split === 0 && g.right <= width + 0.5 && !g.side && g.lines <= 2, `${tag} ${track}: no word broken, on the screen, two lines at most (${g.lines})`);
      if (zoom === 1) ok(g.lines === 1, `${tag} ${track}: one line at normal text`);
    }
    if (process.env.SHOTS && track !== 'lift') await p.screenshot({ path: `${process.env.SHOTS}/greettag-${tag.replace(/\W+/g, '-')}-${track}.png`, clip: { x: 0, y: 0, width, height: 320 } });
    await p.context().close();
  }
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `FAILED (${bad})` : 'ALL PASS'); process.exit(bad ? 1 : 0);
