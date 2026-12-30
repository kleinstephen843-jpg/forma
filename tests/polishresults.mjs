// Plan step 3 (appearance), pass 57 (2026-12-30). The newest "proof it's working" screens on small phones and at large text.
// (1) Home, "How capable do you feel this week?": the five faces stay inside the card (five in a row when they fit, else three and two); Home has no sideways scroll.
// (2) Home, "4 weeks ago vs now": "Got it" is 48 px tall. (3) Progress, "Your results": no word or number is split ("1/4", "Lev/el"); the recap row's "Open" is 48 px tall.
import { chromium, serve, openApp, richSeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5705; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const WHOLE = `(el) => { const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const split = [];
  for (let n = tw.nextNode(); n; n = tw.nextNode()) for (const m of n.textContent.matchAll(/\\S+/g)) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
    const tops = new Set([...r.getClientRects()].filter((q) => q.width > 0.5).map((q) => Math.round(q.top / 4))); if (tops.size > 1) split.push(m[0]); } return split; }`;
const zoomTo = (p, z) => (z === 1 ? null : p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, z));
const sess = (date, w) => ({ id: 'h' + date, name: 'Upper', date, startedAt: Date.parse(date + 'T12:00:00'), endedAt: Date.parse(date + 'T12:30:00'), durationSec: 1800, totalSets: 3, volume: 900, prs: [], exercises: [{ exId: 'bench-press', name: 'Bench Press', sets: [{ weight: w, reps: 5, done: true }] }] });
for (const [width, zoom, dark] of [[320, 1], [320, 1.3], [320, 1.6], [320, 1.6, true], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%${dark ? ' dark' : ''}`; const o = { errs, width, scale: 1, dark: !!dark };
  // (1) (2) Home, a Gentle person with a check-in due and four weeks of data
  let s = richSeed(); s.profile.track = 'gentle'; s.profile.units = 'metric'; s.settings.recapSeen = '2026-11'; s.settings.badgesSeen = ['x'];
  s.history = ['2026-11-30', '2026-12-03', '2026-12-21', '2026-12-23', '2026-12-26', '2026-12-28'].map((d, i) => sess(d, i < 2 ? 60 : 65)); s.capable = { weeks: { '2026-11-30': 2, '2026-12-21': 4 } };
  let p = await openApp(b, PORT, s, { ...o, now: '2026-12-30T10:00:00' }); await zoomTo(p, zoom); await p.locator('#capable-1').waitFor(); await p.locator('#thennow-card').waitFor(); await p.waitForTimeout(300);
  const h = await p.evaluate((WHOLE) => { const W = document.documentElement.clientWidth; const f = [1, 2, 3, 4, 5].map((v) => document.querySelector('#capable-' + v)); const card = f[0].closest('.card').getBoundingClientRect();
    const r = f.map((e) => e.getBoundingClientRect()); const mid = (q) => Math.round((q.top + q.bottom) / 2 / 24); const rows = [...new Set(r.map(mid))].map((t) => r.filter((q) => mid(q) === t).length); const g = document.querySelector('#thennow-dismiss').getBoundingClientRect();
    return { in: r.every((q) => q.left >= card.left - 0.5 && q.right <= card.right + 0.5), tall: Math.min(...r.map((q) => q.height)), wide: Math.min(...r.map((q) => q.width)), rows, split: f.flatMap((e) => eval(WHOLE)(e)), fit: f.every((e) => e.scrollWidth <= e.clientWidth + 1), side: document.documentElement.scrollWidth <= W + 1, got: g.height }; }, WHOLE);
  ok(h.in && h.fit && !h.split.length, `${tag}: the five faces stay inside the card with whole words (${JSON.stringify(h.split)}, in ${h.in}, fit ${h.fit})`);
  ok(h.rows.join('+') === '5' || h.rows.join('+') === '3+2', `${tag}: faces sit five in a row, or three and two (${h.rows.join('+')})`);
  ok(h.tall >= 48 && h.wide >= 48, `${tag}: each face is 48 px or more to tap (${Math.round(h.wide)}x${Math.round(h.tall)})`);
  ok(h.side, `${tag}: Home has no sideways scroll`); ok(h.got >= 48, `${tag}: "Got it" is 48 px tall (${h.got})`);
  if (width === 390 && zoom === 1) ok(h.rows.join('+') === '5', `${tag}: five faces in one row on an ordinary phone`);
  if (process.env.SHOTS) { await p.locator('#capable-1').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.SHOTS}/home-${width}-${zoom}${dark ? 'd' : ''}.png` }); }
  await p.context().close();
  // (3) Progress, Gentle (Workouts done, recap row) and Lock In (Level)
  for (const track of ['gentle', 'lockin']) { s = richSeed(); s.profile.track = track; s.settings.badgesSeen = ['x']; s.settings.recapSeen = '2026-11';
    p = await openApp(b, PORT, s, { ...o, now: '2026-12-02T10:00:00', path: '/#progress' }); await zoomTo(p, zoom); await p.locator('#your-results').waitFor(); await p.waitForTimeout(300);
    const r = await p.evaluate((WHOLE) => { const W = document.documentElement.clientWidth; const el = document.querySelector('#your-results'); const open = document.querySelector('#recap-reopen');
      return { n: el.querySelectorAll('[data-result]').length, split: eval(WHOLE)(el), row: open ? eval(WHOLE)(open.closest('.card')) : [], open: open ? open.getBoundingClientRect().height : null, side: document.documentElement.scrollWidth <= W + 1 }; }, WHOLE);
    ok(r.n >= 1 && !r.split.length, `${tag} ${track}: Your results splits no word or number (${JSON.stringify(r.split)})`);
    ok(r.open === null || (r.open >= 48 && !r.row.length), `${tag} ${track}: the recap row keeps whole words and "Open" is 48 px tall (${r.open}, ${JSON.stringify(r.row)})`);
    if (track === 'gentle') ok(r.open !== null, `${tag}: the recap row shows on Progress`);
    ok(r.side, `${tag} ${track}: Progress has no sideways scroll`);
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/progress-${track}-${width}-${zoom}${dark ? 'd' : ''}.png` });
    await p.context().close(); }
}
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); srv.kill?.(); console.log(bad ? `${bad} FAILED` : 'polishresults: ALL PASS'); process.exit(bad ? 1 : 0);
