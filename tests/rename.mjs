// KK11: the app is called Kindstart. Nothing a person can read says FORMA or Falwyna (except the one "new name" card), saved data and old backups still work, the new-name card shows once to existing users only.
import fs from 'node:fs'; import path from 'node:path';
import { chromium, serve, openApp, richSeed, data, ROOT } from './lib/seed.mjs';
import { parseBackup } from '../js/backup.js';
const PORT = 5491; const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// 1. No "FORMA" in anything readable (identifiers like FORMA_KV and the history logs are exempt; the new-name card names the old name on purpose).
const readable = [];
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', '.git', 'tests', 'media'].includes(f.name)) continue; const q = path.join(d, f.name); if (f.isDirectory()) walk(q); else if (/\.(js|mjs|html|webmanifest|css|json|md|txt|py|ps1)$/.test(f.name) && !/^(LOOP_LOG|NICK_LOG|NICK_PROMPT|ROADMAP|QA)\.md$/.test(f.name) && !/package-lock/.test(f.name)) readable.push(q); } };
walk(ROOT);
const hits = [];
for (const f of readable) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if ((/FORMA(?![_A-Za-z])/.test(l) || /Falwyna/i.test(l)) && !/was FORMA \/ Falwyna/.test(l)) hits.push(`${path.relative(ROOT, f)}:${i + 1}`); });
ok(!hits.length, 'old name FORMA/Falwyna still in readable text: ' + hits.slice(0, 8).join(', '));
const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
ok(/^Kindstart/.test(man.name) && man.short_name === 'Kindstart', 'manifest name and short_name');
ok(/<title>Kindstart<\/title>/.test(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')), 'page title');
// never-change list still intact
ok(/'unfold:v1'/.test(fs.readFileSync(path.join(ROOT, 'js/store.js'), 'utf8')), 'storage key unchanged');
ok(/forma-v\d+/.test(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8')), 'cache prefix unchanged');
// 2. An old backup (saved when the app was FORMA) still restores exactly.
const old = JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial' }, weights: [{ date: '2026-11-01', kg: 70 }], diary: {}, history: [], exportedAt: '2026-11-02T00:00:00.000Z' });
const r = parseBackup(old); ok(r.state.profile.name === 'Mom' && r.state.weights.length === 1, 'old backup parses');
let threw = false; try { parseBackup('{"hello":1}'); } catch (e) { threw = /Kindstart backup/.test(e.message); } ok(threw, 'a non-backup file is refused');
// 3. Existing user: data saved before the rename is all there, one card, shown once.
const seed = richSeed(); delete seed.settings.nameSeen; const before = JSON.stringify({ w: seed.weights, h: seed.history, d: seed.diary });
const p = await openApp(b, PORT, seed, { errs });
await p.waitForSelector('nav.tabbar'); await p.evaluate(() => window.unfold.nav.go('home')); await p.waitForTimeout(500);
const t = await p.locator('.screen').first().innerText();
ok(/Our name is now Kindstart\. Everything you saved is still here\./.test(t), 'existing user sees the new-name card');
const after = await data(p); ok(JSON.stringify({ w: after.weights, h: after.history, d: after.diary }) === before, 'saved data is unchanged');
await p.locator('#rename-note').getByRole('button', { name: 'OK' }).click(); await p.waitForTimeout(300);
ok(!/new name/.test(await p.locator('.screen').first().innerText()), 'OK hides the card');
await p.reload(); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(500); await p.evaluate(() => window.unfold.nav.go('home')); await p.waitForTimeout(400);
ok(!/new name/.test(await p.locator('.screen').first().innerText()), 'never shown twice');
await p.context().close();
// 3b. A store from the Falwyna days (renameSeen true) and one from the FORMA days (no markers) each see exactly ONE card; an old Falwyna-era backup restores and then shows it once.
for (const [label, mut] of [['Falwyna-era', (d) => { d.settings.renameSeen = true; delete d.settings.nameSeen; }], ['FORMA-era', (d) => { delete d.settings.renameSeen; delete d.settings.nameSeen; }]]) {
  const sd = richSeed(); mut(sd); const pp = await openApp(b, PORT, sd, { errs });
  await pp.waitForSelector('nav.tabbar'); await pp.evaluate(() => window.unfold.nav.go('home')); await pp.waitForTimeout(500);
  const tt = await pp.locator('.screen').first().innerText();
  ok((tt.match(/Our name is now Kindstart/g) || []).length === 1 && !/Falwyna|FORMA/.test(tt), label + ': exactly one name card, no old name');
  await pp.locator('#rename-note').getByRole('button', { name: 'OK' }).click(); await pp.waitForTimeout(300);
  ok((await data(pp)).settings.nameSeen === 'Kindstart', label + ': marker saved'); await pp.context().close();
}
const fb = JSON.stringify({ version: 1, profile: { name: 'Mom', units: 'imperial' }, settings: { renameSeen: true }, weights: [{ date: '2026-12-01', kg: 71 }], diary: {}, history: [], exportedAt: '2026-12-02T00:00:00.000Z' });
const rf = parseBackup(fb); ok(rf.state.profile.name === 'Mom' && rf.state.weights.length === 1 && rf.state.settings.nameSeen !== 'Kindstart', 'Falwyna-era backup parses and still owes the card');
// 4. Brand-new user never sees it.
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const q = await ctx.newPage(); q.on('console', (m) => m.type() === 'error' && !/503|Failed to load|workers\.dev|CORS/.test(m.text()) && errs.push(m.text()));
await q.goto(`http://127.0.0.1:${PORT}/`); await q.waitForTimeout(900);
ok(/Welcome to Kindstart/.test(await q.locator('body').innerText()), 'first screen says Welcome to Kindstart');
await q.getByRole('button', { name: /Skip setup, show me around/ }).click(); await q.waitForSelector('nav.tabbar'); await q.waitForTimeout(500);
ok(!/new name/.test(await q.locator('.screen').first().innerText()), 'new user never sees the new-name card');
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'rename ok'); process.exit(bad ? 1 : 0);
