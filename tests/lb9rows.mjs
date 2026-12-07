// LB9 last small rows (QA L21, L28, L29, L30, W35, W44, W45), on the smallest phone at the largest text and at 390 px.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : 'FAIL ') + m); if (!c) bad++; };
const PORT = 5634; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.onboarded = true;
const tab = async (p, name) => { await p.getByRole('button', { name: new RegExp('^' + name) }).last().tap(); await p.waitForTimeout(400); };
const oneLine = (p, sel, text) => p.evaluate(([sel, text]) => { const el = [...document.querySelectorAll(sel)].find((e) => e.textContent.trim() === text); if (!el) return null; const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size; }, [sel, text]);
for (const [width, zoom] of [[320, 1.6], [390, 1]]) {
  const tag = `${width}px ${zoom * 100}%`;
  const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1 });
  await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  // L29: Profile, Daily targets.
  await tab(p, 'Profile');
  ok(await oneLine(p, '.card .row.between > .small', 'Calories') === 1, `${tag}: "Calories" on Profile stays on one line`);
  // L30: Edit profile, Age and Sex.
  await p.getByText('Edit', { exact: true }).first().tap(); await p.waitForTimeout(500);
  const sex = await p.evaluate(() => { const s = [...document.querySelectorAll('.sheet select')].find((x) => [...x.options].some((o) => o.value === 'female')); const c = document.createElement('canvas').getContext('2d'); const cs = getComputedStyle(s); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; return { room: s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), need: c.measureText('Female').width }; });
  ok(sex.room >= sex.need, `${tag}: the Sex box has room for "Female" (${Math.round(sex.room)} of ${Math.round(sex.need)} px)`);
  await p.goto(p.url()); await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom); await p.waitForTimeout(500);
  // L21: a meal card on Nutrition.
  await tab(p, 'Nutrition');
  const meal = await p.evaluate(() => { const u = document.querySelector('.card .u-nw'); const r = [...u.children].map((c) => Math.round(c.getBoundingClientRect().bottom)); const names = [...document.querySelectorAll('.card .list-item .clamp2')]; return { same: Math.abs(r[0] - r[1]) < 12, text: u.innerText, names: names.length, cut: names.filter((n) => getComputedStyle(n).whiteSpace === 'nowrap').length, wide: document.documentElement.scrollWidth > innerWidth + 1 }; });
  ok(meal.same, `${tag}: a meal's calories and "kcal" sit on one line (${meal.text.replace(/\s+/g, ' ')})`);
  ok(meal.names > 0 && meal.cut === 0 && !meal.wide, `${tag}: a logged food's name may wrap to a second line (${meal.names} names)`);
  // L28: Meal ideas search hint fits its box.
  await p.getByText('Meal ideas').first().tap(); await p.locator('#idea-search').waitFor({ timeout: 15000 });
  const hint = await p.evaluate(() => { const s = document.querySelector('#idea-search'); const c = document.createElement('canvas').getContext('2d'); const cs = getComputedStyle(s); c.font = `${cs.fontWeight} ${getComputedStyle(s, '::placeholder').fontSize} ${cs.fontFamily}`; return { text: s.placeholder, room: s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), need: c.measureText(s.placeholder).width }; });
  ok(hint.text === 'Search meals' && hint.room >= hint.need, `${tag}: the Meal ideas search hint fits (${hint.text}, ${Math.round(hint.need)} of ${Math.round(hint.room)} px)`);
  await p.goto(p.url()); await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom); await p.waitForTimeout(500);
  // W45 and W44: the Plan calendar and its repeat button.
  await tab(p, 'Workouts'); await p.getByText('Plan', { exact: true }).first().tap(); await p.locator('.month-grid').waitFor({ timeout: 15000 });
  for (let i = 0; i < 4; i++) {
    const g = await p.evaluate(() => { const c = [...document.querySelectorAll('.month-grid .c')]; return { n: c.length, lastOut: c.slice(-7).every((x) => x.classList.contains('out')), month: document.querySelector('.month-grid').previousElementSibling.innerText.trim() }; });
    ok(g.n % 7 === 0 && g.n >= 28 && g.n <= 42 && !g.lastOut, `${tag}: ${g.month} has no last row made only of next month's days (${g.n} days shown)`);
    await p.getByRole('button', { name: 'Next month' }).tap(); await p.waitForTimeout(200);
  }
  const rep = p.locator('#repeat-week-plan');
  if (await rep.count()) { const t = await rep.innerText(); ok(!/\(1 workout\)/.test(t) && /\((\d+ workouts|.+, \w+day)\)/.test(t), `${tag}: the repeat button says which workout and day, or how many: ${t}`); }
  await p.context().close();
}
// W35: the kind of meal beside a recipe's picture reads as a label.
{
  const p = await openApp(b, PORT, structuredClone(seed), { errs, scale: 1 });
  await tab(p, 'Nutrition'); await p.locator('#meal-plan-open').tap(); await p.waitForTimeout(600);
  await p.getByRole('button', { name: 'Add a meal for Monday' }).tap(); await p.waitForTimeout(400); await p.locator('[data-pick="d10"]').tap(); await p.waitForTimeout(400);
  await p.locator('[data-planned="d10"] .plan-recipe').tap(); await p.locator('#recipe-view').waitFor({ timeout: 15000 });
  ok(await p.locator('#recipe-art .tag').count() === 1, 'the kind of meal beside a recipe picture is a label, not a loose word');
  await p.context().close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill();
console.log(bad ? `${bad} FAILED` : 'lb9rows ok'); process.exit(bad ? 1 : 0);
