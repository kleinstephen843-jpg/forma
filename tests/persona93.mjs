// KK5 persona 93: she taps Share my week, then Share, and cancels the share sheet. Nothing is downloaded or toasted, the sheet stays
// open so she can try again, a second try that works says "shared", and no data changes. If sharing is not allowed the picture is saved with a plain toast.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5493); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5493, richSeed(), { errs });
await p.evaluate(() => {
  window.__mode = 'abort'; window.__shares = 0; window.__dl = 0;
  navigator.canShare = () => true;
  navigator.share = () => { window.__shares++; return window.__mode === 'abort' ? Promise.reject(new DOMException('cancelled', 'AbortError')) : window.__mode === 'deny' ? Promise.reject(new DOMException('no', 'NotAllowedError')) : Promise.resolve(); };
  HTMLAnchorElement.prototype.click = function () { if (this.download) window.__dl++; };
});
const before = JSON.stringify(await data(p));
await p.getByRole('button', { name: /^Progress/ }).last().tap(); await p.waitForTimeout(600);
await p.getByRole('button', { name: 'Share my week' }).tap(); await p.waitForTimeout(700);
const go = () => p.getByRole('button', { name: 'Share', exact: true }).last();
await go().tap(); await p.waitForTimeout(700);
ok(await p.evaluate(() => window.__shares) === 1 && await p.evaluate(() => window.__dl) === 0, 'cancelled: share asked once, nothing downloaded');
ok(await p.getByText(/Saved\. You can post/).count() === 0, 'cancelled: no toast, no nagging');
ok(await p.getByLabel('Your week picture').count() === 1, 'cancelled: the sheet is still open to try again');
await p.screenshot({ path: '/tmp/s/p93a.png' });
await p.evaluate(() => { window.__mode = 'ok'; }); await go().tap(); await p.waitForTimeout(600);
ok(await p.evaluate(() => window.__shares) === 2 && await p.evaluate(() => window.__dl) === 0, 'second try shares, still no download');
await p.evaluate(() => { window.__mode = 'deny'; }); await go().tap(); await p.waitForTimeout(600);
ok(await p.evaluate(() => window.__dl) === 1, 'sharing not allowed: saved as a picture once');
ok(await p.getByText(/Saved\. You can post/).count() > 0, 'sharing not allowed: plain toast says it was saved');
const after = await data(p), bb = JSON.parse(before); const diff = Object.keys({ ...bb, ...after }).filter((k) => JSON.stringify(bb[k]) !== JSON.stringify(after[k])); console.log('  changed keys:', diff.join() || 'none');
ok(diff.every((k) => k === 'settings'), 'only settings flags change (no food, workouts, weights): ' + diff.join());
ok(!/undefined|NaN|\[object/.test(await p.locator('body').innerText()), 'no broken words');
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona93 ok'); process.exit(bad ? 1 : 0);
