// X1: the whole sign-up quiz on small phones (375x667, 320x568) at 100% and 160% text, light and dark, with the shared big-text check.
import { chromium, serve, IOS_UA } from './lib/seed.mjs';
import { bigCheck } from './lib/bigcheck.mjs';
const PORT = 5611, ORIGIN = `http://127.0.0.1:${PORT}`;
const srv = await serve(PORT); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const OUT = process.env.SHOTS || '';
for (const [W, H] of [[375, 667], [320, 568]]) for (const scale of [1, 1.6]) for (const scheme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, userAgent: IOS_UA, serviceWorkers: 'block', colorScheme: scheme });
  await ctx.route(/workers\.dev/, (r) => r.fulfill({ status: 503, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); p.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.message)); p.setDefaultTimeout(8000);
  let n = 0; const sfx = `${W}x${H} ${scheme} ${scale}`;
  const look = async (name) => {
    await p.waitForTimeout(350); n++; const r = await bigCheck(p);
    for (const m of r.bad.filter((x) => !(W === 320 && /split across lines/.test(x)))) ok(false, `step ${n} ${name} ${sfx}: ${m}`); ok(!r.side, `step ${n} ${name} ${sfx}: no sideways scroll`);
    // the main action must stay reachable: visible, or reachable by scrolling the page
    const main = p.getByRole('button', { name: /Continue|Skip this one|Start using Kindstart|Get started/ }).first();
    if (await main.count()) { await main.scrollIntoViewIfNeeded(); const bb = await main.boundingBox(); const tb = await p.evaluate(() => { const t = document.querySelector('nav.tabbar'); return t ? t.getBoundingClientRect().top : innerHeight; }); ok(bb && bb.y >= 0 && bb.y + bb.height <= H + 1 && bb.height >= 44, `step ${n} ${name} ${sfx}: main button reachable (${bb && Math.round(bb.y)},${bb && Math.round(bb.height)})`); }
    if (OUT) await p.screenshot({ path: `${OUT}/q-${W}-${n}-${scheme}-${scale}.png` });
  };
  const cont = async () => { await p.getByRole('button', { name: /Continue/ }).scrollIntoViewIfNeeded(); await p.getByRole('button', { name: /Continue/ }).click(); };
  await p.goto(ORIGIN + '/'); await p.getByText(/check with your doctor/i).waitFor(); await p.addStyleTag({ content: `html{font-size:${scale * 100}%}` });
  await look('welcome');
  await p.getByRole('button', { name: /Get started/ }).click(); await p.getByPlaceholder('Your first name').fill('Anna'); await look('name'); await cont();
  await p.getByLabel('Age').fill('55'); await look('age'); await cont();
  await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('5'); await p.getByLabel('Weight').fill('150'); await look('body'); await cont();
  await look('step 4'); await p.getByRole('button', { name: /Feel healthier/ }).first().click(); await cont();
  await p.getByText('What do you want most?').waitFor(); await p.getByRole('button', { name: /Joints and balance/ }).click(); await look('goal'); await cont();
  await look('step 6'); await p.getByRole('button', { name: /Skip this one/ }).click();
  await p.getByText('Anything we should go easy on?').waitFor(); await look('easy'); await cont();
  await p.getByText('Your fitness experience').waitFor(); await look('experience'); await p.getByRole('button', { name: /Skip this one/ }).click();
  await look('step 9'); await p.getByRole('button', { name: /Skip this one/ }).click();
  for (let i = 0; i < 3; i++) { await look('step ' + (10 + i)); await cont(); }
  await p.getByText(/Your plan is ready/).waitFor(); await look('plan');
  await ctx.close();
}
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.close?.(); console.log(bad ? bad + ' FAILED' : 'quizsmall OK'); process.exit(bad ? 1 : 0);
