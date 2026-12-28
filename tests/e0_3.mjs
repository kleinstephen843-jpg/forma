// E0.3: person emoji follow the person: neutral unless Female.
import { chromium, serve } from './lib/seed.mjs';
import { pe } from '../js/calc.js';
import { PROGRAMS } from '../js/library.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
ok(pe('🚶‍♀️', 'male') === '🚶' && pe('🧍‍♀️', 'male') === '🧍' && pe('🙆‍♀️', 'male') === '🙆' && pe('🏃‍♀️', 'male') === '🏃', 'male gets neutral forms');
ok(pe('🚶‍♀️', 'female') === '🚶‍♀️' && pe('🧍‍♀️') === '🧍', 'female unchanged, missing sex neutral');
ok(pe('💪', 'male') === '💪' && pe('🏋️', 'male') === '🏋️', 'other emoji untouched');
ok(!/♀/.test(PROGRAMS.map((p) => pe(p.emoji, 'male')).join('')), 'no program emoji shows ♀ for male');
const srv = await serve(5496); const b = await chromium.launch(); const errs = [];
async function walk(male) {
  const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('console', (m) => m.type() === 'error' && !/503|Failed to load|workers\.dev|CORS/.test(m.text()) && errs.push(m.text()));
  await p.goto('http://127.0.0.1:5496/'); await p.waitForTimeout(800);
  const cont = () => p.getByRole('button', { name: /Continue/ }).click().then(() => p.waitForTimeout(200));
  const skip = () => p.getByRole('button', { name: /Skip this one/ }).click().then(() => p.waitForTimeout(200));
  const seen = []; const snap = async () => seen.push(await p.evaluate(() => document.body.innerText));
  await p.getByRole('button', { name: /Get started/ }).click(); await p.waitForTimeout(250);
  await p.getByPlaceholder('Your first name').fill('Sam'); await cont();
  await p.getByLabel('Age').fill('30'); if (male) await p.getByRole('tab', { name: /^Male/ }).click(); await cont();
  await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('9'); await p.getByLabel('Weight').fill('170'); await cont();
  await p.getByRole('button', { name: /Feel healthier/ }).first().click(); await cont(); await snap();
  await skip(); await snap(); await skip(); await snap(); await skip(); await snap();
  await p.getByRole('button', { name: /New to this/ }).first().click(); await cont(); await snap();
  await skip(); await snap(); await cont().catch(() => {}); await snap();
  await ctx.close(); return seen.join('\n');
}
// Trouble step is where ♀ forms live; check all visited steps' text plus raw option emoji
const m = await walk(true), f = await walk(false);
ok(!/♀/.test(m), 'setup as Male shows no ♀ emoji' + (m.match(/.{0,30}♀.{0,20}/) || [''])[0]);
ok(/🧍|🚶/.test(m), 'male walk shows neutral forms');
ok(/♀/.test(f), 'female setup keeps today\'s emoji');
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'e0_3 ok'); process.exit(bad ? 1 : 0);
