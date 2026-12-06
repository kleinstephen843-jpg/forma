// Phase 24 W4: "Read a nutrition label". The sample label image is drawn in code (no real brand images).
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
const PORT = 5473, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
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
    route.fulfill({ status: path === '/label' ? 404 : 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(path === '/label' ? { error: 'not_found' } : { active: true, status: 'active' }) }); });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); return { ctx, p };
}
const shot = (p, n) => OUT && p.screenshot({ path: `${OUT}/${n}.png` });
const open = async (p) => { await p.getByText('Nutrition', { exact: true }).last().click(); await p.waitForTimeout(300); await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(300); };
// a made-up label drawn in code
const labelPng = (p) => p.evaluate(() => { const c = document.createElement('canvas'); c.width = 600; c.height = 800; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 600, 800); x.fillStyle = '#000'; x.font = 'bold 48px sans-serif'; x.fillText('Nutrition Facts', 40, 80); x.font = '32px sans-serif'; x.fillText('Calories 160', 40, 160); x.fillText('Protein 4g', 40, 220); return c.toDataURL('image/png').split(',')[1]; });
const pick = async (p) => { const b64 = await labelPng(p); await p.locator('input[type=file]').nth(1).setInputFiles({ name: 'label.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') }); await p.waitForTimeout(500); };
const base = richSeed(NOW); base.settings.onboarded = true; base.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); base.settings.planCardHidden = true;
const member = structuredClone(base); member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };

const F = await phone(base); await open(F.p);
ok(await F.p.getByText('Read a nutrition label').count() === 0, 'free user does not see the label card');
await F.ctx.close();

const M = await phone(member); const p = M.p; await open(p);
const card = p.getByRole('button', { name: /Read a nutrition label/ });
ok(await card.count() === 1 && (await card.boundingBox()).height >= 48 && !/upgrade|subscribe|trial/i.test(await card.innerText()), 'member sees a big card with no upgrade wording');
await shot(p, 'label-card'); await card.click(); await p.waitForTimeout(300);
await shot(p, 'label-pick');
await pick(p); ok(await p.getByRole('button', { name: /Read the label/ }).count() === 1, 'photo chosen, Read the label shown');
await p.getByRole('button', { name: /Read the label/ }).click(); await p.waitForTimeout(600);
ok(/jpeg/.test(await p.evaluate(() => window.__img)), 'a small JPEG is what gets sent');
const t = await p.locator('.sheet').innerText();
ok(/Check the numbers/.test(t) && /compare with the package/i.test(t) && /about 6 servings/.test(t), 'check screen with the honest line');
const vals = await p.locator('.sheet input.input').evaluateAll((els) => els.map((e) => e.value)); ok(vals[0] === 'Oat crunch bar' && vals[1] === '1 bar (40 g)', 'name and serving filled in: ' + vals.join('|'));
ok((await p.locator('input[inputmode="decimal"], input[type=number], input[inputmode="numeric"]').evaluateAll((els) => els.map((e) => e.value))).join(',').startsWith('160,4,26,5'), 'numbers exactly as read');
await shot(p, 'label-check');
await p.getByRole('button', { name: 'Save food' }).click(); await p.waitForTimeout(500);
const saved = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('unfold:v1')); return { mine: (s.myFoods || []).find((f) => f.name === 'Oat crunch bar'), logged: Object.values(s.diary).flatMap((d) => Object.values(d).flat()).find((i) => i && i.name === 'Oat crunch bar') }; });
ok(saved.mine && saved.mine.calories === 160 && saved.mine.protein === 4 && saved.logged && saved.logged.source === 'label', 'saved in My foods and logged: ' + JSON.stringify(saved));
await M.ctx.close();

// partly unreadable: nothing guessed, she is told what to fill in
const P = await phone(member, { mock: 'partial' }); await open(P.p); await P.p.getByRole('button', { name: /Read a nutrition label/ }).click(); await pick(P.p);
await P.p.getByRole('button', { name: /Read the label/ }).click(); await P.p.waitForTimeout(600);
ok(/couldn.t read the protein, fat/.test(await P.p.locator('.sheet').innerText()), 'says which numbers to fill in');
ok((await P.p.locator('input[inputmode="decimal"], input[inputmode="numeric"], input[type=number]').evaluateAll((els) => els.map((e) => e.value))).slice(0, 4).join(',') === '160,,26,', 'unreadable fields are left empty, not guessed');
await P.ctx.close();
// not a label
const N = await phone(member, { mock: 'notlabel' }); await open(N.p); await N.p.getByRole('button', { name: /Read a nutrition label/ }).click(); await pick(N.p);
await N.p.getByRole('button', { name: /Read the label/ }).click(); await N.p.waitForTimeout(500);
ok(/couldn.t read a nutrition label/.test(await N.p.locator('.sheet').innerText()) && await N.p.getByRole('button', { name: /Type the numbers in by hand/ }).count() === 1, 'not a label: kind message and a way out');
await N.ctx.close();
// old worker
const O = await phone(member, { mock: '' }); await open(O.p); await O.p.getByRole('button', { name: /Read a nutrition label/ }).click(); await pick(O.p);
await O.p.getByRole('button', { name: /Read the label/ }).click(); await O.p.waitForTimeout(900);
ok(/coming soon/i.test(await O.p.locator('.sheet').innerText()), 'old worker: coming soon'); await shot(O.p, 'label-soon'); await O.ctx.close();
for (const [dark, scale] of [[true, 1], [false, 1.6]]) {
  const X = await phone(member, { dark, scale }); await open(X.p); await X.p.getByRole('button', { name: /Read a nutrition label/ }).click(); await pick(X.p);
  await X.p.getByRole('button', { name: /Read the label/ }).click(); await X.p.waitForTimeout(600);
  ok(await X.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.querySelector('.sheet').scrollWidth <= document.querySelector('.sheet').clientWidth + 1), `no sideways scroll (dark=${dark} scale=${scale})`);
  await shot(X.p, `label-${dark ? 'dark' : 'big'}`); await X.ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'labelui ok'); process.exit(bad ? 1 : 0);
