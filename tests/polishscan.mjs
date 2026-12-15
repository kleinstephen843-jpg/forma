// Plan step 3 (appearance), tenth pass (2026-12-15): small phones and big text, the sheets that need a made-up food or scan.
// (29) Edit My food: the protein, carbs and fat boxes show their whole number (they were hidden on a 320 px phone).
// (30) Scan a meal result: the six portion buttons sit in one row or three and three, never five and one.
// (31) Scan a meal result: "Estimated total" and its number each stay in one piece, inside the card.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
const PORT = 5663, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const real = globalThis.fetch;
globalThis.fetch = async (u, o = {}) => { if (String(u).includes('api.anthropic.com')) return new Response(JSON.stringify({ stop_reason: 'end_turn', model: 'm', content: [{ type: 'text', text: JSON.stringify({ is_food: true, meal_title: 'Chicken dinner', items: [{ name: 'Grilled chicken breast with herbs', portion: '1 medium piece', grams: 150, calories: 1248, protein_g: 46, carbs_g: 0, fat_g: 5, confidence: 'high' }, { name: 'Brown rice', portion: '1 cup', grams: 195, calories: 216, protein_g: 5, carbs_g: 45, fat_g: 2, confidence: 'low' }], notes: '' }) }] }), { status: 200 }); return real(u, o); };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJUJEUgg==', 'base64');
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true; delete seed.settings.premium;
seed.myFoods = [{ id: 'm1', name: 'Homemade turkey chili', serving: '1 bowl (350 g)', calories: 1420, protein: 132, carbs: 138, fat: 112, createdAt: 1 }];
const h = makeWorker({ APP_URL: ORIGIN + '/', ANTHROPIC_API_KEY: 'k', FREE_SCANS_ENABLED: 'true' });
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1.3], [390, 1], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const ctx = await b.newContext({ viewport: { width, height: 760 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); } }, { api: API, seed });
  await ctx.route(API + '/**', async (route) => { const req = route.request(); const path = new URL(req.url()).pathname; const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN }); route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) }); });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/status of (402|404|429)/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  const open = async () => { await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
    await p.click('.tabbar >> text=Nutrition'); await p.waitForTimeout(400); };
  const shot = async (n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}-${width}-${zoom}.png` }); };
  // (29) Edit My food
  await open();
  await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(500);
  await p.locator('[aria-label="Edit Homemade turkey chili"]').click(); await p.waitForTimeout(400);
  const mf = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); return [...sh.querySelectorAll('.grid3 .input-unit')].map((u) => { const i = u.querySelector('input'); const e = u.querySelector('em').getBoundingClientRect(); const r = i.getBoundingClientRect(); const cs = getComputedStyle(i);
    const c = document.createElement('canvas').getContext('2d'); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const need = c.measureText(i.value).width; const room = e.left - r.left - parseFloat(cs.paddingLeft);
    return { v: i.value, need: Math.round(need), room: Math.round(room), fit: i.scrollWidth <= i.clientWidth + 1 && need <= room, h: r.height, in: r.left >= 0 && r.right <= innerWidth && e.right <= r.right }; }); });
  ok(mf.length === 3 && mf.map((x) => x.v).join(' ') === '132 138 112', `${tag}: Edit My food has its protein, carbs and fat boxes`);
  ok(mf.every((x) => x.fit), `${tag}: Edit My food: each box shows its whole number, clear of the "g" (needs ${mf.map((x) => x.need).join(',')} px, has ${mf.map((x) => x.room).join(',')})`);
  ok(mf.every((x) => x.h >= 48 && x.in), `${tag}: Edit My food: each box is 48 px tall or more and on the screen`);
  await shot('myfood');
  // (30) and (31) Scan a meal result
  await open();
  await p.click('[aria-label="Scan a meal photo"]'); await p.waitForTimeout(900);
  await p.locator('input[type=file]').last().setInputFiles({ name: 'meal.png', mimeType: 'image/png', buffer: PNG }); await p.waitForTimeout(700);
  await p.click('button:has-text("Analyze with AI")'); await p.waitForSelector('text=Brown rice', { timeout: 15000 }); await p.waitForTimeout(400);
  const sc = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const one = (x) => x.getBoundingClientRect().height < 2 * parseFloat(getComputedStyle(x).fontSize);
    const grids = [...sh.querySelectorAll('.portion-grid')].map((g) => { const bs = [...g.children]; const by = {}; for (const x of bs) { const t = Math.round(x.getBoundingClientRect().top); by[t] = (by[t] || 0) + 1; }
      return { rows: Object.values(by).join('+'), ok: bs.every((x) => { const r = x.getBoundingClientRect(); return r.height >= 48 && r.width >= 44 && r.left >= 0 && r.right <= innerWidth && x.scrollWidth <= x.clientWidth + 1; }) }; });
    const lab = [...sh.querySelectorAll('.card.tint b')].find((x) => x.textContent === 'Estimated total'); lab.scrollIntoView({ block: 'center' }); const val = lab.nextElementSibling; const k = lab.closest('.card').getBoundingClientRect(); const v = val.getBoundingClientRect(); const l = lab.getBoundingClientRect();
    return { grids, lab: one(lab), val: one(val), txt: val.textContent, in: v.left >= k.left + 8 && v.right <= k.right - 8 && l.left >= k.left + 8 && l.right <= k.right - 8, apart: v.top >= l.bottom - 1 || v.left >= l.right + 4 }; });
  const want = width === 390 ? ['6'] : ['6', '3+3'];
  ok(sc.grids.length === 2 && sc.grids.every((g) => want.includes(g.rows)), `${tag}: scan result: the six portion buttons sit ${width === 390 ? 'in one row' : 'in one row or three and three'} (${sc.grids.map((g) => g.rows).join(' / ')})`);
  ok(sc.grids.every((g) => g.ok), `${tag}: scan result: every portion button is 48 px tall, wide enough to tap and shows its whole label`);
  ok(sc.lab && sc.val && /^≈ 1464 kcal$/.test(sc.txt), `${tag}: scan result: "Estimated total" and "${sc.txt}" are each on one line`);
  ok(sc.in && sc.apart, `${tag}: scan result: the total is inside its card and clear of its label`);
  await shot('scan');
  await ctx.close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'polishscan OK'); process.exit(bad ? 1 : 0);
