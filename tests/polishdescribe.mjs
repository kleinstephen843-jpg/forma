// Plan step 3 (appearance), eighteenth pass (2026-12-17): the two Premium ways to add food, on small phones and at big text.
// (60) "Adding it up…" and "Reading the label…": the turning circle stays a 22 px circle (it was squeezed to a sliver beside the words).
// (61) Describe your meal, "Edit details": Calories, Protein, Carbs and Fat each show their whole number, clear of "kcal" or "g",
//      and boxes that share a row line up (at 320 px with big text the numbers were cut and the Calories box sat lower).
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
const PORT = 5671, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const seed = richSeed(NOW); seed.settings.onboarded = true; seed.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); seed.settings.planCardHidden = true;
seed.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };
for (const [width, zoom] of [[320, 1], [320, 1.6], [375, 1.3], [390, 1], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const ctx = await b.newContext({ viewport: { width, height: 760 }, userAgent: IOS_UA, serviceWorkers: 'block', hasTouch: true });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    const wait = () => new Promise((r) => setTimeout(r, 2500));
    window.__formaDescribeMock = async () => { await wait(); return { is_food: true, describesLeftToday: 19, items: [
      { name: 'Whole-wheat sourdough toast with butter and strawberry jam', portion: '2 thick slices with a generous spread', match: '', servings: 1, calories: 1320, protein_g: 113, carbs_g: 144, fat_g: 105, confidence: 'medium' },
      { name: 'Coffee with milk', portion: '1 cup', match: '', servings: 1, calories: 30, protein_g: 1, carbs_g: 3, fat_g: 1, confidence: 'low' }] }; };
    window.__formaLabelMock = async () => { await wait(); return { is_label: true, name: 'Oat crunch bar', serving: '1 bar (40 g)', servings_per_container: 6, calories: 160, protein_g: 4, carbs_g: 26, fat_g: 5 }; }; }, { api: API, seed });
  await ctx.route(API + '/**', async (route) => { const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify({ active: true, status: 'active' }) }); });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  const open = async () => { await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (16 * z) + 'px'; }, zoom);
    await p.click('.tabbar >> text=Nutrition'); await p.waitForTimeout(400); await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(500); };
  const shot = async (n) => { if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/${n}-${width}-${zoom}.png` }); };
  const spin = () => p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const s = sh.querySelector('.card .spinner'); if (!s) return null; const r = s.getBoundingClientRect(), k = s.closest('.card').getBoundingClientRect(), t = s.nextElementSibling.getBoundingClientRect();
    return { w: s.offsetWidth, h: s.offsetHeight, in: r.left >= k.left + 8 && t.right <= k.right - 8, clear: t.left >= r.right + 4 }; });
  // (60) and (61) Describe your meal
  await open();
  await p.getByText('Describe your meal').click(); await p.waitForTimeout(400);
  await p.locator('textarea').fill('two thick slices of sourdough toast with butter and jam, and a coffee with milk'); await p.click('button:has-text("Add it up")'); await p.waitForSelector('text=Adding it up'); await p.waitForTimeout(200);
  const s1 = await spin(); await shot('wait');
  ok(s1 && s1.w === 22 && s1.h === 22, `${tag}: "Adding it up…": the turning circle is 22 px by 22 px (${s1 && s1.w} by ${s1 && s1.h})`);
  ok(s1 && s1.in && s1.clear, `${tag}: "Adding it up…": the circle and the words sit inside the card, apart`);
  await p.waitForSelector('text=Coffee with milk', { timeout: 15000 }); await p.waitForTimeout(300);
  await p.locator('button:has-text("Edit details")').first().click(); await p.waitForTimeout(300);
  const ed = await p.evaluate(() => { const sh = [...document.querySelectorAll('.sheet')].pop(); const g = sh.querySelector('.grid2.fit7') || sh.querySelector('.card .grid2'); g.scrollIntoView({ block: 'center' }); const k = g.closest('.card').getBoundingClientRect();
    return [...g.querySelectorAll('.input-unit')].map((u) => { const i = u.querySelector('input'); const e = u.querySelector('em').getBoundingClientRect(); const r = i.getBoundingClientRect(); const cs = getComputedStyle(i);
      const c = document.createElement('canvas').getContext('2d'); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const need = c.measureText(i.value).width; const room = e.left - r.left - parseFloat(cs.paddingLeft);
      const lab = u.parentElement.querySelector('span').getBoundingClientRect();
      return { v: i.value, need: Math.round(need), room: Math.round(room), fit: need + 2 <= room, h: r.height, top: Math.round(r.top), left: Math.round(r.left), in: r.left >= k.left + 8 && r.right <= k.right - 8, lab1: lab.height < 2 * parseFloat(cs.fontSize) }; }); });
  await shot('edit');
  ok(ed.length === 4 && ed.map((x) => x.v).join(' ') === '1320 113 144 105', `${tag}: Edit details has its Calories, Protein, Carbs and Fat boxes`);
  ok(ed.every((x) => x.fit), `${tag}: Edit details: each box shows its whole number, clear of its unit (needs ${ed.map((x) => x.need).join(',')} px, has ${ed.map((x) => x.room).join(',')})`);
  ok(ed.every((x) => x.h >= 48 && x.in), `${tag}: Edit details: each box is 48 px tall or more and inside its card`);
  const two = ed.length === 4 && ed[1].left > ed[0].left;
  ok(two ? ed[0].top === ed[1].top && ed[2].top === ed[3].top : ed.every((x, i) => !i || x.top > ed[i - 1].top), `${tag}: Edit details: boxes on one row line up, or sit one under the other (${ed.map((x) => x.top).join(',')})`);
  if (zoom === 1) ok(two, `${tag}: Edit details: at normal text the boxes stay two to a row, as before`);
  await p.locator('.sheet input[aria-label="Calories"]').fill('900'); await p.waitForTimeout(200);
  ok(await p.locator('.sheet b', { hasText: '≈900' }).count() === 1, `${tag}: Edit details: typing a new calorie number still changes the food`);
  // (60) Read a nutrition label
  await open();
  await p.getByText('Read a nutrition label').click(); await p.waitForTimeout(400);
  const png = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 300; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 400); x.fillStyle = '#000'; x.font = 'bold 28px sans-serif'; x.fillText('Nutrition Facts', 20, 50); return c.toDataURL('image/png').split(',')[1]; });
  await p.locator('input[type=file]').nth(1).setInputFiles({ name: 'label.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }); await p.waitForTimeout(600);
  await p.click('button:has-text("Read the label")'); await p.waitForSelector('text=Reading the label'); await p.waitForTimeout(200);
  const s2 = await spin(); await shot('reading');
  ok(s2 && s2.w === 22 && s2.h === 22, `${tag}: "Reading the label…": the turning circle is 22 px by 22 px (${s2 && s2.w} by ${s2 && s2.h})`);
  ok(s2 && s2.in && s2.clear, `${tag}: "Reading the label…": the circle and the words sit inside the card, apart`);
  await p.waitForSelector('text=Check the numbers', { timeout: 15000 });
  ok(await p.locator('.sheet input').first().inputValue() === 'Oat crunch bar', `${tag}: the label's numbers still arrive to be checked`);
  await ctx.close();
}
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill();
console.log(bad ? 'FAILED ' + bad : 'polishdescribe OK'); process.exit(bad ? 1 : 0);
