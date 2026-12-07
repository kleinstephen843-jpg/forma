// Nick's phone QA notes (2026-12-07): N1 "Edit" on Profile never wraps; N2 Edit profile has "Update my weight" (opens the Progress weight entry,
// saved shape unchanged); N3 meal idea search finds foods and recipe ingredients ("eggs" finds "egg", "garlic" is only in the recipe text) and says so kindly when nothing matches.
import { chromium, serve, openApp, emptySeed, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5533); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS; // set SHOTS=/some/dir to save screenshots for a human look
const oneLine = (l) => l.evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size === 1; });
for (const [dark, zoom, tag] of [[false, 1, 'light'], [true, 1, 'dark'], [false, 1.6, '160']]) {
  const seed = emptySeed(); seed.profile.goal = 'muscle'; // the longest goal label: it used to push "Edit" onto two lines
  const p = await openApp(b, 5533, seed, { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  const shot = async (n) => { if (shots) await p.screenshot({ path: `${shots}/${n}-${tag}.png` }); };
  // N1
  await p.getByRole('button', { name: /^Profile/ }).last().tap(); await p.waitForTimeout(500);
  const edit = p.getByRole('button', { name: 'Edit', exact: true });
  ok(await oneLine(edit), tag + ': "Edit" stays on one line');
  await shot('1-profile');
  // N2
  await edit.tap(); await p.waitForTimeout(400);
  const upd = p.locator('#edit-weight');
  ok(await upd.innerText() === 'Update my weight' && await oneLine(upd), tag + ': Edit profile has "Update my weight" on one line');
  ok((await upd.boundingBox()).height >= 48, tag + ': the button is big enough to tap');
  await upd.scrollIntoViewIfNeeded(); await shot('2-edit-profile');
  await upd.tap(); await p.waitForTimeout(900);
  ok(await p.getByRole('heading', { name: 'Log weight' }).count() === 1, tag + ': it opens the weight entry');
  await shot('2-log-weight');
  await p.getByRole('spinbutton', { name: 'Weight' }).fill('150'); await p.getByRole('button', { name: 'Save', exact: true }).tap(); await p.waitForTimeout(400);
  const d = await data(p); const w = d.weights[d.weights.length - 1];
  ok(d.weights.length === 1 && Object.keys(w).sort().join() === 'date,kg' && Math.abs(w.kg - 68.039) < 0.01, tag + ': weight saved the usual way: ' + JSON.stringify(w));
  ok(d.profile.goal === 'muscle' && d.profile.name === 'Mom', tag + ': the profile is as it was');
  // N3
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(800);
  const cards = () => p.locator('[data-idea]').evaluateAll((els) => els.map((e) => e.dataset.idea));
  const find = async (q) => { await p.locator('#idea-search').fill(q); await p.waitForTimeout(250); return cards(); };
  const egg = await find('egg'), eggs = await find('eggs');
  ok(eggs.length >= 15 && eggs.includes('b2') && eggs.every((x) => egg.includes(x)), tag + ': "eggs" finds the egg meals: ' + eggs.length);
  await shot('3-search-eggs');
  ok((await find('chicken')).length >= 10, tag + ': "chicken" finds meals');
  ok((await find('avocados')).length >= 5, tag + ': "avocados" finds avocado meals');
  ok((await find('garlic')).length >= 3, tag + ': "garlic" (only in the recipe) finds meals');
  ok((await find('zzzz')).length === 0 && /No meal ideas match that yet\. Try one food, like chicken or eggs\./.test(await p.locator('#idea-empty').innerText()), tag + ': a kind message when nothing matches');
  await shot('3-search-none');
  await p.locator('#idea-empty button').tap(); await p.waitForTimeout(200);
  ok((await cards()).length > 5 && await p.locator('#idea-search').inputValue() === '', tag + ': its button shows the ideas again');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tag + ': no sideways scroll');
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'nickqa OK'); process.exit(bad ? 1 : 0);
