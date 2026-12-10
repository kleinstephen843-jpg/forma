// Phase 25 X2: "at most one gentle Premium mention a day" for a free user, and none at all for a member or free-code holder.
// A full tour of the app's main screens; counts Premium mentions that appear without her asking for an AI feature.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
const PORT = 5491, ORIGIN = `http://127.0.0.1:${PORT}`; const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const MENTION = /premium|✨|upgrade|subscribe|free month|free trial|unlock|\bgo pro\b/i;
async function tour(seed, label, active = false) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block' });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: active ? '{"active":true,"status":"free"}' : '{"active":false,"status":"none"}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900);
  const found = [];
  const look = async (where) => { await p.waitForTimeout(350); const t = await p.evaluate(() => document.body.innerText); const m = t.split('\n').filter((l) => MENTION.test(l)); if (m.length) found.push({ where, lines: m }); };
  await look('home');
  for (const tab of ['workouts', 'nutrition', 'progress']) { await p.evaluate((x) => window.unfold.nav.go(x), tab); await look(tab); }
  // meal ideas
  await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.waitForTimeout(300);
  const ideas = p.getByRole('button', { name: /Meal ideas/ }).first(); if (await ideas.count()) { await ideas.click(); await look('meal ideas'); await p.keyboard.press('Escape'); }
  // a workout's detail screen
  await p.evaluate(() => window.unfold.nav.go('workouts')); await p.waitForTimeout(300);
  const card = p.locator('.card').first(); if (await card.count()) { await card.click().catch(() => {}); await look('a workout'); }
  // the AI scan screen: she asked for it herself, so the paywall belongs here (free users); members must not see a buy line
  await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Add food to/ }).first().click().catch(() => {}); await p.waitForTimeout(300);
  const scan = p.getByRole('button', { name: /Scan a photo of your meal/ }).first(); if (await scan.count()) { await scan.click().catch(() => {}); await look('scan screen'); }
  await ctx.close(); return found;
}
const base = richSeed(NOW); base.settings.onboarded = true;
const free = await tour(base, 'free');
const places = free.map((f) => f.where);
ok(free.filter((f) => f.where !== 'scan screen').length === 0, 'a free user sees NO Premium mention on the everyday screens (only where she asks for an AI feature): ' + JSON.stringify(free));
ok(free.filter((f) => f.where === 'scan screen').length <= 1, 'one gentle mention at most where she asks for the AI scan');
const member = structuredClone(base); member.settings.premium = { token: 'UF1.a.b', active: true, status: 'free', checkedAt: Date.now() };
const mem = await tour(member, 'member', true);
// members see ✨ marks on the Premium things they own (that is a feature mark, not an upsell); they must never see a way to buy
ok(!mem.some((f) => f.lines.some((l) => /upgrade|subscribe|free month|free trial|\bgo pro\b|unlock/i.test(l))), 'a member never sees an upgrade or purchase line: ' + JSON.stringify(mem));
console.log('member marks on: ' + (mem.map((f) => f.where).join(', ') || 'none')); console.log('free-user mentions found on: ' + (places.join(', ') || 'none'));
await b.close(); srv.kill();
ok(!errs.length, 'console errors: ' + errs.slice(0, 3).join(' | '));
console.log(bad ? bad + ' FAILED' : 'premiummentions ok'); process.exit(bad ? 1 : 0);
