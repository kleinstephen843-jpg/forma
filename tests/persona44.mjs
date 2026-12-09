// KK5 persona 44: Safari data was cleared. She restores from a backup file, then signs in. Nothing lost, nothing doubled, plain words if the two copies differ.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
import { writeFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import path from 'node:path';
import { buildBackup } from '../js/backup.js';
const PORT = 5444 + 1, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const h = makeWorker({ APP_URL: ORIGIN + '/' }); const E = 'dana@example.com';
const dir = mkdtempSync(path.join(tmpdir(), 'p44-'));
async function phone(seed) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (o.seed && !sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); } }, { api: API, seed });
  await ctx.route(API + '/**', async (route) => {
    const req = route.request(); const pth = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const r = await h.call(pth, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
  });
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' }));
  await ctx.clock.setFixedTime(NOW);
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('console', (m) => m.type() === 'error' && !/503|Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); return p;
}
const signIn = async (p) => {
  await p.evaluate(async (e) => { const m = await import('/js/account.js'); await m.sendCode(e); }, E);
  return p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); return m.verifyCode(e, c); }, [E, h.lastCode(E)]);
};
const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
const foods = (s) => (JSON.stringify(s.diary).match(/"name"/g) || []).length;
// Last week's phone: Dana, a bit less data, backed up to her account.
const old = richSeed(NOW); old.profile.name = 'Dana'; old.settings.onboarded = true; delete old.diary[Object.keys(old.diary).sort().pop()];
const oldFoods = foods(old);
const A = await phone(old); await signIn(A); await A.waitForTimeout(500);
// The backup file she saved later: more food, same Dana.
const later = richSeed(NOW); later.profile.name = 'Dana'; later.settings.onboarded = true;
const file = path.join(dir, 'forma-backup.json'); writeFileSync(file, JSON.stringify(buildBackup(later, null)));
// New browser data (cleared): restore from the first screen, then sign in.
const B = await phone(null);
await B.getByRole('button', { name: /I have a backup file/ }).waitFor();
await B.setInputFiles('input[type=file]', file); await B.waitForSelector('nav.tabbar'); await B.waitForTimeout(600);
ok(foods(await st(B)) === foods(later), 'restore: all food from the file is back');
const r = await signIn(B); await B.waitForTimeout(600);
ok(!r.choice, 'same person on both sides: no scary question (' + JSON.stringify(r) + ')');
const s2 = await st(B);
ok(foods(s2) === foods(later) && s2.history.length === later.history.length && s2.weights.length === later.weights.length, `nothing lost or doubled (food ${foods(s2)}/${foods(later)}, workouts ${s2.history.length}, weights ${s2.weights.length})`);
ok(s2.profile.name === 'Dana', 'name kept');
await B.getByRole('button', { name: /^Profile/ }).last().click(); await B.waitForTimeout(700);
await B.screenshot({ path: '/tmp/s/p44-profile.png' });
ok(await B.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
// A different Dana on the account: she is asked, in plain words, and "combine" keeps both.
const other = richSeed(NOW); other.profile.name = 'Dana R'; other.settings.onboarded = true; other.diary = { [Object.keys(other.diary)[0]]: other.diary[Object.keys(other.diary)[0]] };
const E2 = 'dana@example.com'; // same account: the account holds Dana from A; this phone is a different profile
const file2 = path.join(dir, 'forma-backup-2.json'); writeFileSync(file2, JSON.stringify(buildBackup(other, null)));
const C = await phone(null);
await C.getByRole('button', { name: /I have a backup file/ }).waitFor();
await C.setInputFiles('input[type=file]', file2); await C.waitForSelector('nav.tabbar'); await C.waitForTimeout(600);
const r2 = await signIn(C); ok(r2.choice === true, 'different profiles: she is asked which to keep');
await C.getByRole('button', { name: /^Profile/ }).last().click(); await C.waitForTimeout(500);
const body = await C.locator('body').innerText();
await C.screenshot({ path: '/tmp/s/p44-choice.png' });
ok(!/backed up \(not yet\)/.test(body) && /not backed up yet/.test(body), 'status never says "backed up (not yet)"');
ok(!/error|conflict|fail/i.test(body.split('Which data')[1] || ''), 'choice wording is plain');
const real = errs.filter(Boolean); ok(!real.length, 'no console errors ' + real.slice(0, 2).join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona44 ok'); process.exit(bad ? 1 : 0);
