// Plan step 3 (appearance), forty-fourth pass (2026-12-26). The workout player's top line (close, the workout's name, Finish).
// On a small phone with large text a name with a long word ("dumbbells B", "Strength B") pushed the Finish button past the right edge.
// Now the name gets a little smaller when the phone is narrow, so Finish stays on the screen and the usual words stay whole.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5696; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const NAMES = ['Arms and legs with dumbbells B', 'Strength B', 'Full Body A', 'Supercalifragilistic strengthening'];
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [375, 1.6], [390, 1], [430, 1.6]]) for (const name of NAMES) {
  if (name !== NAMES[0] && width > 320) continue;
  const tag = `${width}px ${Math.round(zoom * 100)}% "${name}"`;
  const s = richSeed(NOW); s.settings.badgesSeen = ['x'];
  s.routines = [{ id: 'r1', name, exercises: [{ uid: 'u1', exId: 'concentration-curl', sets: 4, reps: 12, rest: 45 }] }];
  const p = await openApp(b, PORT, s, { errs, width, scale: 1 });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.getByRole('button', { name: 'Workouts' }).first().click(); await p.waitForTimeout(500);
  await p.getByRole('button', { name: /^Start/ }).first().click(); await p.waitForTimeout(800);
  await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => /Skip warm-up/.test(x.textContent))?.click()); await p.waitForTimeout(700);
  await p.getByRole('button', { name: 'Complete set' }).first().waitFor();
  const m = await p.evaluate(() => { const W = document.documentElement.clientWidth, row = document.querySelector('.player > .row'), rr = row.getBoundingClientRect();
    const [x, mid, fin] = [...row.children], t = mid.querySelector('.tiny'), q = (e) => e.getBoundingClientRect(), words = [];
    const tw = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) for (const w of n.textContent.matchAll(/[^\s\u00a0]+/g)) { const r = document.createRange(); r.setStart(n, w.index); r.setEnd(n, w.index + w[0].length);
      words.push({ w: w[0], lines: new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size, in: [...r.getClientRects()].every((c) => c.left >= q(x).right && c.right <= q(fin).left + 0.5) }); }
    const last = t.textContent.slice(-2), lr = document.createRange(), tn = t.firstChild; lr.setStart(tn, tn.length - 1); lr.setEnd(tn, tn.length); const pr = document.createRange(); pr.setStart(tn, tn.length - 3); pr.setEnd(tn, tn.length - 2);
    return { sw: document.documentElement.scrollWidth, W, row: rr.right, x: q(x), fin: q(fin), finLines: (() => { const r = document.createRange(); r.selectNodeContents(fin); return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size; })(),
      words, text: t.textContent, fs: parseFloat(getComputedStyle(t).fontSize), root: parseFloat(getComputedStyle(document.documentElement).fontSize), loneTop: Math.abs(lr.getBoundingClientRect().top - pr.getBoundingClientRect().top), last }; });
  ok(m.sw <= m.W, `${tag}: no sideways scroll (${m.sw} of ${m.W})`);
  ok(m.fin.right <= m.row + 0.5 && m.fin.left >= m.x.right, `${tag}: Finish stays inside the top line (ends at ${Math.round(m.fin.right)}, the line at ${Math.round(m.row)})`);
  ok(m.fin.height >= 44 && m.fin.width >= 48 && m.finLines === 1, `${tag}: Finish is easy to tap and on one line (${Math.round(m.fin.width)} x ${Math.round(m.fin.height)})`);
  ok(m.x.width >= 44 && m.x.height >= 44 && m.x.left >= 0, `${tag}: the close button keeps its size`);
  ok(m.text.replace(/\u00a0/g, ' ') === name, `${tag}: the name reads the same (${m.text})`);
  ok(m.words.every((w) => w.in), `${tag}: the name stays between the two buttons`);
  if (name !== NAMES[3]) ok(m.words.every((w) => w.lines === 1), `${tag}: every word of the name is whole (${m.words.filter((w) => w.lines > 1).map((w) => w.w).join(', ')})`);
  if (/ .$/.test(name)) ok(m.loneTop < 4, `${tag}: the last letter stays beside the word before it`);
  ok(m.fs >= 14, `${tag}: the name is still easy to read (${m.fs.toFixed(1)} px)`);
  if (zoom === 1) ok(Math.abs(m.fs - 0.875 * m.root) < 0.1, `${tag}: at normal text the name has its usual size (${m.fs.toFixed(1)} px)`);
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/bar-${width}-${zoom}-${name.length}.png` });
  if (name === NAMES[0]) { await p.getByRole('button', { name: 'Finish' }).click(); await p.waitForTimeout(400); ok(await p.getByText('End workout?').count() === 1, `${tag}: Finish still asks "End workout?"`); }
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishbar OK'); process.exit(bad ? 1 : 0);
