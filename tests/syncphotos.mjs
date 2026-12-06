// Phase 22 B4: photos, the app stores round-trips through sign-in on a second "phone", using the REAL worker code as the server.
import { chromium, serve, richSeed, IOS_UA, NOW, ds } from './lib/seed.mjs';
import { makeWorker, makeR2, APP } from './lib/worker-harness.mjs';
const PORT = 5464, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const R2 = makeR2(); const h = makeWorker({ APP_URL: ORIGIN + '/', PHOTOS: R2, PHOTOS_ENABLED: 'true' });
const E = 'mom@example.com';
async function phone(seed) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (o.seed && !sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); } }, { api: API, seed });
  await ctx.route(API + '/**', async (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(700);
  return { ctx, p };
}

const seed = richSeed(NOW); seed.photos = [{ id: 'photoone1', date: ds(5), note: 'week 1' }, { id: 'phototwo2', date: ds(2), note: 'week 2' }];
const URL1 = 'data:image/jpeg;base64,' + Buffer.alloc(3000, 66).toString('base64'), URL2 = 'data:image/jpeg;base64,' + Buffer.alloc(4000, 67).toString('base64');
const A = await phone(seed);
await A.p.evaluate(async ([a, b]) => { const m = await import('/js/photos.js'); await m.putPhoto('photoone1', a); await m.putPhoto('phototwo2', b); }, [URL1, URL2]);
await A.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
await A.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
await A.p.waitForTimeout(1500);
ok([...R2._m.keys()].length === 2, 'both photos uploaded to the account: ' + [...R2._m.keys()].length);
ok(await A.p.evaluate(() => import('/js/account.js').then((m) => m.account().photos === true)), 'account card knows photos are backed up');
// Phone B: new phone, gets data and pictures
const B = await phone(null);
await B.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
await B.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); return await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
await B.p.waitForTimeout(1500);
const got = await B.p.evaluate(async () => { const m = await import('/js/photos.js'); return [await m.getPhoto('photoone1'), await m.getPhoto('phototwo2')]; });
ok(got[0] === URL1 && got[1] === URL2, 'phone B has both pictures, byte for byte');
// Delete on B: queued, sent at next sync, gone from the account; A's list shrinks via synced data
await B.p.evaluate(async () => { const ph = await import('/js/photos.js'); const ps = await import('/js/photosync.js'); const { store } = await import('/js/store.js');
  await ph.delPhoto('photoone1'); ps.queuePhotoDelete('photoone1'); store.update((s) => { s.photos = s.photos.filter((x) => x.id !== 'photoone1'); }); });
await B.p.evaluate(async () => { const m = await import('/js/account.js'); await m.syncNow({ quiet: false }); await m.syncPhotosNow(); });
await B.p.waitForTimeout(800);
ok([...R2._m.keys()].length === 1 && [...R2._m.keys()][0].endsWith('phototwo2'), 'deleted photo is gone from the account too');
// A new photo added on A after sign-in goes up at the next sync
await A.p.evaluate(async (u) => { const ph = await import('/js/photos.js'); const { store } = await import('/js/store.js'); await ph.putPhoto('photothree', u); store.update((s) => { s.photos.push({ id: 'photothree', date: '2026-12-03', note: '' }); }); const m = await import('/js/account.js'); await m.syncNow({ quiet: false }); await m.syncPhotosNow(); }, URL1);
await A.p.waitForTimeout(800);
ok([...R2._m.keys()].some((k) => k.endsWith('photothree')), 'a new photo is backed up');
ok(![...R2._m.keys()].some((k) => k.endsWith('photoone1')), 'phone A did not bring the deleted photo back');
// Photo backup off on the server: nothing is sent, no errors
h.env.PHOTOS_ENABLED = 'false';
const before = R2._m.size;
const C = await phone({ ...seed, photos: [{ id: 'photofour4', date: ds(1), note: '' }] });
await C.p.evaluate(async (u) => { const m = await import('/js/photos.js'); await m.putPhoto('photofour4', u); }, URL2);
await C.p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
await C.p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); return await m.verifyCode(e, c); }, [E, h.lastCode(E)]);
await C.p.waitForTimeout(800);
ok(R2._m.size === before, 'with the server switch off, no photo is uploaded');
ok(await C.p.evaluate(() => import('/js/account.js').then((m) => !m.account().photos)), 'and the app keeps saying photos stay on the phone');
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline|404|photos_off/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'syncphotos OK'); process.exit(bad ? 1 : 0);
