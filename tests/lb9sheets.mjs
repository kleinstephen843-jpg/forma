// LB9 part 3: every sheet, the workout player, Meal ideas, the week planner and the setup quiz on the smallest phone (320 px)
// at the largest text (160%), plus 390 px at 100% as the everyday case. On each: no word or number split in the middle,
// nothing wider than the screen. Rows in QA.md "LB9". SHOTS=dir saves a full-page picture of each.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
import { SHEETS } from './lib/sheets.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5633; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS;
const seed = richSeed(NOW); seed.settings.onboarded = true;

// Runs in the page: words that break across two lines, and text boxes wider than the screen.
const scan = (p) => p.evaluate(() => {
  const roots = [...document.querySelectorAll('.sheet')]; const root = roots.length ? roots[roots.length - 1] : document.body;
  const split = new Set(); const wide = new Set();
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const el = n.parentElement; if (!el || el.closest('svg, [aria-hidden="true"], .sr-only')) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const text = n.textContent; const re = /[A-Za-z0-9’'.,%]{2,}/g; let m;
    while ((m = re.exec(text))) {
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const rects = [...r.getClientRects()].filter((q) => q.width > 0.5); if (!rects.length) continue;
      if (new Set(rects.map((q) => Math.round(q.top))).size > 1) split.add(m[0]);
      if (rects.some((q) => q.right > innerWidth + 1 || q.left < -1)) wide.add(m[0]);
    }
  }
  return { split: [...split], wide: [...wide], side: document.documentElement.scrollWidth > innerWidth + 1 };
});

const tab = async (p, name) => { await p.getByRole('button', { name: new RegExp('^' + name) }).last().tap(); await p.waitForTimeout(400); };
const profileSheet = (label) => [`Profile: ${label}`, async (p) => { await tab(p, 'Profile'); await p.getByText(label, { exact: true }).first().tap(); await p.waitForTimeout(500); }];
const planner = async (p) => { await tab(p, 'Nutrition'); await p.locator('#meal-plan-open').tap(); await p.waitForTimeout(600); };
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
  ['Player', async (p) => { await tab(p, 'Home'); await p.getByRole('button', { name: /Try a 5-minute stretch/ }).tap(); await p.waitForTimeout(700); const g = p.getByText('Got it', { exact: true }); if (await g.count()) await g.first().tap(); await p.waitForTimeout(300); }],
  ['Meal ideas', async (p) => { await tab(p, 'Nutrition'); await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(900); }],
  ['Recipe', async (p) => { await planner(p); await p.getByRole('button', { name: 'Add a meal for Monday' }).tap(); await p.waitForTimeout(400); await p.locator('[data-pick="d10"]').tap(); await p.waitForTimeout(400); await p.locator('[data-planned="d10"] .plan-recipe').tap(); await p.locator('#recipe-view').waitFor({ timeout: 15000 }); await p.waitForTimeout(300); }],
  ['Planner', planner],
  ['Planner: pick a meal', async (p) => { await planner(p); await p.getByRole('button', { name: 'Add a meal for Monday' }).tap(); await p.waitForTimeout(500); }],
  ['Planner: shopping list', async (p) => { await planner(p); await p.getByRole('button', { name: 'Add a meal for Monday' }).tap(); await p.waitForTimeout(400); await p.locator('[data-pick="d10"]').tap(); await p.waitForTimeout(400); await p.locator('#plan-list-open').tap(); await p.waitForTimeout(400); }],
];
const only = process.env.ONLY ? new RegExp(process.env.ONLY, 'i') : null;
// SIZES=375:1.3,430:1:dark looks at other sizes (for pictures); the default pair is what every run checks.
const sizes = process.env.SIZES ? process.env.SIZES.split(',').map((x) => { const [w, z, d] = x.split(':'); return [+w, +z, d === 'dark']; }) : [[320, 1.6], [390, 1]];
const zoomTo = (p, zoom) => (zoom === 1 ? null : p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom));
const look = async (p, name, width, zoom, dark) => {
  const tag = `${name} ${width}px ${Math.round(zoom * 100)}%`; const r = await scan(p);
  ok(!r.split.length, `${tag}: split mid-word: ${r.split.slice(0, 8).join(' | ')}`);
  ok(!r.wide.length, `${tag}: runs off the screen: ${r.wide.slice(0, 8).join(' | ')}`);
  ok(!r.side, `${tag}: no sideways scroll`);
  if (shots) { await p.setViewportSize({ width, height: 2400 }); await p.waitForTimeout(200); await p.screenshot({ path: `${shots}/${name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${width}-${Math.round(zoom * 100)}${dark ? '-dark' : ''}.png` }); await p.setViewportSize({ width, height: 844 }); }
};
for (const [width, zoom, dark] of sizes) {
  for (const [name, open] of SCREENS) {
    if (only && !only.test(name)) continue;
    const p = await openApp(b, PORT, structuredClone(seed), { errs, width, scale: 1, dark });
    await zoomTo(p, zoom);
    try { await open(p); await look(p, name, width, zoom, dark); } catch (e) { ok(false, `${name} ${width}px: could not open (${String(e.message).split('\n')[0]})`); }
    await p.context().close();
  }
  // The setup quiz, every step.
  if (!only || only.test('quiz')) {
    const p = await openApp(b, PORT, { version: 1 }, { errs, width, scale: 1, dark });
    await zoomTo(p, zoom);
    const cont = async () => { await p.getByRole('button', { name: /Continue/ }).tap(); await p.waitForTimeout(350); };
    const skip = async () => { await p.getByRole('button', { name: /Skip this one/ }).tap(); await p.waitForTimeout(350); };
    let i = 0; const here = async () => look(p, 'Quiz step ' + (++i), width, zoom, dark);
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
    } catch (e) { ok(false, `quiz ${width}px step ${i}: could not go on (${String(e.message).split('\n')[0]})`); }
    await p.context().close();
  }
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'lb9sheets OK'); process.exit(bad ? 1 : 0);
