// Z6: the AI meal scan flow (picker, chosen photo, 'Check the portions' result with long food names) from a fake /scan answer at 160% and 200% text, light and dark, shared big-text check.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { bigCheck } from './lib/bigcheck.mjs';
const PORT = 5616, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
async function phone(seed, { dark = false, scale = 1, mock = 'ok' } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (o.seed && !sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    if (o.scale) document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.scale) + 'px'; });
    if (o.mock) window.__formaLabelMock = async (img) => { window.__img = img.slice(0, 30);
      if (o.mock === 'notlabel') return { is_label: false };
      const r = { is_label: true, name: 'Oat crunch bar', serving: '1 bar (40 g)', servings_per_container: 6, calories: 160, protein_g: 4, carbs_g: 26, fat_g: 5, fiber_g: 3, sugar_g: 9, sodium_mg: 110 };
      if (o.mock === 'partial') { r.protein_g = -1; r.fat_g = -1; } return r; }; }, { api: API, seed, scale: scale !== 1 ? scale : 0, mock: mock || '' });
  await ctx.route(API + '/**', async (route) => { const path = new URL(route.request().url()).pathname; const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    route.fulfill({ status: 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(path === '/scan' ? { is_food: true, meal_title: 'Grilled salmon with roasted vegetables and quinoa', notes: 'Portions are estimates.', items: [ { name: 'Grilled salmon fillet with lemon and herbs', portion: '1 fillet', grams: 150, calories: 310, protein_g: 34, carbs_g: 0, fat_g: 18, confidence: 'medium' }, { name: 'Roasted vegetables (zucchini, peppers)', portion: '1 cup', grams: 150, calories: 90, protein_g: 3, carbs_g: 14, fat_g: 3, confidence: 'low' }, { name: 'Quinoa', portion: '3/4 cup', grams: 140, calories: 160, protein_g: 6, carbs_g: 28, fat_g: 3, confidence: 'high' } ] } : { active: true, status: 'active' }) }); });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); return { ctx, p };
}

const OUTS = OUT;
const look = async (p, tag) => { await p.waitForTimeout(300); const r = await bigCheck(p); for (const m of r.bad) ok(false, tag + ': ' + m); ok(!r.side, tag + ': no sideways scroll'); if (OUTS) await p.screenshot({ path: `${OUTS}/z6-${tag.replace(/\W+/g, '_')}.png` }); };
const open = async (p) => { await p.getByText('Nutrition', { exact: true }).last().click(); await p.waitForTimeout(300); await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(300); };
const labelPng = (p) => p.evaluate(() => { const c = document.createElement('canvas'); c.width = 600; c.height = 800; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 600, 800); x.fillStyle = '#000'; x.font = 'bold 48px sans-serif'; x.fillText('Nutrition Facts', 40, 80); x.font = '32px sans-serif'; x.fillText('Calories 160', 40, 160); x.fillText('Protein 4g', 40, 220); return c.toDataURL('image/png').split(',')[1]; });
const pick = async (p) => { const b64 = await labelPng(p); await p.locator('input[type=file]').nth(1).setInputFiles({ name: 'label.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') }); await p.waitForTimeout(500); };
const base = richSeed(NOW); base.settings.onboarded = true; base.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); base.settings.planCardHidden = true;
const member = structuredClone(base); member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };
for (const scale of [1.6, 2]) for (const dark of [false, true]) {
  const tag = (dark ? 'dark ' : 'light ') + scale;
  const { ctx, p } = await phone(member, { dark, scale, mock: '' }); await open(p);
  await p.locator('.sheet button, [role=dialog] button').filter({ hasText: /Scan a photo of your meal/ }).first().click(); await p.waitForTimeout(500); await look(p, 'scan pick ' + tag);
  await p.locator('input[type=file]').last().setInputFiles({ name: 'meal.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJUJEUgg==', 'base64') }); await p.waitForTimeout(700); await look(p, 'scan chosen ' + tag);
  await p.getByRole('button', { name: /Analyze with AI/ }).click(); await p.getByText(/Quinoa/).first().waitFor({ timeout: 10000 }); await p.waitForTimeout(400); await look(p, 'scan result ' + tag); await p.getByRole('button', { name: /Got it/ }).click().catch(() => {}); await p.locator('.sheet').last().evaluate((e) => { e.scrollTop = e.scrollHeight; }); await look(p, 'scan result bottom ' + tag);
  const edge = await p.evaluate(() => [...document.querySelectorAll('.portion-grid .chip')].map((e) => { const r = e.getBoundingClientRect(); return r.right <= innerWidth && r.left >= 0 && r.width >= 40; }));
  ok(edge.length >= 6 && edge.every(Boolean), 'portion size buttons all fit on screen and are wide enough ' + tag + ' ' + edge.join());
  const save = p.getByRole('button', { name: /^(Add|Save|Log)/ }).first(); ok(await save.count() > 0, 'a save button exists ' + tag);
  await ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'bigtext5 OK'); process.exit(bad ? 1 : 0);
