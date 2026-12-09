// KK5 persona 72: the phone is full. Saving a progress photo ends the IndexedDB transaction with an abort (QuotaExceededError): she gets a kind message, the button comes back, nothing else is lost.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const srv = await serve(5472); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); const before = (seed.photos || []).length;
const p = await openApp(b, 5472, seed, { errs });
await p.evaluate(() => { // a full phone: the write is thrown away at commit, the way a quota failure ends
  IDBObjectStore.prototype.put = function () { this.transaction.abort(); return {}; };
});
await p.getByRole('button', { name: /Progress/ }).first().tap(); await p.waitForTimeout(600);
await p.getByText('Progress photos').scrollIntoViewIfNeeded();
await p.getByText('+ Add').last().tap(); await p.waitForTimeout(400);
await p.locator('input[type=file]').last().setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: png }); await p.waitForTimeout(800);
await p.getByRole('button', { name: /^Save photo/ }).tap(); await p.waitForTimeout(900);
ok(await p.getByText(/Couldn.t save that photo/).count() > 0, 'kind message shows');
ok(await p.getByRole('button', { name: /^Save photo/ }).count() === 1, 'Save photo button is back (not stuck on Saving…)');
await p.screenshot({ path: '/tmp/s/p72.png' });
const d = await data(p); ok((d.photos || []).length === before, 'no phantom photo in the list');
ok(errs.filter((e) => !/Failed to load resource/.test(e)).length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona72 ok'); process.exit(bad ? 1 : 0);
