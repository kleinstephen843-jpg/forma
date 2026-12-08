// KK5 persona 24: travelling across the date line. Data written in Tokyo (today = Thu 3 Dec) is opened in Los Angeles at the
// same instant, where it is still Wed 2 Dec. Entries dated "tomorrow" must not break anything: no errors, no NaN, no negative days.
import { chromium, serve, richSeed, NOW, IOS_UA } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5425); const b = await chromium.launch();
const errs = [];
const open = async (tz, seed) => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: IOS_UA, hasTouch: true, isMobile: true, serviceWorkers: 'block', timezoneId: tz });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:5425/'); await p.waitForTimeout(900); return p;
};
// NOW is built from local parts of the machine; make the seed from the date strings Tokyo would show, then open it in Los Angeles
const seed = richSeed();
const shot = process.env.SHOTS;
for (const tz of ['Asia/Tokyo', 'America/Los_Angeles', 'Pacific/Kiritimati', 'Pacific/Pago_Pago']) {
  const p = await open(tz, seed);
  for (const tab of ['Home', 'Plan', 'Nutrition', 'Progress', 'Profile']) {
    const t = p.locator('nav.tabbar').getByText(new RegExp(tab, 'i')).first();
    if (await t.count()) { await t.click(); await p.waitForTimeout(700); }
    const txt = await p.innerText('body');
    ok(txt.trim().length > 60, tz + ' ' + tab + ' blank');
    ok(!/NaN|undefined|Infinity|-\d+ days? ago|\bnull\b/.test(txt), tz + ' ' + tab + ' odd text: ' + (txt.match(/NaN|undefined|Infinity|-\d+ days? ago|\bnull\b/) || [])[0]);
    if (shot && tab === 'Home') await p.screenshot({ path: shot + '/p24-' + tz.split('/')[1] + '.png' });
  }
  await p.context().close();
}
await b.close(); srv.kill(); ok(!errs.length, 'errors ' + errs.slice(0, 3).join('|'));
console.log(bad ? bad + ' FAILED' : 'persona24 ok'); process.exit(bad ? 1 : 0);
