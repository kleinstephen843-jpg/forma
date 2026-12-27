// LB10: the app as a screen reader meets it. On every tab, every sheet, the workout player, Meal ideas, a recipe, the planner
// and the setup quiz: every button, link and box has a name that can be read out; headings never skip a level; nothing that is
// tapped is a plain box a screen reader cannot reach; a sheet takes the focus when it opens and hands it back when it closes.
// Rows in QA.md "LB10". Run: node tests/a11y.mjs   (LIST=1 prints every finding instead of stopping at the first few)
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
import { SHEETS } from './lib/sheets.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5194; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(NOW); seed.settings.onboarded = true;

import { audit, makeReport } from './lib/a11yaudit.mjs';
const report = makeReport(ok);
const tab = async (p, name) => { await p.getByRole('button', { name: new RegExp('^' + name) }).last().tap(); await p.waitForTimeout(400); };
const profileSheet = (label) => [`Profile: ${label}`, async (p) => { await tab(p, 'Profile'); await p.getByText(label, { exact: true }).first().tap(); await p.waitForTimeout(500); }];
const planner = async (p) => { await tab(p, 'Nutrition'); await p.locator('#meal-plan-open').tap(); await p.waitForTimeout(600); };
const only = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;

// The five tabs.
if (!only || only.test('tabs')) {
  const p = await openApp(b, PORT, structuredClone(seed), { errs, scale: 1 });
  for (const t of ['Home', 'Nutrition', 'Workouts', 'Progress', 'Profile']) { await tab(p, t); report('Tab ' + t, await audit(p)); }
  // Nothing by colour alone: a planned day is a ring and a done day a filled dot, and each day says which it is when read out.
  await tab(p, 'Home');
  const days = await p.evaluate(() => [...document.querySelectorAll('.week-strip .day-pill')].map((e) => { const d = e.querySelector('.dot'); const cs = getComputedStyle(d); return { label: e.getAttribute('aria-label') || '', cls: d.className, filled: cs.backgroundColor !== 'rgba(0, 0, 0, 0)', ring: cs.boxShadow !== 'none' }; }));
  ok(days.length === 7 && days.every((d) => /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\w* \d+/.test(d.label)), 'This week: each day reads out its name and date: ' + days.map((d) => d.label).join(' | '));
  ok(days.some((d) => /done/.test(d.cls)) && days.some((d) => /plan/.test(d.cls)), 'This week: the seed has a done day and a planned day');
  for (const d of days) {
    if (/done/.test(d.cls)) ok(d.filled && /workout done/.test(d.label), `done day is a filled dot and says so (${d.label})`);
    else if (/plan/.test(d.cls)) ok(!d.filled && d.ring && /workout planned/.test(d.label), `planned day is a ring and says so (${d.label})`);
  }
  await tab(p, 'Workouts'); await p.getByText('Plan', { exact: true }).first().tap(); await p.waitForTimeout(500);
  const cal = await p.evaluate(() => [...document.querySelectorAll('.month-grid .c')].map((e) => [e.querySelector('.dot').className, e.getAttribute('aria-label') || '']));
  ok(cal.filter(([c]) => /done/.test(c)).every(([, l]) => /workout done/.test(l)) && cal.filter(([c]) => /plan/.test(c)).every(([, l]) => /workout planned/.test(l)) && cal.some(([c]) => /plan/.test(c)), 'Calendar: planned and done days say so when read out');
  await p.context().close();
}

// Every sheet: what is in it, and where the focus goes when it opens and closes.
const SCREENS = [
  ...SHEETS.filter(([n]) => n !== 'Workout summary sheet'),
  ['Workout summary', async (p) => {
    await tab(p, 'Home'); await p.getByRole('button', { name: /Try a 5-minute stretch/ }).tap(); await p.waitForTimeout(700);
    const g = p.getByText('Got it', { exact: true }); if (await g.count()) await g.first().tap();
    await p.getByRole('button', { name: 'Complete set' }).first().tap(); await p.waitForTimeout(400);
    const sk = p.getByRole('button', { name: 'Skip rest' }); if (await sk.count()) { await sk.first().tap(); await p.waitForTimeout(400); }
    await p.getByRole('button', { name: 'Finish' }).tap(); await p.waitForTimeout(700);
    const save = p.getByRole('button', { name: 'Save & finish' }); if (await save.count()) { await save.first().tap(); await p.waitForTimeout(900); }
  }],
  profileSheet('Edit'), profileSheet('Adjust'), profileSheet('Units'), profileSheet('Back up & restore'),
  profileSheet('Tell us what to improve'), profileSheet('About Kindstart'), profileSheet('Privacy'), profileSheet('Erase all data'),
  ['Meal ideas', async (p) => { await tab(p, 'Nutrition'); await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(900); }],
  ['Recipe', async (p) => { await planner(p); await p.getByRole('button', { name: 'Add a meal for Monday' }).tap(); await p.waitForTimeout(400); await p.locator('[data-pick="d10"]').tap(); await p.waitForTimeout(400); await p.locator('[data-planned="d10"] .plan-recipe').tap(); await p.locator('#recipe-view').waitFor({ timeout: 15000 }); await p.waitForTimeout(300); }],
  ['Planner', planner],
  // QA A6 (Lane A): the Premium page and the account sheet.
  ['Premium page', async (p) => { await tab(p, 'Nutrition'); await p.getByRole('button', { name: 'Scan a meal photo' }).tap(); await p.waitForTimeout(700); }],
  ['Profile: Premium and account', async (p) => { await tab(p, 'Profile'); await p.evaluate(() => document.querySelectorAll('.card h2').forEach((h) => /Premium|Account/.test(h.textContent) && h.scrollIntoView())); await p.waitForTimeout(300); }],
  ['Planner: pick a meal', async (p) => { await planner(p); await p.getByRole('button', { name: 'Add a meal for Monday' }).tap(); await p.waitForTimeout(500); }],
];
for (const [name, open] of SCREENS) {
  if (only && !only.test(name)) continue;
  const p = await openApp(b, PORT, structuredClone(seed), { errs, scale: 1 });
  try {
    await open(p); const r = await audit(p); report(name, r);
    const n = await p.locator('.sheet').count();
    if (n) {
      ok(r.focusIn, `${name}: when it opens, the focus moves into the sheet`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(500);
      if (await p.locator('.sheet').count() < n) {
        const back = await p.evaluate(() => { const a = document.activeElement; const top = [...document.querySelectorAll('.sheet')].pop(); return !!a && a !== document.body && document.contains(a) && (!top || top.contains(a)); });
        ok(back, `${name}: when it closes, the focus goes back to where she was`);
      }
    }
  } catch (e) { ok(false, `${name}: could not open (${String(e.message).split('\n')[0]})`); }
  await p.context().close();
}

// The setup quiz, every step.
if (!only || only.test('quiz')) {
  const p = await openApp(b, PORT, { version: 1 }, { errs, scale: 1 });
  const cont = async () => { await p.getByRole('button', { name: /Continue/ }).tap(); await p.waitForTimeout(350); };
  const skip = async () => { await p.getByRole('button', { name: /Skip this one/ }).tap(); await p.waitForTimeout(350); };
  let i = 0; const here = async () => report('Quiz step ' + (++i), await audit(p));
  try {
    await here(); await p.getByRole('button', { name: /Get started/ }).tap(); await p.waitForTimeout(350);
    await here(); await p.getByPlaceholder('Your first name').fill('Test'); await cont();
    await here(); await p.getByLabel('Age').fill('52'); await cont();
    await here(); await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('5'); await p.getByLabel('Weight').fill('150'); await cont();
    await here(); await p.getByRole('button', { name: /Feel healthier/ }).tap(); await p.getByRole('button', { name: /Lose weight/ }).tap(); await p.waitForTimeout(200); await here(); await cont(); // goals: nothing is picked at the start since 2026-12-27; two picked shows the "Main goal" line
    await here(); await p.getByRole('button', { name: /Joints and balance/ }).tap(); await cont();
    await here(); await skip();
    await here(); await p.getByRole('button', { name: /Knees/ }).tap(); await cont();
    await here(); await skip();
    await here(); await skip();
    await here(); await cont();
    await here(); await cont();
    await here(); await cont();
    await p.getByText(/Your plan is ready/).waitFor({ timeout: 15000 }); await p.waitForTimeout(600); await here();
  } catch (e) { ok(false, `quiz step ${i}: could not go on (${String(e.message).split('\n')[0]})`); }
  await p.context().close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'a11y ok'); process.exit(bad ? 1 : 0);
