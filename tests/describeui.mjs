// Phase 24 W3: "Describe your meal". Members see the card; free users never do. Words -> review (app's own foods matched, editable) -> diary.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
const PORT = 5472, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
async function phone(seed, { dark = false, scale = 1, mock = true, offline = false } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (o.seed && !sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    if (o.scale) document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.scale) + 'px'; });
    if (o.mock) window.__formaDescribeMock = async (text, cands) => { window.__sent = { text, cands };
      const egg = cands.find((c) => /^Egg, large/.test(c.name)); const toast = cands.find((c) => /^Toast/.test(c.name));
      if (/weather/i.test(text)) return { is_food: false, items: [] };
      return { is_food: true, describesLeftToday: 19, items: [
        { name: 'Eggs', portion: '2 eggs', match: egg ? egg.id : '', servings: 2, calories: 150, protein_g: 12, carbs_g: 1, fat_g: 10, confidence: 'high' },
        { name: 'Toast with butter', portion: '1 slice', match: toast ? toast.id : '', servings: 1, calories: 120, protein_g: 3, carbs_g: 14, fat_g: 5, confidence: 'medium' },
        { name: 'Coffee with milk', portion: '1 cup', match: 'c99', servings: 1, calories: 30, protein_g: 1, carbs_g: 3, fat_g: 1, confidence: 'low' } ] }; }; }, { api: API, seed, scale: scale !== 1 ? scale : 0, mock });
  await ctx.route(API + '/**', async (route) => { const path = new URL(route.request().url()).pathname; const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    route.fulfill({ status: path === '/describe' ? 404 : 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(path === '/describe' ? { error: 'not_found' } : { active: true, status: 'active' }) }); });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); return { ctx, p };
}
const shot = (p, n) => OUT && p.screenshot({ path: `${OUT}/${n}.png` });
const open = async (p) => { await p.getByText('Nutrition', { exact: true }).last().click(); await p.waitForTimeout(300); await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(300); };
const base = richSeed(NOW); base.settings.onboarded = true; base.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); base.settings.planCardHidden = true;
const member = structuredClone(base); member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };

const F = await phone(base); await open(F.p);
ok(await F.p.getByText('Describe your meal').count() === 0, 'free user does not see the Describe card (search is unchanged)');
ok(await F.p.getByText('Scan a photo of your meal').count() === 1, 'free user still has the existing options');
await F.ctx.close();

const M = await phone(member); const p = M.p; await open(p);
const card = p.getByRole('button', { name: /Describe your meal/ });
ok(await card.count() === 1, 'member sees the card'); ok((await card.boundingBox()).height >= 48, 'card is a big tap target');
ok(!/upgrade|subscribe|trial/i.test(await card.innerText()), 'no upgrade wording');
await shot(p, 'describe-card');
await card.click(); await p.waitForTimeout(300);
ok(await p.locator('textarea').count() === 1 && /microphone/i.test(await p.locator('.sheet').innerText()), 'text box and the microphone tip');
ok(await p.getByRole('button', { name: /Add it up/ }).isDisabled(), 'Add it up waits for words');
await shot(p, 'describe-open');
await p.fill('textarea', 'two eggs, toast with butter and a coffee with milk'); await p.getByRole('button', { name: /Add it up/ }).click(); await p.waitForTimeout(600);
const sent = await p.evaluate(() => window.__sent);
ok(sent.cands.length >= 2 && sent.cands.length <= 40 && sent.cands.every((c) => /^c\d+$/.test(c.id) && c.name && c.serving) && !sent.cands.some((c) => 'food' in c || 'calories' in c), 'sends only ids, names and servings of the app’s own foods');
ok(sent.cands.some((c) => /^Egg/.test(c.name)) && sent.cands.some((c) => /^Toast/.test(c.name)), 'candidates include eggs and toast');
const txt = await p.locator('.sheet').innerText();
ok(/Here.s what I heard/.test(txt) && /Eggs?,? large|Egg/.test(txt) && /Toast/.test(txt) && /Coffee with milk/.test(txt), 'three foods shown');
ok(/2 × 1 egg|2 eggs/.test(txt), 'matched food shows the amount she can see');
ok(/estimates, not exact/.test(txt) && /19 meals left today/.test(txt), 'honest note and count');
await shot(p, 'describe-review');
// matched egg uses the app's own numbers: 2 x 72 kcal
ok(/\b144\b/.test(txt), 'two eggs use the app’s own number (2 x 72 = 144), not the AI’s');
// she can change it
await p.getByRole('button', { name: '2×' }).first().click(); await p.waitForTimeout(200);
await p.getByRole('button', { name: /Remove/ }).last().click(); await p.waitForTimeout(200);
ok(!/Coffee with milk/.test(await p.locator('.sheet').innerText()), 'she can remove a food');
await p.getByRole('button', { name: /Add to diary/ }).click(); await p.waitForTimeout(500);
const saved = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('unfold:v1')); const d = Object.values(s.diary).flatMap((day) => Object.values(day).flat()); return d.filter((i) => i && i.name && /Egg|Toast/.test(i.name)).map((i) => ({ n: i.name, src: i.source, est: !!i.estimated, kcal: i.calories })); });
ok(saved.length >= 2 && saved.some((x) => /Egg/.test(x.n) && x.src === 'database' && !x.est), 'matched food saved as a normal food: ' + JSON.stringify(saved));
await M.ctx.close();

// not food, offline, old worker
const N = await phone(member); await open(N.p); await N.p.getByRole('button', { name: /Describe your meal/ }).click();
await N.p.fill('textarea', 'what is the weather today'); await N.p.getByRole('button', { name: /Add it up/ }).click(); await N.p.waitForTimeout(500);
ok(/couldn.t pick out any foods/.test(await N.p.locator('.sheet').innerText()), 'not food: kind message');
await N.p.getByRole('button', { name: /Change my words/ }).click(); await N.p.waitForTimeout(200);
ok(await N.p.inputValue('textarea') === 'what is the weather today', 'her words are kept');
await N.ctx.close();
const O = await phone(member, { mock: false }); await open(O.p); await O.p.getByRole('button', { name: /Describe your meal/ }).click();
await O.p.fill('textarea', 'a bowl of oatmeal'); await O.p.getByRole('button', { name: /Add it up/ }).click(); await O.p.waitForTimeout(900);
ok(/coming soon/i.test(await O.p.locator('.sheet').innerText()) && /search/i.test(await O.p.locator('.sheet').innerText()), 'old worker: coming soon, points to search');
await shot(O.p, 'describe-soon');
await O.ctx.close();
const L = await phone(member); await open(L.p); await L.p.getByRole('button', { name: /Describe your meal/ }).click(); await L.p.fill('textarea', 'an apple');
await L.ctx.setOffline(true); await L.p.evaluate(() => window.dispatchEvent(new Event('offline'))); await L.p.getByRole('button', { name: /Add it up/ }).click(); await L.p.waitForTimeout(500);
ok(/offline/i.test(await L.p.locator('.sheet').innerText()), 'offline message'); await L.ctx.close();

for (const [dark, scale] of [[true, 1], [false, 1.6]]) {
  const X = await phone(member, { dark, scale }); await open(X.p); await X.p.getByRole('button', { name: /Describe your meal/ }).click(); await X.p.fill('textarea', 'two eggs, toast with butter and a coffee with milk');
  await X.p.getByRole('button', { name: /Add it up/ }).click(); await X.p.waitForTimeout(600);
  ok(await X.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.querySelector('.sheet').scrollWidth <= document.querySelector('.sheet').clientWidth + 1), `no sideways scroll (dark=${dark} scale=${scale})`);
  await shot(X.p, `describe-${dark ? 'dark' : 'big'}`); await X.ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'describeui ok'); process.exit(bad ? 1 : 0);
