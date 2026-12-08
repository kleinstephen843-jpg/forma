// KK5 persona 33: taps every button twice, quickly. Nothing may be added, saved or deleted twice.
import { chromium, serve, richSeed, openApp, ymd, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ✓', m); };
const srv = await serve(5433); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5433, richSeed(), { errs });
const st = () => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
const today = ymd(NOW);
const count = async () => { const s = await st(); const d = s.diary?.[today] || {}; return Object.values(d).flat().filter((x) => x && x.name).length; };
const go = async (t) => { await p.locator('nav.tabbar').getByText(new RegExp(t, 'i')).first().click(); await p.waitForTimeout(500); };
await go('Nutrition');
const n0 = await count();
const dlg = p.locator('[role=dialog]');
const openAdd = async () => { await p.getByRole('button', { name: /Add food to Breakfast/ }).first().click(); await p.waitForTimeout(400); };
// 1. search a food, double-tap the result, then double-tap "Add to diary": it goes in once
await openAdd(); await p.getByLabel('Search foods').fill('banana'); await p.waitForTimeout(300);
await dlg.locator('button.list-item').first().dblclick(); await p.waitForTimeout(500);
await dlg.getByRole('button', { name: /Add to diary/i }).dblclick(); await p.waitForTimeout(700);
ok((await count()) - n0 === 1, 'double-tapping Add put the banana in once (got ' + ((await count()) - n0) + ')');
ok(/Breakfast/.test(await p.innerText('#app, main')) && !/Body map/.test(await p.innerText('#app, main')), 'still on the Nutrition tab (second tap did not fall through to a tab)');
// 2. manual food: double-tap Save food
await openAdd(); await dlg.getByRole('tab', { name: 'Manual' }).click();
await dlg.getByLabel('Food name').fill('Test soup'); await dlg.getByLabel('Calories').fill('100');
await dlg.getByRole('button', { name: 'Save food' }).dblclick(); await p.waitForTimeout(700);
ok((await count()) - n0 === 2, 'double-tapping Save food added one meal item (got ' + ((await count()) - n0) + ')');
const s2 = await st(); ok((s2.myFoods || []).filter((f) => f.name === 'Test soup').length === 1, 'and one My food');
// 3. water: two quick taps = two glasses
const wk = (s) => JSON.stringify(s.water);
const w0 = (await st()).water; const before = Object.values(w0 || {}).reduce((t, v) => t + (+v || 0), 0);
await p.getByRole('button', { name: 'Add a glass of water' }).dblclick(); await p.waitForTimeout(500);
const after = Object.values((await st()).water || {}).reduce((t, v) => t + (+v || 0), 0);
ok(after - before === 2, 'double tap on water adds exactly two glasses (got ' + (after - before) + ')');
await b.close(); srv.kill(); ok(!errs.length, 'no console errors ' + errs.slice(0, 2).join('|'));
console.log(bad ? 'FAILED' : 'persona33 ok'); process.exit(bad ? 1 : 0);
