// KK5 persona 84: she makes a backup file, erases everything on the same phone, then restores the file.
// Food, workouts, weights, plan, settings and a progress photo must all come back; Premium must not be carried by the file.
import { chromium, serve, richSeed, openApp, data } from './lib/seed.mjs';
import fs from 'node:fs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const PORT = Number(process.env.PORT || 5484);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed(); seed.settings = { ...seed.settings, units: 'metric', hideNumbers: true };
const p = await openApp(b, PORT, seed, { errs });
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
await p.evaluate(async (u) => { const ph = await import('/js/photos.js'); const { store } = await import('/js/store.js'); await ph.putPhoto('ph84', u); store.update((s) => { s.photos.push({ id: 'ph84', date: '2026-12-01', pose: 'front' }); }); }, PNG);
const before = await data(p);
const count = (d) => ({ diary: Object.keys(d.diary || {}).length, hist: (d.history || []).length, w: (d.weights || []).length, ph: (d.photos || []).length });
const c0 = count(before); console.log('before', JSON.stringify(c0));
await p.getByRole('button', { name: /^Profile/ }).last().tap(); await p.waitForTimeout(500);
await p.getByText('Back up & restore').first().tap(); await p.waitForTimeout(500);
const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: /Download my backup|Save my backup/ }).tap()]);
const file = '/tmp/s/p84-backup.json'; await dl.saveAs(file); await p.waitForTimeout(400);
const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
ok(raw.photoData && raw.photoData.ph84, 'backup file holds the progress photo');
ok(!JSON.stringify(raw).includes('"premium"') || !raw.settings.premium, 'no Premium token in the file');
await p.screenshot({ path: '/tmp/s/p84a.png' });
// erase everything
await p.keyboard.press('Escape'); await p.evaluate(() => window.unfold?.nav?.go?.('profile'));
await p.evaluate(async () => { const { store } = await import('/js/store.js'); store.reset(); indexedDB.deleteDatabase('unfold-photos'); });
await p.waitForTimeout(500);
const gone = await data(p); const c1 = count(gone); ok(c1.hist === 0 && c1.w === 0 && c1.ph === 0, 'erase wiped it: ' + JSON.stringify(c1));
await p.reload(); await p.waitForTimeout(900);
await p.screenshot({ path: '/tmp/s/p84b.png' });
// restore from the first screen, the way she would after erasing
await p.getByRole('button', { name: /I have a backup file/ }).tap(); await p.waitForTimeout(500);
await p.locator('input[type=file]').first().setInputFiles(file); await p.waitForTimeout(1500);
const after = await data(p); const c2 = count(after); console.log('after', JSON.stringify(c2));
ok(JSON.stringify(c2) === JSON.stringify(c0), 'food days, workouts, weights and photos all back');
ok(after.settings.units === 'metric' && after.settings.hideNumbers === true, 'her settings are back');
ok(JSON.stringify(after.plan) === JSON.stringify(before.plan), 'plan is back');
const photoBack = await p.evaluate(async () => (await (await import('/js/photos.js')).getPhoto('ph84')) || null);
ok(photoBack === PNG, 'the photo picture itself is back');
await p.screenshot({ path: '/tmp/s/p84c.png' });
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona84 ok'); process.exit(bad ? 1 : 0);
