// KK9: (a) scan cards fold away while typing in Add food search, (b) grams in food details, (c) the + button stays on the right, (d) empty Progress hides the dashed-line note and "See all entries".
import { chromium, serve, openApp, emptySeed, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ✓', m); };
const PORT = 5498; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
try {
  const p = await openApp(b, PORT, emptySeed(), { errs });
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(800);
  const addBtn = () => p.getByRole('button', { name: /^Add food to Breakfast/ });
  const x0 = (await addBtn().boundingBox()).x;
  await addBtn().tap(); await p.waitForTimeout(600);
  ok(await p.locator('#scan-cards').count() === 1, 'scan cards show when the sheet opens');
  const box = p.getByLabel('Search foods'); await box.tap(); await p.waitForTimeout(500);
  ok(await p.locator('#scan-cards').count() === 0, 'scan cards fold away when the search box is tapped');
  await box.fill('egg'); await p.waitForTimeout(500); const bb = await box.boundingBox(); ok(bb.y + bb.height < 844 - 336 - 100, 'the search box sits high on the screen (y=' + Math.round(bb.y) + ')');
  const first = p.locator('.sheet .list-item').first(); const fb = await first.boundingBox();
  ok(fb && fb.y + fb.height < 844 - 336, 'the first result sits above a 336 px keyboard (bottom ' + (fb && Math.round(fb.y + fb.height)) + ')');
  await box.fill(''); await p.locator('.sheet h2, .sheet h1').first().tap().catch(() => {}); await p.waitForTimeout(600);
  ok(await p.locator('#scan-cards').count() === 1, 'cards come back when the box is cleared and left');
  // (b) details
  await box.fill('egg'); await p.waitForTimeout(400);
  await p.getByText(/^Egg/).first().tap(); await p.waitForTimeout(500);
  const stats = await p.locator('.sheet .stat').allInnerTexts();
  ok(stats.length === 4 && /g\s*\n?protein/.test(stats[1]) && /g\s*\n?carbs/.test(stats[2]) && /g\s*\n?fat/.test(stats[3]), 'food details show grams: ' + JSON.stringify(stats));
  await p.getByRole('button', { name: 'Add to diary' }).tap(); await p.waitForTimeout(700);
  // (c) plus button
  const x1 = (await addBtn().boundingBox()).x;
  ok(Math.abs(x1 - x0) < 2, 'the + button is in the same place after one food is logged (' + Math.round(x0) + ' → ' + Math.round(x1) + ')');
  await p.screenshot({ path: '/tmp/kk9-diary.png' });
  // (d) progress
  await p.getByRole('button', { name: /^Progress/ }).last().tap(); await p.waitForTimeout(800);
  const body = await p.locator('main, #app').first().innerText();
  ok(!/dashed line is your plan/.test(body) && !/Set a weekly routine in Workouts, under Plan, to see your target/.test(body), 'no dashed-line note when there is no chart');
  ok(!/See all entries/.test(body), 'no "See all entries" with no entries');
  await p.screenshot({ path: '/tmp/kk9-progress.png' });
  await p.context().close();
} finally { await b.close(); srv.kill(); }
ok(errs.length === 0, 'no console errors ' + errs.join(' | '));
console.log(bad ? 'FAILED' : 'kk9 ok'); process.exit(bad ? 1 : 0);
