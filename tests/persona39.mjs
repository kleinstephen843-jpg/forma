// KK5 persona 39: nut allergy + dairy-free. Kindstart cannot judge allergens, so it says so plainly (no medical claim) on Meal ideas and inside a recipe,
// and a "Dairy-free" eating style puts dairy-free meals first without hiding anything.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5441); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.profile.diet = ['Dairy-free'];
const p = await openApp(b, 5441, seed, { errs });
await p.locator('nav.tabbar').getByText(/Nutrition/i).first().click(); await p.waitForTimeout(500);
await p.getByText('Meal ideas').first().click(); await p.waitForTimeout(1200);
ok(await p.locator('#ideas-allergy-note').isVisible(), 'Meal ideas shows the allergy line');
const t = await p.locator('#ideas-allergy-note').innerText(); ok(/allerg/i.test(t) && !/safe|cure|treat|medical/i.test(t), 'plain wording, no safety or medical claim');
ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
await p.screenshot({ path: '/tmp/s/p39-ideas.png' });
const how = p.getByRole('button', { name: /^How to make/ }).first(); await how.click(); await p.waitForTimeout(1500);
ok(await p.locator('#allergy-note').count() === 1, 'recipe shows the allergy line');
await p.locator('#allergy-note').scrollIntoViewIfNeeded(); await p.screenshot({ path: '/tmp/s/p39-recipe.png' });
ok(!errs.length, 'no console errors ' + errs.slice(0, 2).join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona39 ok'); process.exit(bad ? 1 : 0);
