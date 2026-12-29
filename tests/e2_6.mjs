// E2.6: friend codes in Profile, against the REAL worker. Hidden for Gentle and signed-out; add, cheer, remove; under-18 note; card holds no food/weight.
import { chromium, serve, richSeed, IOS_UA, NOW } from './lib/seed.mjs';
import { makeWorker } from './lib/worker-harness.mjs';
import { myCard, cleanFriendCode, friendsOn } from '../js/friends.js';
const PORT = 5499, ORIGIN = `http://127.0.0.1:${PORT}`, API = 'http://worker.test';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
// pure
ok(cleanFriendCode(' ab-cd 23 ') === 'ABCD23' && cleanFriendCode('ABCDE') === null && cleanFriendCode('ABCDE0') === null, 'code cleaning');
const st = (o = {}) => ({ profile: { track: 'lift', name: 'Dana Smith', age: 30 }, settings: {}, history: [], diary: { '2026-12-03': { breakfast: [{ name: 'eggs', calories: 300, protein: 20 }] } }, weights: [{ date: '2026-12-03', kg: 80 }], ...o });
const card = myCard(st(), NOW);
ok(card.name === 'Dana' && card.u18 === false && Object.keys(card).sort().join() === 'level,name,streak,u18,week', 'card has only name, streak, level, week, u18: ' + Object.keys(card));
ok(!JSON.stringify(card).includes('eggs') && !JSON.stringify(card).includes('80'), 'no food or weight in the card');
ok(myCard(st({ profile: { track: 'lift', age: 15 } }), NOW).u18 === true && myCard(st({ settings: { hidePoints: true } }), NOW).level === null, 'under 18 flag; hidden points send no level');
ok(friendsOn(st()) && friendsOn(st({ profile: { track: 'lockin' } })) && !friendsOn(st({ profile: { track: 'gentle' } })), 'tracks');

const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const h = makeWorker({ APP_URL: ORIGIN + '/' });
const signIn = async (h, email, ip) => { await h.call('/auth/start', { email }, { ip, origin: ORIGIN }); return (await h.call('/auth/verify', { email, code: h.lastCode(email) }, { ip, origin: ORIGIN })).body; };
const fcall = (path, body, ip) => h.call(path, body, { ip, origin: ORIGIN });
async function phone(seed) {
  const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, userAgent: IOS_UA, serviceWorkers: 'block' });
  await ctx.addInitScript((o) => { localStorage.setItem('unfold:devApi', o.api); if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o.seed)); sessionStorage.setItem('s', '1'); } }, { api: API, seed });
  await ctx.route(API + '/**', async (route) => {
    const req = route.request(); const path = new URL(req.url()).pathname;
    const cors = { 'Access-Control-Allow-Origin': ORIGIN, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    const r = await h.call(path, JSON.parse(req.postData() || '{}'), { origin: ORIGIN });
    route.fulfill({ status: r.status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(r.body) });
  });
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(900); return p;
}
const seed = (track, age) => { const s = richSeed(NOW); s.settings.onboarded = true; s.settings.sundayPlanDismissed = new Date().toISOString().slice(0, 10); s.settings.planCardHidden = true; s.profile.track = track; if (age) s.profile.age = age; return s; };
const toProfile = async (p) => { await p.click('.tabbar >> text=Profile'); await p.waitForTimeout(600); };
const login = async (p, email) => { await p.evaluate(async ([e]) => { const m = await import('/js/account.js'); await m.sendCode(e); }, [email]); await p.evaluate(async ([e, c]) => { const m = await import('/js/account.js'); await m.verifyCode(e, c); }, [email, h.lastCode(email)]); await p.waitForTimeout(600); };

{ const p = await phone(seed('lift')); await toProfile(p); ok(await p.locator('#friends-card').count() === 0, 'signed out: no Friends card'); await p.close(); }
{ const p = await phone(seed('gentle')); await login(p, 'g@example.com'); await toProfile(p); ok(await p.locator('#friends-card').count() === 0, 'Gentle: no Friends card'); await p.close(); }
{ // Ben exists on the server
  const ben = await signIn(h, 'ben@example.com', '9.9.9.1'); const bc = (await fcall('/friends/me', { session: ben.session, card: { name: 'Ben', streak: 4, level: 1, week: 2 } }, '9.9.9.1')).body.code;
  const p = await phone(seed('lift')); await login(p, 'ana@example.com'); await toProfile(p); await p.waitForSelector('#my-friend-code');
  const mine = (await p.locator('#my-friend-code').innerText()).trim(); ok(/^[A-HJ-NP-Z2-9]{6}$/.test(mine), 'my code shown: ' + mine);
  ok(await p.locator('#friends-u18').count() === 0, 'adult: no parent note');
  await p.fill('#friend-code-in', 'nope'); await p.click('#friend-add'); await p.waitForTimeout(300); ok(/6 letters or numbers/.test(await p.locator('#friends-err').innerText()), 'bad code says so');
  await p.fill('#friend-code-in', 'ZZZZZZ'); await p.click('#friend-add'); await p.waitForTimeout(700); ok(/isn.t valid/.test(await p.locator('#friends-err').innerText()), 'unknown code says so');
  await p.fill('#friend-code-in', bc.toLowerCase()); await p.click('#friend-add'); await p.waitForSelector('#friend-list .list-item');
  const row = await p.locator('#friend-list .list-item').first().innerText(); ok(/Ben/.test(row) && /4-day streak/.test(row) && /2 workouts this week/.test(row), 'friend row: ' + row.replace(/\n/g, ' | '));
  ok(!/eggs|kg|lb|photo/i.test(row), 'row shows no food, weight or photos');
  await p.click('.friend-cheer'); await p.waitForTimeout(700); ok(/Cheered/.test(await p.locator('.friend-cheer').first().innerText()) && await p.locator('.friend-cheer').first().isDisabled(), 'one cheer a day');
  const bl = (await fcall('/friends/list', { session: ben.session }, '9.9.9.2')).body; ok(bl.cheersToday === 1 && bl.friends[0].name, 'Ben got the cheer');
  await p.screenshot({ path: (process.env.SHOTS || '/tmp') + '/friends.png' }).catch(() => {});
  await p.click('.friend-remove'); await p.waitForTimeout(700); ok(await p.locator('#friend-list .list-item').count() === 0 && /No friends yet/.test(await p.locator('#friend-list').innerText()), 'removed');
  ok((await fcall('/friends/list', { session: ben.session }, '9.9.9.3')).body.friends.length === 0, 'removed on Ben’s side too');
  await p.close(); }
{ const p = await phone(seed('lockin', 16)); await login(p, 'teen@example.com'); await toProfile(p); await p.waitForSelector('#my-friend-code');
  ok(/same age group/.test(await p.locator('#friends-u18').innerText()) && /parent/.test(await p.locator('#friends-u18').innerText()), 'under 18: parent guidance shown');
  const adult = await signIn(h, 'old@example.com', '9.9.9.4'); const ac = (await fcall('/friends/me', { session: adult.session, card: { name: 'Old', u18: false } }, '9.9.9.4')).body.code;
  await p.fill('#friend-code-in', ac); await p.click('#friend-add'); await p.waitForTimeout(700); ok(/same age group/.test(await p.locator('#friends-err').innerText()), 'under 18 cannot add an adult');
  await p.close(); }
ok(errs.filter((e) => !/Failed to load resource|40\d|50\d/.test(e)).length === 0, 'no console errors ' + errs.slice(0, 2));
await b.close(); srv.kill && srv.kill();
console.log(bad ? 'FAILED' : 'e2_6 ok'); process.exit(bad ? 1 : 0);
