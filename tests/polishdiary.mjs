// Plan step 3 (appearance), twenty-first pass (2026-12-18).
// (1) Food diary, calories card: when "Remaining" and its number do not fit on one line, the number sits right under
//     the word, at the right edge, in line with the Target and Eaten numbers (it used to drop to the left, far below).
// (2) "What can I make?": the green note after a fridge photo keeps a 12 px gap under the two photo buttons.
import { chromium, serve, openApp, richSeed, NOW, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5674; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const zoomTo = (p, z) => p.evaluate((zz) => { document.documentElement.style.fontSize = (17 * zz) + 'px'; }, z);
const rows = (p) => p.evaluate(() => [...document.querySelectorAll('.cal-side .row.between')].map((r) => { const s = r.querySelector('span').getBoundingClientRect(), n = r.querySelector('b').getBoundingClientRect(), bb = r.getBoundingClientRect(), card = r.closest('.card').getBoundingClientRect();
  return { t: r.textContent, same: Math.abs((s.top + s.bottom) / 2 - (n.top + n.bottom) / 2) < 8, gap: Math.round(n.top - s.bottom), nr: Math.round(n.right), rr: Math.round(bb.right), nl: Math.round(n.left), sr: Math.round(s.right), in: n.right <= card.right - 12 && s.left >= card.left + 12 && n.left >= card.left + 12 }; }));
const rich = richSeed(NOW); rich.settings.badgesSeen = ['x'];
const member = structuredClone(rich); member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };
let wrapped = 0;
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1], [375, 1.3], [390, 1], [390, 1.3], [390, 1.45], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  // (1) three made-up days: as seeded, a big day, over the target
  for (const [nm, kcal] of [['as seeded', 160], ['a big day', 1000], ['over', 2400]]) {
    const seed = structuredClone(rich); seed.diary[ds(0)].breakfast[0].calories = kcal;
    const p = await openApp(b, PORT, seed, { errs, width, scale: 1 }); await zoomTo(p, zoom);
    await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.locator('.cal-side').waitFor(); await p.waitForTimeout(300);
    const g = await rows(p);
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/diary-${width}-${zoom}-${nm.replace(/\W/g, '')}.png` });
    ok(g.length === 3, `${tag} ${nm}: the calories card has Target, Eaten and Remaining (${g.length})`);
    for (const x of g) {
      ok(x.in, `${tag} ${nm}: "${x.t}" is inside its card`);
      ok(Math.abs(x.nr - x.rr) <= 1, `${tag} ${nm}: the number of "${x.t}" sits at the right edge, in line with the others (${x.nr} vs ${x.rr})`);
      if (x.same) ok(x.nl >= x.sr + 6, `${tag} ${nm}: "${x.t}" has a gap between word and number`);
      else { wrapped++; ok(x.gap >= -2 && x.gap <= 6, `${tag} ${nm}: when the number of "${x.t}" drops under its word it stays close to it (${x.gap} px)`); }
    }
    ok(new Set(g.map((x) => x.nr)).size === 1, `${tag} ${nm}: the three numbers line up on the right (${g.map((x) => x.nr).join(', ')})`);
    if (zoom === 1 && width >= 375) ok(g.every((x) => x.same), `${tag} ${nm}: at normal text on an iPhone each number stays beside its word, as before`);
    await p.context().close();
  }
  // (2) the note under the photo buttons
  const p = await openApp(b, PORT, structuredClone(member), { errs, width, scale: 1 });
  await p.context().route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":true,"status":"active"}' }));
  await p.evaluate(() => { window.__formaFridgePhotoMock = async () => ({ is_food: true, found: ['eggs', 'milk'] }); });
  await zoomTo(p, zoom);
  await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Meal ideas/ }).first().tap(); await p.locator('#fridge-open').waitFor(); await p.locator('#fridge-open').tap(); await p.locator('#fridge-cam').waitFor(); await p.waitForTimeout(300);
  const png = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 40; c.getContext('2d').fillRect(0, 0, 40, 40); return c.toDataURL('image/png').split(',')[1]; });
  await p.locator('input[type=file]').nth(1).setInputFiles({ name: 'f.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await p.locator('.scanbtns + .notice').waitFor({ timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
  const n = await p.evaluate(() => { const g = document.querySelector('.scanbtns'), x = g?.nextElementSibling; if (!x || !x.classList.contains('notice')) return null; const c = x.nextElementSibling; return { t: x.textContent.slice(0, 30), above: Math.round(x.getBoundingClientRect().top - g.getBoundingClientRect().bottom), below: c ? Math.round(c.getBoundingClientRect().top - x.getBoundingClientRect().bottom) : null }; });
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/note-${width}-${zoom}.png` });
  ok(n && /I ticked 2 things/.test(n.t), `${tag}: after a fridge photo the green note shows under the photo buttons (${n && n.t})`);
  if (n) ok(n.above >= 11 && n.above <= 14 && n.below >= 11, `${tag}: the note has a 12 px gap above and below (${n.above}, ${n.below})`);
  await p.context().close();
}
ok(wrapped > 0, 'at some size the Remaining number drops under its word, so that case was checked');
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishdiary OK'); process.exit(bad ? 1 : 0);
