// LB12 / QA row A6: the screen-reader sweep of the sheets tests/a11y.mjs did not walk. The Progress sheets (log weight, goal,
// all entries, measurements, photo, share my week), every way to add food (search, a serving, meals, recent, manual, barcode,
// edit an entry, save as a meal, the three idea lists) and, for a member, the scan steps (photo, describe + its review, label).
// Same five checks as a11y.mjs, plus focus in and out of each sheet. Run: node tests/a11ymore.mjs   (LIST=1, ONLY=regex)
import { chromium, serve, openApp, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { audit, makeReport } from './lib/a11yaudit.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5642, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const report = makeReport(ok); const only = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = '2099-01-01'; seed.settings.planCardHidden = true;
const member = structuredClone(seed); member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: NOW.getTime() };

const w = (p, ms = 450) => p.waitForTimeout(ms);
const tab = async (p, name) => { await p.getByRole('button', { name: new RegExp('^' + name) }).last().tap(); await w(p, 400); };
const progress = (label, how) => ['Progress: ' + label, async (p) => { await tab(p, 'Progress'); await how(p); await w(p, 500); }];
const addFood = async (p) => { await tab(p, 'Nutrition'); await p.getByRole('button', { name: /Add food to/ }).first().tap(); await w(p, 500); };
const food = (label, how) => ['Food: ' + label, async (p) => { await addFood(p); if (how) await how(p); await w(p, 500); }];
const seg = (name) => async (p) => { await p.locator('.sheet .seg button', { hasText: name }).tap(); };
const idea = (label, sel) => ['Food: ' + label, async (p) => { await tab(p, 'Nutrition'); await p.locator(sel).first().tap(); await w(p, 700); }];

const FREE = [
  progress('Log weight', (p) => p.getByRole('button', { name: '+ Log' }).tap()),
  progress('My goal weight', (p) => p.locator('#goal-btn').tap()),
  progress('Weight entries', (p) => p.getByRole('button', { name: 'See all entries' }).tap()),
  progress('Add measurements', (p) => p.getByRole('button', { name: '+ Add' }).first().tap()),
  progress('Progress photo', (p) => p.getByRole('button', { name: '+ Add' }).last().tap()),
  progress('Share my week', (p) => p.getByRole('button', { name: 'Share my week' }).tap()),
  food('Add food, search'),
  food('search results', async (p) => { await p.getByLabel('Search foods').fill('egg'); }),
  food('a serving', async (p) => { await p.getByLabel('Search foods').fill('egg'); await w(p); await p.locator('.sheet button.list-item').first().tap(); }),
  food('Meals', seg('Meals')), food('Recent', seg('Recent')), food('Manual', seg('Manual')),
  food('Scan a barcode', async (p) => { await p.getByText('Scan a barcode').tap(); await w(p, 1500); }),
  ['Food: edit an entry', async (p) => { await tab(p, 'Nutrition'); await p.locator('button.list-item').first().tap(); await w(p, 500); }],
  ['Food: save as a meal', async (p) => { await tab(p, 'Nutrition'); await p.getByRole('button', { name: /Save as a meal/ }).first().tap(); await w(p, 500); }],
  idea('protein ideas', 'button.card:has-text("protein")'), idea('water-rich foods', '#water-rich-open'), idea('lower-salt swaps', '#lower-salt-open'),
];
const MEMBER = [
  ['Scan: a meal photo', async (p) => { await addFood(p); await p.getByText('Scan a photo of your meal').tap(); await w(p, 700); }],
  ['Scan: describe your meal', async (p) => { await addFood(p); await p.getByText('Describe your meal').tap(); await w(p, 700); }],
  ['Scan: describe, the review step', async (p) => { await addFood(p); await p.getByText('Describe your meal').tap(); await w(p, 700);
    await p.locator('.sheet textarea').last().fill('two eggs and toast'); await p.locator('.sheet .btn', { hasText: 'Add it up' }).tap(); await p.getByText('Here’s what I heard').waitFor({ timeout: 8000 }); await w(p, 400); }],
  ['Scan: read a nutrition label', async (p) => { await addFood(p); await p.getByText('Read a nutrition label').tap(); await w(p, 700); }],
];

async function memberApp() {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    window.__formaDescribeMock = async (text, cands) => { const egg = cands.find((c) => /^Egg, large/.test(c.name));
      return { is_food: true, describesLeftToday: 19, items: [
        { name: 'Eggs', portion: '2 eggs', match: egg ? egg.id : '', servings: 2, calories: 150, protein_g: 12, carbs_g: 1, fat_g: 10, confidence: 'high' },
        { name: 'Toast with butter', portion: '1 slice', match: '', servings: 1, calories: 120, protein_g: 3, carbs_g: 14, fat_g: 5, confidence: 'low' }] }; }; }, { api: API, seed: member });
  await ctx.route(API + '/**', (route) => { const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify({ active: true, status: 'active' }) }); });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/404|camera|getUserMedia|NotFound/i.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); return p;
}

async function walk(list, openIt) {
  for (const [name, open] of list) {
    if (only && !only.test(name)) continue;
    const p = await openIt();
    try {
      await open(p); const n = await p.locator('.sheet').count();
      ok(n > 0, `${name}: a sheet opened`);
      const r = await audit(p); report(name, r);
      if (n) {
        ok(r.focusIn, `${name}: when it opens, the focus moves into the sheet`);
        await p.keyboard.press('Escape'); await w(p, 500);
        if (await p.locator('.sheet').count() < n) {
          const back = await p.evaluate(() => { const a = document.activeElement; const top = [...document.querySelectorAll('.sheet')].pop(); return !!a && a !== document.body && document.contains(a) && (!top || top.contains(a)); });
          ok(back, `${name}: when it closes, the focus goes back to where she was`);
        }
      }
      if (process.env.SHOTS) { await open(p).catch(() => {}); await p.screenshot({ path: `${process.env.SHOTS}/${name.replace(/[^a-z0-9]+/gi, '-')}.png` }); }
    } catch (e) { ok(false, `${name}: could not open (${String(e.message).split('\n')[0]})`); }
    await p.context().close();
  }
}
await walk(FREE, () => openApp(b, PORT, structuredClone(seed), { errs, scale: 1 }));
await walk(MEMBER, memberApp);
const real = errs.filter((e) => !/camera|getUserMedia|NotFound|NotAllowed|ERR_/i.test(e));
ok(real.length === 0, 'zero console errors: ' + real.slice(0, 2).join(' | '));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'a11ymore ok'); process.exit(bad ? 1 : 0);
