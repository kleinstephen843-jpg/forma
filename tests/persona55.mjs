// KK5 persona 55: wants to copy yesterday's food to today. One tap copies the whole day; on an older day the words say "the day before", not "yesterday".
import { chromium, serve, richSeed, openApp, data, NOW, ymd, ds } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const it = (name, cal) => ({ id: 'x' + name, name, serving: '1', qty: 1, calories: cal, protein: 5, carbs: 5, fat: 2, base: { calories: cal, protein: 5, carbs: 5, fat: 2 }, createdAt: 1 });
const seed = richSeed(); const e = () => ({ breakfast: [], lunch: [], dinner: [], snacks: [] });
seed.diary = { [ds(1)]: { ...e(), breakfast: [it('Oats', 300), it('Tea', 20)], lunch: [it('Soup', 250)], dinner: [it('Fish', 450)] }, [ds(3)]: { ...e(), snacks: [it('Apple', 80), it('Nuts', 160)] } };
const srv = await serve(5455); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5455, seed, { errs });
await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(600);
const btn = p.locator('#copy-whole-day'); ok(await btn.count() === 1, 'whole-day button shows on an empty day');
ok(/yesterday/.test(await btn.innerText()), 'says yesterday: ' + (await btn.innerText()).trim());
ok((await btn.boundingBox()).height >= 48, 'tap target 48px+');
await p.screenshot({ path: '/tmp/s/p55a.png' });
await btn.tap(); await p.waitForTimeout(600);
let d = await data(p); const t = d.diary[ymd(NOW)];
ok(t.breakfast.length === 2 && t.lunch.length === 1 && t.dinner.length === 1, 'every meal copied');
ok(t.breakfast[0].id !== 'xOats', 'copies get new ids');
ok(d.diary[ds(1)].breakfast.length === 2, 'yesterday untouched');
ok(await p.locator('#copy-whole-day').count() === 0, 'button gone once the day has food');
// older day: two days back, the day before it (3 days ago) has 2 snacks
for (let i = 0; i < 2; i++) { await p.getByRole('button', { name: 'Previous day' }).tap(); await p.waitForTimeout(400); }
const b2 = p.locator('#copy-whole-day'); ok(await b2.count() === 1, 'button on the older day');
ok(/the day before/.test(await b2.innerText()) && !/yesterday/.test(await b2.innerText()), 'older day says "the day before": ' + (await b2.innerText()).trim());
await p.screenshot({ path: '/tmp/s/p55b.png' });
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona55 ok'); process.exit(bad ? 1 : 0);
