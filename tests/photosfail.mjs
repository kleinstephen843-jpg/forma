// Blocked or corrupted photo storage ('unfold-photos' IndexedDB): Progress still works, photo tiles show a friendly note, saving a new photo shows a kind message, zero console errors. Run: node tests/photosfail.mjs (SHOTS=dir)
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = spawn('python3', ['-m', 'http.server', '5200', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const b = await chromium.launch();
const today = new Date().toLocaleDateString('en-CA');
const state = { version: 1, profile: { name: 'Test', sex: 'female', age: 57, heightCm: 163, weightKg: 68, units: 'imperial', goal: 'tone', activity: 'light', equipment: ['none'], workoutDays: [], diet: 'any', trouble: [], minutes: 30, createdAt: Date.now() - 9 * 864e5 },
  photos: [{ id: 'p1', date: today, note: '' }, { id: 'p2', date: today, note: 'x' }], settings: { firstMealHintHidden: true, planCardHidden: true, firstWeekHidden: true } };
// a tiny valid PNG to try saving a new photo with
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
async function run(name, initScript, canSave = false) {
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, state);
  await ctx.addInitScript(initScript);
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:5200/'); await p.waitForTimeout(700);
  ok(await p.locator('.card').count() > 0, name + ': Home loads');
  await p.getByRole('button', { name: /Progress/ }).first().click(); await p.waitForTimeout(600);
  await p.getByText('Progress photos').scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
  ok(await p.locator('.photo-grid .ph').count() === 2, name + ': two tiles');
  ok(await p.locator('.photo-grid .photo-missing').count() === 2, name + ': friendly note on both tiles, got ' + await p.locator('.photo-grid .photo-missing').count());
  ok(await p.getByText('Body weight').count() > 0, name + ': rest of Progress works');
  if (OUT) await p.screenshot({ path: path.join(OUT, `photosfail-${name}.png`) });
  if (!canSave) {
  await p.getByText('+ Add').last().click(); await p.waitForTimeout(400);
  await p.locator('input[type=file]').last().setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: png }); await p.waitForTimeout(800);
  const save = p.getByRole('button', { name: /^Save/ }).first();
  if (await save.count()) { await save.click(); await p.waitForTimeout(600); ok(await p.getByText(/Couldn.t save that photo/).count() > 0, name + ': kind message when saving fails'); }
  else ok(false, name + ': save button not found');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).photos.length) === 2, name + ': no phantom photo saved');
  }
  const real = errs.filter((e) => !/Failed to load resource/.test(e));
  ok(!real.length, name + ': console errors ' + real.join('|'));
  await ctx.close();
}
// 1) IndexedDB blocked entirely (private mode / policy)
await run('blocked', () => { Object.defineProperty(window, 'indexedDB', { get() { throw new DOMException('denied', 'SecurityError'); } }); });
// 2) IndexedDB open errors
await run('openerror', () => { const f = () => { const r = {}; setTimeout(() => { r.error = new DOMException('boom', 'UnknownError'); r.onerror && r.onerror(); }, 0); return r; }; IDBFactory.prototype.open = f; });
// 3) database exists but holds garbage (numbers / objects instead of image strings)
await run('garbage', () => {
  const real = IDBObjectStore.prototype.get;
  IDBObjectStore.prototype.get = function (k) { return real.call(this, k); };
  const rq = indexedDB.open('unfold-photos', 1);
  rq.onupgradeneeded = () => { const s = rq.result.createObjectStore('photos'); s.put(12345, 'p1'); s.put({ nope: true }, 'p2'); };
  rq.onsuccess = () => rq.result.close();
}, true);
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'photosfail ok'); process.exit(bad ? 1 : 0);
