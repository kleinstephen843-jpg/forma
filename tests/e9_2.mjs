// E9.2: tester mode. Pure logic (schedule, share text, off without the link) plus a browser pass. Run in Chromium and WebKit.
import { readFileSync } from 'node:fs';
const mem = () => { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m }; };
const T = await import('../js/tester.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// off without the link
let st = mem();
ok(T.capture('', '2026-12-01', st) === null && Object.keys(st.m).length === 0, 'no link, no tester mode');
for (const q of ['?tester=0', '?tester=true', '?tester=', '?testers=1', '?x=tester']) ok(T.capture(q, '2026-12-01', st) === null, 'not on for ' + q);
ok(Object.keys(st.m).length === 0, 'nothing saved without the exact link');
// on with the link, once
const r = T.capture('?tester=1&src=a', '2026-12-01', st);
ok(r && r.on && r.since === '2026-12-01', 'link turns it on');
ok(T.capture('?tester=1', '2026-12-20', st).since === '2026-12-01', 'link again does not reset the start');
ok(T.read(st).since === '2026-12-01' && T.capture('', '2026-12-25', st).on, 'stays on later without the link');
// schedule: day 1 is the day it was switched on
let rec = T.read(st);
for (const [day, want] of [['2026-12-01', null], ['2026-12-06', null], ['2026-12-07', 7], ['2026-12-10', 7], ['2026-12-13', 7], ['2026-12-14', 14], ['2027-01-20', 14]]) ok(T.due(rec, day) === want, `due ${day} = ${want} (got ${T.due(rec, day)})`);
ok(T.due(null, '2026-12-07') === null && T.due(rec, 'bad') === null, 'no record or bad day: nothing due');
// answer and skip
rec = T.answer(rec, 7, { rating: 8, loved: 'The walks', annoyed: 'Too many cards', missed: 'Somewhat disappointed' }, '2026-12-07', st);
ok(T.due(rec, '2026-12-08') === null, 'answered day 7: not due again');
ok(T.due(rec, '2026-12-14') === 14, 'day 14 comes next');
rec = T.skip(rec, 14, st); ok(T.due(rec, '2026-12-15') === null, 'skipped day 14 not due');
ok(T.read(st).answers[7].rating === 8, 'answers persist');
ok(T.clean({ on: true, since: '2026-12-01', answers: { 7: { rating: 99, missed: 'x' } } }).answers[7].rating === null, 'bad rating cleaned');
ok(T.clean({ on: false, since: '2026-12-01' }) === null && T.clean({ on: true, since: 'x' }) === null, 'damaged record is off');
// share text: nothing automatic, usage only when ticked
const s = { profile: { track: 'lift', name: 'Pat' }, diary: { '2026-12-02': { breakfast: [{ name: 'Oats' }], lunch: [], dinner: [{}, {}], snacks: [] } }, history: [{ date: '2026-12-03' }, { date: '2026-12-02' }], activities: [{ date: '2026-12-04' }], weights: [{ date: '2026-12-01', kg: 80 }] };
const a = T.shareText(rec, 7, false, s, '2026-12-08'), b = T.shareText(rec, 7, true, s, '2026-12-08');
ok(/Rating \(1-10\): 8/.test(a) && /The walks/.test(a) && /Too many cards/.test(a) && /Somewhat disappointed/.test(a), 'share text has the answers');
ok(!/Usage|Days active|Track/.test(a), 'no usage unless ticked');
ok(/Days active: 3/.test(b) && /Workouts: 2/.test(b) && /Meals logged: 3/.test(b) && /Track: lift/.test(b), 'usage counts when ticked: ' + b.split('\n').slice(-4).join('|'));
ok(!/Pat|80|Oats|2026-12/.test(b.split('Usage')[1] || ''), 'usage has no name, dates, foods or weights');
// nothing sent automatically
const code = ['js/tester.js', 'js/screens/testerui.js'].map((f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8')).join('\n');
ok(!/fetch\(|XMLHttpRequest|sendBeacon|mailto:/.test(code), 'no network call or mail link in tester code');
ok(/navigator\.share/.test(code), 'uses the phone share sheet');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
ok(/\.\/js\/tester\.js/.test(sw) && /\.\/js\/screens\/testerui\.js/.test(sw), 'both files in the shell');
// browser pass
// browser pass (Chromium, or WebKit when run through run-webkit.sh)
const L = await import('./lib/seed.mjs');
const { serve, openApp, richSeed } = L;
const srv = await serve(5497); const errs = [];
const br = await L.chromium.launch();
try {
  const day8 = new Date(2026, 11, 8, 10);
  // 1. no link: never any tester card, even with day 8
  let p = await openApp(br, 5497, richSeed(day8), { now: day8, errs }); await p.waitForSelector('nav.tabbar');
  ok(await p.locator('#tester-card').count() === 0, 'no card without the link');
  ok(await p.evaluate(() => localStorage.getItem('kindstart:tester')) === null, 'nothing saved without the link');
  // 2. the link switches it on, saved on the phone; no card on day 1
  p = await openApp(br, 5497, richSeed(new Date(2026, 11, 1, 10)), { now: new Date(2026, 11, 1, 10), errs, path: '/?tester=1' }); await p.waitForSelector('nav.tabbar');
  ok(JSON.parse(await p.evaluate(() => localStorage.getItem('kindstart:tester'))).since === '2026-12-01', 'link saves tester mode');
  ok(await p.locator('#tester-card').count() === 0, 'no card on day 1');
  // 3. day 8: card, sheet, answers, share
  p = await openApp(br, 5497, richSeed(day8), { now: day8, errs });
  await p.evaluate(() => localStorage.setItem('kindstart:tester', JSON.stringify({ on: true, since: '2026-12-01', answers: {}, skipped: {} }))); await p.reload(); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => { window.__shared = null; navigator.share = async (d) => { window.__shared = d; }; });
  await p.locator('#tester-card').waitFor(); ok(/Day 7/.test(await p.locator('#tester-card').innerText()), 'day 7 card shows on day 8');
  await p.locator('#tester-open').click(); await p.locator('#tester-r9').click();
  ok(await p.locator('#tester-save').isEnabled(), 'save enabled after a rating');
  await p.locator('#tester-loved').fill('The gentle plan'); await p.locator('#tester-annoyed').fill('Too many cards'); await p.locator('#tester-m0').click(); await p.locator('#tester-save').click();
  await p.locator('#tester-saved').waitFor();
  ok(await p.evaluate(() => window.__shared) === null, 'saving shares nothing');
  await p.locator('#tester-send').click(); await p.waitForTimeout(300);
  const sh = await p.evaluate(() => window.__shared); ok(sh && /Rating \(1-10\): 9/.test(sh.text) && /The gentle plan/.test(sh.text) && !/Usage/.test(sh.text), 'send opens the share sheet with the answers, no usage');
  await p.locator('#tester-usage').check(); await p.locator('#tester-send').click(); await p.waitForTimeout(300);
  ok(/Days active: \d+/.test((await p.evaluate(() => window.__shared)).text), 'usage included when ticked');
  const saved = JSON.parse(await p.evaluate(() => localStorage.getItem('kindstart:tester')));
  ok(saved.answers[7].rating === 9 && saved.answers[7].missed === 'Very disappointed', 'answers saved on the phone');
  ok(!JSON.stringify(await L.data(p)).includes('The gentle plan'), 'answers are not in the app data (never synced)');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok(await p.locator('#tester-card').count() === 0, 'card gone after answering');
  await p.screenshot({ path: '/tmp/e92-home.png' });
  ok(!errs.filter((e) => !/503|workers\.dev|CORS|Failed to load/.test(e)).length, 'no console errors: ' + errs.join('|'));
} finally { await br.close(); srv.kill(); }
console.log(bad ? 'E9.2 FAIL' : 'E9.2 PASS'); process.exit(bad ? 1 : 0);
