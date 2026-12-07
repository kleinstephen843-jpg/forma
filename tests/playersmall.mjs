// AA3: the workout player on a 320x568 phone at 160% text: Complete set, Finish and the other buttons stay reachable and at least 48 px tall.
import { chromium, serve, IOS_UA } from './lib/seed.mjs';
import { bigCheck } from './lib/bigcheck.mjs';
const PORT = 5598, ORIGIN = `http://127.0.0.1:${PORT}`; const NOW = new Date(2026, 11, 9, 10);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
const seed = { version: 1, profile: { name: 'Sam', units: 'imperial', sex: 'f', age: 40, heightCm: 165, weightKg: 70, goal: 'maintain', activity: 'light', createdAt: NOW.getTime(), equipment: [] }, settings: { onboarded: true, firstMealHintHidden: true } };
for (const scheme of ['light', 'dark']) for (const scale of [1.6, 2]) {
  const ctx = await b.newContext({ viewport: { width: 320, height: 568 }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: scheme });
  await ctx.clock.setFixedTime(NOW);
  await ctx.addInitScript((o) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('s', '1'); } }, seed);
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":false,"status":"none"}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(ORIGIN + '/'); await p.waitForTimeout(700);
  await p.addStyleTag({ content: `html{font-size:${scale * 100}%}` });
  const tag = `${scheme} ${scale}`;
  await p.getByRole('button', { name: /Try a 5-minute stretch/ }).click(); await p.waitForTimeout(700);
  { const g = p.getByText('Got it', { exact: true }); if (await g.count()) await g.first().click({ timeout: 3000 }).catch(() => {}); }
  await p.waitForTimeout(300);
  const r = await bigCheck(p); for (const m of r.bad) ok(false, `${tag}: ${m}`); ok(!r.side, tag + ': no sideways scroll');
  if (OUT) await p.screenshot({ path: `${OUT}/player-${scheme}-${scale}.png` });
  for (const name of ['Complete set', 'Finish']) {
    const btn = p.getByRole('button', { name }).first(); ok(await btn.count(), `${tag}: "${name}" exists`); if (!(await btn.count())) continue;
    await btn.scrollIntoViewIfNeeded(); const bb = await btn.boundingBox();
    ok(bb && bb.height >= 47.5, `${tag}: "${name}" is ${bb?.height}px tall`);
    ok(bb && bb.y >= 0 && bb.y + bb.height <= 568 && bb.x >= 0 && bb.x + bb.width <= 320, `${tag}: "${name}" fits the screen after scrolling (${JSON.stringify(bb)})`);
    const hit = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? !!e.closest('nav.tabbar') : false; }, [bb.x + bb.width / 2, bb.y + bb.height / 2]);
    ok(!hit, `${tag}: "${name}" is not behind the tab bar`);
  }
  await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(600);
  const r2 = await bigCheck(p); for (const m of r2.bad) ok(false, `${tag} after set: ${m}`); ok(!r2.side, tag + ' after set: no sideways scroll');
  { const w = await p.evaluate(() => { const e = document.querySelector('.ring-label > div'); if (!e) return null; const rg = document.createRange(); rg.selectNodeContents(e); return rg.getBoundingClientRect().width; }); ok(w !== null && w < 220 * 0.8, `${tag}: rest clock fits inside its ring (${w}px)`); }
  if (OUT) await p.screenshot({ path: `${OUT}/player-rest-${scheme}-${scale}.png` });
  await ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'playersmall OK'); process.exit(bad ? 1 : 0);
