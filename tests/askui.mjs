// Phase 24 W2b: the Ask Kindstart screen. Members (incl. free-code holders) see it with no upgrade prompt; free users never do.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
const PORT = 5471, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
async function phone(seed, { dark = false, scale = 1, askStatus = 0 } = {}) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (o.seed && !sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); }
    if (o.scale) document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = (16 * o.scale) + 'px'; });
    window.__formaAskMock = async (q) => { window.__asked = (window.__asked || []).concat(q); if (/chest pain/i.test(q)) return { answer: 'That sounds like it could be serious. Please call your local emergency number.', links: [], refused: true };
      return { answer: 'Try a chair squat: sit back slowly and stand up. Go only as low as feels easy. If the pain continues, please check with your doctor.', links: [{ type: 'exercise', id: 'squat' }, { type: 'recipe', id: 'b2' }, { type: 'program', id: 'joints' }, { type: 'exercise', id: 'fake' }], asksLeftToday: 14 }; }; }, { api: API, seed, scale: scale !== 1 ? scale : 0 });
  await ctx.route(API + '/**', async (route) => { const path = new URL(route.request().url()).pathname; const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    route.fulfill({ status: path === '/ask' ? 404 : 200, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(path === '/ask' ? { error: 'not_found' } : { active: true, status: 'active' }) }); });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); return { ctx, p };
}
const shot = (p, n) => OUT && p.screenshot({ path: `${OUT}/${n}.png` });
const base = richSeed(NOW); base.settings.onboarded = true; base.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); base.settings.planCardHidden = true;
const member = structuredClone(base); member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };

// free user: nothing at all, no upgrade prompt
const F = await phone(base);
ok(await F.p.locator('#ask-card').count() === 0, 'free user sees no Ask Kindstart card');
await F.ctx.close();

// member
const M = await phone(member); const p = M.p;
await p.locator('#ask-card').scrollIntoViewIfNeeded();
ok(await p.locator('#ask-card').count() === 1, 'member sees the card on Home');
ok((await p.locator('#ask-card').boundingBox()).height >= 48, 'card is a big tap target');
ok(!/upgrade|subscribe|trial/i.test(await p.locator('#ask-card').innerText()), 'no upgrade wording on the card');
await shot(p, 'ask-home');
ok(await p.evaluate(() => { const n = [...document.querySelectorAll('h3')].find((h) => /Today.s nutrition/.test(h.textContent)); return n && n.getBoundingClientRect().top < 600; }), 'nutrition card still above the fold');
await p.click('#ask-card'); await p.waitForTimeout(300);
ok(await p.locator('.ask-starter').count() === 3, 'three starter questions');
ok(/not medical advice/.test(await p.locator('#ask-disclaimer').innerText()), 'disclaimer visible');
ok(/stays on your phone/.test(await p.locator('.sheet').innerText()), 'says the chat stays on the phone');
await shot(p, 'ask-open');
await p.click('.ask-starter >> nth=0'); await p.waitForTimeout(500);
ok(await p.locator('.ask-coach').count() === 1 && /chair squat/i.test(await p.locator('.ask-coach').innerText()), 'answer bubble shown');
const links = await p.locator('.ask-link').allInnerTexts();
ok(links.length === 3 && !links.some((t) => /fake/i.test(t)), 'only real app items become links: ' + links.join('|'));
ok(/questions? left today/.test(await p.locator('.sheet').innerText()), 'shows questions left');
for (const l of await p.locator('.ask-link').all()) ok((await l.boundingBox()).height >= 48, 'link is 48px+');
await shot(p, 'ask-answer');
await p.click('.ask-link >> nth=0'); await p.waitForTimeout(400);
ok(/Squats/.test(await p.locator('.sheet').innerText()), 'exercise link opens the exercise');
await p.click('[aria-label="Close"]'); await p.waitForTimeout(300);
// reopen: conversation kept on the phone
await p.click('#ask-card'); await p.waitForTimeout(300);
ok(await p.locator('.ask-coach').count() === 1, 'chat is still there after closing');
ok(await p.evaluate(() => !JSON.stringify(JSON.parse(localStorage.getItem('unfold:v1'))).includes('chair squat')), 'chat is NOT in the saved/synced data');
// type a question; Ask disabled until typed
ok(await p.locator('#ask-send').isDisabled(), 'Ask is disabled while empty');
await p.fill('#ask-input', 'I have chest pain'); await p.click('#ask-send'); await p.waitForTimeout(500);
ok(await p.locator('.ask-coach').count() === 2 && /emergency/i.test(await p.locator('.ask-coach >> nth=1').innerText()), 'a refused question shows the kind answer');
// sent text includes a catalog and context
await p.click('text=Clear this chat'); await p.waitForTimeout(200);
ok(await p.locator('.ask-starter').count() === 3, 'clear chat works');
const ctxInfo = await p.evaluate(async () => { const m = await import('/js/coach.js'); await m.loadRecipeIdeas(); const s = JSON.parse(localStorage.getItem('unfold:v1')); return { c: m.buildContext(s, new Date('2026-12-06T12:00:00')), cat: m.pickCatalog('my knee hurts in squats') }; });
ok(ctxInfo.cat.exercises.length <= 40 && ctxInfo.cat.recipes.length <= 40 && ctxInfo.cat.exercises.some((e) => e.id === 'squat'), 'catalog is small and relevant');
ok(Array.isArray(ctxInfo.c.recentWorkouts) && Array.isArray(ctxInfo.c.goEasy), 'context shape');
await M.ctx.close();

// old worker (404 on /ask, no mock): "coming soon", never an error
const O = await phone(member); await O.p.evaluate(() => { delete window.__formaAskMock; });
await O.p.locator('#ask-card').scrollIntoViewIfNeeded(); await O.p.click('#ask-card'); await O.p.waitForTimeout(300);
await O.p.fill('#ask-input', 'What should I eat before a walk?'); await O.p.click('#ask-send'); await O.p.waitForTimeout(800);
ok(/coming soon/i.test(await O.p.locator('.sheet').innerText()), 'old worker: coming soon message');
ok(await O.p.inputValue('#ask-input') === 'What should I eat before a walk?', 'her question is kept so she can resend');
await shot(O.p, 'ask-soon');
await O.ctx.close();

// dark + 160% text: no sideways scroll
for (const [dark, scale] of [[true, 1], [false, 1.6]]) {
  const X = await phone(member, { dark, scale }); await X.p.locator('#ask-card').scrollIntoViewIfNeeded(); await X.p.click('#ask-card'); await X.p.waitForTimeout(300);
  await X.p.click('.ask-starter >> nth=0'); await X.p.waitForTimeout(600);
  ok(await X.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && document.querySelector('.sheet').scrollWidth <= document.querySelector('.sheet').clientWidth + 1), `no sideways scroll (dark=${dark} scale=${scale})`);
  await shot(X.p, `ask-${dark ? 'dark' : 'big'}`); await X.ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'askui ok'); process.exit(bad ? 1 : 0);
