// V1: big text (160% and 200%) on more screens: sign-up quiz, the food search sheet, the scan sheet, Meal ideas and a recipe.
import { chromium, serve, richSeed, IOS_UA } from './lib/seed.mjs';
import { bigCheck } from './lib/bigcheck.mjs';
const PORT = 5597, ORIGIN = `http://127.0.0.1:${PORT}`; const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
async function look(p, tag) {
  const r = await bigCheck(p); for (const m of r.bad) ok(false, `${tag}: ${m}`); ok(!r.side, tag + ': no sideways scroll');
  if (OUT) await p.screenshot({ path: `${OUT}/b2-${tag.replace(/\W+/g, '_')}.png` });
}
for (const scale of [1.6, 2]) for (const scheme of ['light', 'dark']) {
  const mk = async (seeded) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: scheme }); await ctx.clock.setFixedTime(NOW);
    if (seeded) { const seed = richSeed(NOW); seed.settings.onboarded = true; await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed); }
    await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{}' }));
    const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message)); p.setDefaultTimeout(8000);
    await p.goto(ORIGIN + '/'); await p.waitForTimeout(700); await p.addStyleTag({ content: `html{font-size:${scale * 100}%}` }); return { ctx, p };
  };
  const sfx = `${scheme} ${scale}`;
  { // sign-up quiz
    const { ctx, p } = await mk(false); await p.waitForTimeout(300);
    await look(p, 'welcome ' + sfx);
    const get = p.getByRole('button', { name: /Get started/ }); if (await get.count()) { await get.click(); await p.waitForTimeout(300); await look(p, 'quiz name ' + sfx);
      await p.getByPlaceholder('Your first name').fill('Anna'); await p.getByRole('button', { name: /Continue/ }).click(); await p.waitForTimeout(300); await look(p, 'quiz age ' + sfx); }
    await ctx.close();
  }
  { // food search sheet, meal ideas, recipe
    const { ctx, p } = await mk(true);
    await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.waitForTimeout(600);
    const add = p.locator('.fab-add').first(); await add.scrollIntoViewIfNeeded(); await add.click(); await p.waitForTimeout(500); await look(p, 'add food ' + sfx);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.getByText('Meal ideas').first().click(); await p.waitForTimeout(500); await look(p, 'meal ideas ' + sfx);
    const how = p.getByRole('button', { name: /^How to make/ }).first();
    if (await how.count()) { await how.click(); await p.waitForTimeout(500); await look(p, 'recipe ' + sfx); await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
    await ctx.close();
  }
  { // the workout player
    const { ctx, p } = await mk(true);
    await p.evaluate(() => window.unfold.nav.go('home')); await p.waitForTimeout(500);
    const st = p.getByRole('button', { name: /Start workout/ }).first();
    if (await st.count()) { await st.scrollIntoViewIfNeeded(); await st.click(); await p.waitForSelector('.player'); await p.waitForTimeout(500); await look(p, 'player ' + sfx); }
    else ok(false, 'player ' + sfx + ': no Start workout button');
    await ctx.close();
  }
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'bigtext2 OK'); process.exit(bad ? 1 : 0);
