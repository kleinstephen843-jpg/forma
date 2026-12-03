// My foods: typed and scanned foods are kept, shown first, editable, deletable; Make this a My food. Run: node tests/myfoods.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const M = await import('../js/myfoods.js');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '5314', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const p = await ctx.newPage(); const errs = []; const bad = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
await p.addInitScript(() => { if (localStorage.getItem('unfold:v1')) return; localStorage.setItem('unfold:v1', JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [] }, myFoods: [{ name: 'Scanned granola', serving: '1 bar', calories: 190, protein: 4, carbs: 30, fat: 6, barcode: '0123456789012' }], settings: { onboarded: true, firstMealHintHidden: true } })); });
{ // pure
  let l = []; let n = 0; const mk = () => 'id' + (++n);
  l = M.addMyFood(l, { name: 'Chili', serving: '1 bowl', calories: 300, protein: 20, carbs: 30, fat: 10 }, mk);
  l = M.addMyFood(l, { name: ' chili ', serving: '1  bowl', calories: 310 }, mk);
  if (l.length !== 1 || l[0].calories !== 310) bad.push('dedupe failed ' + JSON.stringify(l));
  l = M.addMyFood(l, { name: 'X', calories: -5, protein: 'abc' }, mk);
  if (l[0].calories !== 0 || l[0].protein !== 0) bad.push('negatives/NaN not cleaned');
  l = M.updateMyFood(l, M.idOf(l[1]), { name: 'Chili 2', calories: 99999 });
  if (l[1].name !== 'Chili 2' || l[1].calories > 5000) bad.push('update failed/clamp');
  const old = [{ name: 'Old', serving: '1', calories: 10, protein: 0, carbs: 0, fat: 0 }];
  if (M.removeMyFood(old, M.idOf(old[0])).length !== 0) bad.push('cannot remove old no-id entry');
}
await p.goto('http://127.0.0.1:5314/'); await p.waitForTimeout(700);
const data = () => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
const open = async () => { await p.getByText('Nutrition', { exact: true }).last().click(); await p.waitForTimeout(300); await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(300); };
await open();
if (!(await p.getByText('My foods', { exact: true }).count())) bad.push('no My foods section for an existing scanned food');
else if ((await p.locator('#myfoods-title').evaluate((e) => e.compareDocumentPosition(document.querySelector('#recent-title') || document.body) & 4)) === 0 && (await p.locator('#recent-title').count())) bad.push('My foods not above recent');
// type by hand: gets saved
await p.getByRole('tab', { name: 'Manual' }).click();
await p.getByLabel('Food name').fill('Mom chili'); await p.getByLabel('Calories').fill('320'); await p.getByLabel('Protein').fill('22');
await p.getByRole('button', { name: 'Save food' }).click(); await p.waitForTimeout(500);
let d = await data(); if (!d.myFoods.some((f) => f.name === 'Mom chili' && f.calories === 320)) bad.push('manual food not saved to My foods');
await p.reload(); await p.waitForTimeout(700); await open();
if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
if (!(await p.getByRole('button', { name: 'Add Mom chili' }).count())) bad.push('My food missing after reload');
const first = await p.locator('#myfoods-title ~ .list-item').first().textContent();
if (!first.startsWith('Mom chili')) bad.push('newest My food not first: ' + first);
// search finds with a My food tag, first
await p.getByPlaceholder(/Search foods/).fill('chili'); await p.waitForTimeout(300);
if (!(await p.locator('.sheet .list-item').first().textContent()).includes('My food')) bad.push('search does not show My food first');
await p.getByPlaceholder(/Search foods/).fill(''); await p.waitForTimeout(200);
// edit the old no-id one
await p.getByRole('button', { name: 'Edit Scanned granola' }).click(); await p.waitForTimeout(300);
if (process.env.SHOT2) await p.screenshot({ path: process.env.SHOT2 });
await p.getByLabel('Calories').fill('200'); await p.getByRole('button', { name: 'Save changes' }).click(); await p.waitForTimeout(400);
d = await data(); if (d.myFoods.find((f) => f.name === 'Scanned granola')?.calories !== 200) bad.push('edit not saved');
// delete
await p.getByRole('button', { name: 'Edit Scanned granola' }).click(); await p.waitForTimeout(300);
await p.getByRole('button', { name: 'Delete from My foods' }).click(); await p.getByRole('button', { name: 'Yes, delete' }).click(); await p.waitForTimeout(400);
d = await data(); if (d.myFoods.some((f) => f.name === 'Scanned granola')) bad.push('delete failed');
// log a My food, then check it is in the diary
await p.getByRole('button', { name: 'Add Mom chili' }).click(); await p.waitForTimeout(300); await p.getByRole('button', { name: 'Add to diary' }).click(); await p.waitForTimeout(500);
d = await data(); if (!JSON.stringify(d.diary).includes('Mom chili')) bad.push('My food not logged');
// Make this a My food from a diary item (a database food)
await open(); await p.getByPlaceholder(/Search foods/).fill('banana'); await p.locator('.sheet .list-item').first().click(); await p.getByRole('button', { name: 'Add to diary' }).click(); await p.waitForTimeout(500);
await p.getByText(/Banana/).first().click(); await p.waitForTimeout(300);
const mk = p.getByRole('button', { name: /Make this a My food/ });
if (!(await mk.count())) bad.push('no Make this a My food button'); else { const bb = await mk.boundingBox(); if (bb.height < 48) bad.push('button small'); await mk.click(); await p.waitForTimeout(300);
  d = await data(); if (!d.myFoods.some((f) => /Banana/.test(f.name))) bad.push('Make this a My food did not save');
  if (!(await p.getByRole('button', { name: /In My foods/ }).count())) bad.push('button did not turn into In My foods'); }
errs.forEach((e) => bad.push('console ' + e)); bad.forEach((x) => console.log('FAIL', x));
await b.close(); srv.kill(); console.log(bad.length ? 'FAILED' : 'myfoods ok'); process.exit(bad.length ? 1 : 0);
