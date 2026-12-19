// Plan step 3 (appearance), twenty-second pass (2026-12-19).
// Edit profile: the three groups of round buttons (Equipment, Preferred workout days, Eating style) keep the same
// 14 px gap under them as every other box on the sheet, so the next heading no longer sits right against the buttons.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5675; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const rich = richSeed(NOW); rich.settings.badgesSeen = ['x'];
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const p = await openApp(b, PORT, structuredClone(rich), { errs, width, scale: 1 });
  await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /^Edit$/ }).first().click(); await p.locator('#edit-weight').waitFor(); await p.waitForTimeout(400);
  const g = await p.evaluate(() => { const s = [...document.querySelectorAll('.sheet')].pop(); const sr = s.getBoundingClientRect();
    const groups = [...s.querySelectorAll('div.field')].map((f) => { const chips = [...f.querySelectorAll('.chip')].map((c) => c.getBoundingClientRect()); const nx = f.nextElementSibling;
      return { t: f.querySelector('span').textContent, n: chips.length, gap: nx ? Math.round(nx.getBoundingClientRect().top - Math.max(...chips.map((c) => c.bottom))) : -1, nx: nx ? nx.tagName : '',
        head: Math.round(chips[0].top - f.querySelector('span').getBoundingClientRect().bottom), in: chips.every((c) => c.left >= sr.left + 15 && c.right <= sr.right - 15), tall: Math.min(...chips.map((c) => c.height)) }; });
    const boxes = [...s.querySelectorAll(':scope > label.field')].map((f) => { const nx = f.nextElementSibling; return { t: f.querySelector('span').textContent, gap: Math.round(nx.getBoundingClientRect().top - f.querySelector('.input, .grid2').getBoundingClientRect().bottom) }; });
    return { groups, boxes, wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
  if (process.env.SHOTS) { await p.setViewportSize({ width, height: 2600 }); await p.waitForTimeout(200); await p.screenshot({ path: `${process.env.SHOTS}/editprofile-${width}-${zoom}.png` }); }
  ok(g.groups.length === 3 && g.groups.map((x) => x.t).join('|') === 'Equipment|Preferred workout days|Eating style', `${tag}: Edit profile has its three groups of round buttons (${g.groups.map((x) => x.t).join('|')})`);
  for (const x of g.groups) {
    ok(x.gap >= 14 && x.gap <= 30, `${tag}: "${x.t}" keeps a gap under its buttons before what comes next (${x.gap} px, next ${x.nx})`);
    ok(x.head >= 4 && x.head <= 14, `${tag}: "${x.t}" sits just above its own buttons (${x.head} px)`);
    ok(x.in, `${tag}: every "${x.t}" button is inside the sheet`);
    ok(x.tall >= 40, `${tag}: "${x.t}" buttons keep their height (${x.tall})`);
  }
  ok(g.boxes.length >= 4 && g.boxes.every((x) => x.gap >= 13 && x.gap <= 16), `${tag}: the boxes above keep their 14 px gap, as before (${g.boxes.map((x) => x.t + ' ' + x.gap).join(', ')})`);
  for (const x of g.groups) ok(Math.abs(x.gap - g.boxes[0].gap) <= 1 || x.nx === 'BUTTON' || x.nx === 'P', `${tag}: the gap under "${x.t}" matches the gap under the boxes (${x.gap} vs ${g.boxes[0].gap})`);
  ok(!g.wide, `${tag}: no sideways scroll`);
  // a round button still works and the sheet still saves
  await p.getByRole('button', { name: 'Dumbbells', exact: true }).click(); await p.getByRole('button', { name: 'Save changes' }).click(); await p.waitForTimeout(400);
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).profile.equipment || [])).includes('dumbbells'), `${tag}: tapping Dumbbells and Save changes still saves it`);
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.();
console.log(bad ? `polishprofile: ${bad} FAILED` : 'polishprofile: all passed'); process.exit(bad ? 1 : 0);
