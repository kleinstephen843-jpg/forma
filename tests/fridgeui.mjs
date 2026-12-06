// Phase 24 W7 in the app: "What can I make?" is for members; ticks match her own recipes; a new idea comes only when asked.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
const PORT = 5478, ORIGIN = `http://127.0.0.1:${PORT}`;
const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
async function phone(seed, { dark = false, scale = 0, mock = 'ok' } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    if (o.scale) document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.scale) + 'px'; });
    window.__calls = []; window.__photoCalls = []; window.__formaFridgePhotoMock = async (img, ids) => { window.__photoCalls.push({ img: img.slice(0, 22), ids }); if (o.mock === 'soon') throw new Error('Looking at a photo is coming soon. For now, tick what you have.'); return { is_food: true, found: ['eggs', 'milk', 'nonsense'] }; }; window.__formaFridgeMock = async (have) => { window.__calls.push(have); if (o.mock === 'soon') { const e = new Error('New ideas are coming soon. Your matching recipes are shown above.'); throw e; }
      return { idea: { name: 'Egg and rice skillet', minutes: 15, need: ['2 eggs', '1 cup cooked rice', '1 teaspoon oil'], steps: ['Warm the oil in a pan.', 'Add the rice and stir for 2 minutes.', 'Push it aside and scramble the eggs until set.', 'Stir together and serve.'], tip: 'A pinch of pepper is nice.' }, ideasLeftToday: 5 }; }; }, { seed, scale, mock });
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":true,"status":"active"}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900);
  await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Meal ideas/ }).first().click(); await p.getByText(/Simple meals with plenty of protein/).waitFor(); return { ctx, p };
}
const base = richSeed(NOW); base.settings.onboarded = true;
const member = structuredClone(base); member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };

const F = await phone(base); ok(await F.p.locator('#fridge-open').count() === 0, 'free user: no What can I make? card'); await F.ctx.close();

const M = await phone(member); const p = M.p;
ok(await p.locator('#fridge-open').count() === 1 && (await p.locator('#fridge-open').boundingBox()).height >= 48, 'member sees a big card');
await p.locator('#fridge-open').click();
ok(await p.getByText('Tick what you have at home. I will show your recipes that fit.').count() === 1, 'sheet opens');
ok(await p.locator('#fridge-more').count() === 0 && await p.locator('.fridge-match').count() === 0, 'nothing shown before she ticks');
await p.getByRole('button', { name: 'Eggs', exact: true }).click(); await p.getByRole('button', { name: 'Rice', exact: true }).click();
ok(await p.locator('.fridge-match').count() >= 1 && await p.locator('.fridge-match').count() <= 3, 'matching recipes appear (max 3): ' + await p.locator('.fridge-match').count());
ok(await p.evaluate(() => window.__calls.length) === 0, 'ticking never calls the server');
ok(await p.getByRole('button', { name: 'Eggs', exact: true }).getAttribute('aria-pressed') === 'true' && (await p.getByRole('button', { name: 'Eggs', exact: true }).boundingBox()).height >= 48, 'ticks are pressed-state buttons, big enough');
await p.waitForTimeout(400); if (OUT) await p.screenshot({ path: OUT + '/fridge.png' });
await p.locator('#fridge-more').click(); await p.locator('#fridge-idea').waitFor();
const calls = await p.evaluate(() => window.__calls); ok(calls.length === 1 && calls[0].join() === 'eggs,rice', 'only plain food words are sent: ' + JSON.stringify(calls));
ok(/Egg and rice skillet/.test(await p.locator('#fridge-idea').innerText()) && /not worked out its calories/.test(await p.locator('#fridge-idea').innerText()), 'new idea shown, honest about calories');
if (OUT) { await p.locator('#fridge-idea').scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + '/fridge-idea.png' }); }
await p.getByRole('button', { name: 'Eggs', exact: true }).click(); ok(await p.locator('#fridge-idea').count() === 0, 'changing the ticks clears the old idea');
await p.locator('.fridge-match button').first().click(); await p.locator('#recipe-view').waitFor(); ok(true, 'a matching recipe opens');
await p.getByRole('button', { name: /Back to meal ideas/ }).first().click(); await p.waitForTimeout(200);
ok(await p.getByText('Tick what you have at home. I will show your recipes that fit.').count() === 1, 'Back from a recipe returns to the tick list');
await M.ctx.close();

const S = await phone(member, { mock: 'soon' }); await S.p.locator('#fridge-open').click(); await S.p.getByRole('button', { name: 'Eggs', exact: true }).click(); await S.p.getByRole('button', { name: 'Rice', exact: true }).click();
await S.p.locator('#fridge-more').click(); await S.p.waitForTimeout(300); ok(/coming soon/.test(await S.p.locator('[role=alert]').innerText()) && await S.p.locator('.fridge-match').count() >= 1, 'old server: calm message, recipes still shown'); await S.ctx.close();

const D = await phone(member, { dark: true, scale: 1.6 }); await D.p.locator('#fridge-open').click(); await D.p.getByRole('button', { name: 'Eggs', exact: true }).click(); await D.p.getByRole('button', { name: 'Rice', exact: true }).click();
ok(await D.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll at 160%'); await D.p.waitForTimeout(400); if (OUT) await D.p.screenshot({ path: OUT + '/fridge-dark160.png' }); await D.ctx.close();

// Phase 24 W7b: the fridge photo ticks things, she can untick, nothing unknown is ticked, old server is calm.
const png = (p) => p.evaluate(() => { const c = document.createElement('canvas'); c.width = 600; c.height = 800; const x = c.getContext('2d'); x.fillStyle = '#ddd'; x.fillRect(0, 0, 600, 800); return c.toDataURL('image/png').split(',')[1]; });
const FP = await phone(member); { const q = FP.p; await q.locator('#fridge-open').click();
  ok(await q.locator('#fridge-cam').count() === 1 && (await q.locator('#fridge-cam').boundingBox()).height >= 48, 'photo button, big enough');
  await q.locator('input[type=file]').nth(1).setInputFiles({ name: 'f.png', mimeType: 'image/png', buffer: Buffer.from(await png(q), 'base64') }); await q.waitForTimeout(900);
  const pc = await q.evaluate(() => window.__photoCalls); ok(pc.length === 1 && /jpeg/.test(pc[0].img) && pc[0].ids.includes('eggs') && pc[0].ids.length === 28, 'a small JPEG and only the app\'s own ids are sent: ' + JSON.stringify(pc).slice(0, 120));
  ok(await q.getByRole('button', { name: 'Eggs', exact: true }).getAttribute('aria-pressed') === 'true' && await q.getByRole('button', { name: 'Milk', exact: true }).getAttribute('aria-pressed') === 'true', 'what it saw is ticked');
  ok(await q.locator('.chip.on').count() === 2 && /I ticked 2 things/.test(await q.locator('.notice').first().innerText()), 'unknown ids ignored; she is told to check');
  await q.getByRole('button', { name: 'Milk', exact: true }).click(); ok(await q.getByRole('button', { name: 'Milk', exact: true }).getAttribute('aria-pressed') === 'false', 'she can untick');
  if (OUT) await q.screenshot({ path: OUT + '/fridge-photo.png' }); }
await FP.ctx.close();
const FS = await phone(member, { mock: 'soon' }); { const q = FS.p; await q.locator('#fridge-open').click();
  await q.locator('input[type=file]').nth(1).setInputFiles({ name: 'f.png', mimeType: 'image/png', buffer: Buffer.from(await png(q), 'base64') }); await q.waitForTimeout(900);
  ok(/coming soon/.test(await q.locator('[role=alert]').innerText()) && await q.locator('.chip.on').count() === 0, 'old server: calm message, nothing broken'); }
await FS.ctx.close();

await b.close(); srv.kill();
ok(!errs.length, 'console errors: ' + errs.slice(0, 3).join(' | '));
console.log(bad ? bad + ' FAILED' : 'fridgeui ok'); process.exit(bad ? 1 : 0);
