// B6 data safety drill: the daily "last good copy", restore when the main data is unreadable,
// storage-full behaviour, erase wipes the spare copy, importing a backup twice. Run: node tests/b6.mjs
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srv = spawn('python3', ['-m', 'http.server', '5331', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const b = await chromium.launch(); const bad = []; const URL = 'http://127.0.0.1:5331/';
const mk = (extra = {}) => JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial', sex: 'f', age: 58, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: Date.now(), equipment: [] }, settings: { onboarded: true, firstMealHintHidden: true }, weights: [{ date: '2026-11-01', kg: 70 }], water: {}, ...extra });
const day = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
async function open(seed) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const page = await ctx.newPage(); const errs = [];
  page.on('console', (m) => m.type() === 'error' && !/Save failed/.test(m.text()) && errs.push(m.text())); page.on('pageerror', (e) => errs.push(e.message));
  await page.addInitScript((s) => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1'); for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, seed);
  await page.goto(URL); await page.waitForTimeout(900);
  return { ctx, page, errs };
}
const get = (page, k) => page.evaluate((k) => localStorage.getItem(k), k);
const drink = async (page) => { await page.evaluate(async () => { const { store } = await import('/js/store.js'); store.update((s) => { s.water[Object.keys(s.water)[0] || '2026-01-01'] = (Math.random() * 100) | 0; }); }); };

// 1. Rotation: first save of the day copies the earlier data; later saves leave the copy alone.
{
  const main = mk(); const { ctx, page, errs } = await open({ 'unfold:v1': main });
  await drink(page);
  const lg = JSON.parse(await get(page, 'unfold:v1:lastgood') || 'null');
  if (!lg || lg.day !== day() || lg.raw !== main) bad.push('1: copy missing or not the pre-save data');
  await drink(page); await drink(page);
  const lg2 = JSON.parse(await get(page, 'unfold:v1:lastgood'));
  if (lg2.raw !== main) bad.push('1: copy changed on a later save the same day');
  errs.forEach((e) => bad.push('1 console ' + e)); await ctx.close();
}
// 2. An older copy is rotated to today on the next day's first save.
{
  const main = mk({ marker: 'new' }); const { ctx, page } = await open({ 'unfold:v1': main, 'unfold:v1:lastgood': JSON.stringify({ day: '2020-01-01', raw: mk({ marker: 'old' }) }) });
  await drink(page);
  const lg = JSON.parse(await get(page, 'unfold:v1:lastgood'));
  if (lg.day !== day() || !lg.raw.includes('"new"')) bad.push('2: copy not rotated to today');
  await ctx.close();
}
// 3. Unreadable main + copy: restored, notice shown once, data intact.
for (const broken of ['{not json', '[1,2]', 'null', '"text"']) {
  const good = mk({ marker: 'yesterday' });
  const { ctx, page, errs } = await open({ 'unfold:v1': broken, 'unfold:v1:lastgood': JSON.stringify({ day: '2026-12-03', raw: good }) });
  { // opening the app now also counts today for the daily streak and fills in missing fields, so check that everything in the saved copy is back as it was
    let same = false; try { const m = JSON.parse(await get(page, 'unfold:v1')), g = JSON.parse(good); same = Object.keys(g).every((k) => k === 'settings' ? Object.keys(g[k]).every((j) => JSON.stringify(m[k][j]) === JSON.stringify(g[k][j])) : JSON.stringify(m[k]) === JSON.stringify(g[k])); } catch {}
    if (!same) bad.push('3: main not restored for ' + broken); }
  if (!(await page.locator('#restored-note').count())) bad.push('3: no notice for ' + broken);
  else if (broken === '{not json') {
    await page.screenshot({ path: process.env.SHOT || '/tmp/b6.png' });
    const box = await page.getByRole('button', { name: 'Got it' }).boundingBox();
    if (box.height < 47) bad.push('3: Got it too small');
    await page.getByRole('button', { name: 'Got it' }).click(); await page.waitForTimeout(200);
    if (await page.locator('#restored-note').count()) bad.push('3: notice did not close');
    await page.reload(); await page.waitForTimeout(700);
    if (await page.locator('#restored-note').count()) bad.push('3: notice came back after Got it');
  }
  errs.forEach((e) => bad.push('3 console ' + e)); await ctx.close();
}
// 4. Unreadable copy too: loads empty, no crash, no overwrite of the broken main.
{
  const { ctx, page, errs } = await open({ 'unfold:v1': '{bad', 'unfold:v1:lastgood': '{also bad' });
  if ((await get(page, 'unfold:v1')) !== '{bad') bad.push('4: broken main rewritten');
  if ((await page.evaluate(() => document.body.innerText)).length < 20) bad.push('4: blank screen');
  errs.forEach((e) => bad.push('4 console ' + e)); await ctx.close();
}
// 5. Storage full: the spare copy gives way, the main data still saves.
{
  const main = mk(); const { ctx, page } = await open({ 'unfold:v1': main, 'unfold:v1:lastgood': JSON.stringify({ day: '2020-01-01', raw: main }) });
  await page.evaluate(() => { const orig = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'unfold:v1' && this.getItem('unfold:v1:lastgood') !== null) throw new DOMException('full', 'QuotaExceededError'); if (k === 'unfold:v1:lastgood') throw new DOMException('full', 'QuotaExceededError'); return orig.call(this, k, v); }; });
  await drink(page);
  const saved = JSON.parse(await get(page, 'unfold:v1'));
  if (Object.keys(saved.water).length < 1) bad.push('5: main data not saved when storage was full');
  if (await get(page, 'unfold:v1:lastgood')) bad.push('5: spare copy kept while storage was full');
  if (await page.locator('#storage-full').count()) bad.push('5: wrongly shown storage-full warning');
  await ctx.close();
}
// 6. Truly full: even after dropping the spare copy nothing fits -> warning shows, app stays up.
{
  const { ctx, page, errs } = await open({ 'unfold:v1': mk() });
  await page.evaluate(() => { Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; });
  await drink(page); await page.waitForTimeout(300);
  if (!(await page.locator('#storage-full').count())) bad.push('6: no storage-full warning');
  errs.forEach((e) => bad.push('6 console ' + e)); await ctx.close();
}
// 7. Erase all data wipes the spare copy as well.
{
  const { ctx, page } = await open({ 'unfold:v1': mk() });
  await drink(page);
  if (!(await get(page, 'unfold:v1:lastgood'))) bad.push('7: setup: no copy');
  await page.evaluate(async () => { const { store } = await import('/js/store.js'); store.reset(); });
  if (await get(page, 'unfold:v1:lastgood')) bad.push('7: spare copy survived Erase all data');
  await page.reload(); await page.waitForTimeout(800);
  if (await get(page, 'unfold:v1:lastgood')) bad.push('7: spare copy came back after erase + reload');
  await ctx.close();
}
// 8. Reload right after a save: the save is whole (all-or-nothing), never half.
{
  const { ctx, page } = await open({ 'unfold:v1': mk() });
  for (let i = 0; i < 5; i++) { await page.evaluate(async (i) => { const { store } = await import('/js/store.js'); store.update((s) => { s.weights.push({ date: '2026-12-0' + (i + 1), kg: 70 + i }); }); }, i); await page.reload(); await page.waitForTimeout(700); }
  const n = JSON.parse(await get(page, 'unfold:v1')).weights.length;
  if (n !== 6) bad.push('8: weights after 5 save+reload cycles = ' + n);
  await ctx.close();
}
// 9. Importing the same backup twice gives the same numbers, not doubled ones.
{
  const { ctx, page } = await open({ 'unfold:v1': mk() });
  const out = await page.evaluate(async () => {
    const { store } = await import('/js/store.js'); const { parseBackup, buildBackup } = await import('/js/backup.js');
    store.update((s) => { s.weights.push({ date: '2026-12-02', kg: 69 }); s.history.push({ id: 'h1', date: '2026-12-02', name: 'x', exercises: [] }); });
    const text = JSON.stringify(buildBackup(store.get(), null)); const counts = () => [store.get().weights.length, store.get().history.length];
    store.replace(parseBackup(text).state); const a = counts(); store.replace(parseBackup(text).state); const c = counts();
    return { a, c };
  });
  if (JSON.stringify(out.a) !== JSON.stringify(out.c) || out.a[0] !== 2) bad.push('9: import twice changed counts ' + JSON.stringify(out));
  await ctx.close();
}
await b.close(); srv.kill(); bad.forEach((x) => console.log('FAIL', x)); console.log(bad.length ? 'FAILED' : 'b6 ok'); process.exit(bad.length ? 1 : 0);
