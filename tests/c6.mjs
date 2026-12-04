// C6: empty, loading and error states are drawn SVG (no emoji), skeleton exists, brand-new profile shows them all.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
const PORT = 5497; const server = await serve(PORT); let bad = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };
try {
  const b = await chromium.launch(); const errs = [];
  const p = await openApp(b, PORT, emptySeed(), { errs });
  await p.waitForTimeout(800);
  const shot = (n) => p.screenshot({ path: process.env.SHOTS ? `${process.env.SHOTS}/c6-${n}.png` : '/dev/null' }).catch(() => {});
  // Walk tabs and sheets on a fresh profile, count empties; none may contain an emoji.
  const emojiRe = /[\u{1F300}-\u{1FAFF}⭐]/u;
  async function checkEmpties(label) {
    const r = await p.evaluate(() => [...document.querySelectorAll('.empty')].map((e) => ({ svg: !!e.querySelector('svg.art'), em: e.querySelector('.em')?.textContent || '' , h: e.querySelector('svg.art')?.getBoundingClientRect().height || 0 })));
    for (const e of r) { if (!e.svg || e.h < 40) fail(label + ' empty without art'); if (emojiRe.test(e.em)) fail(label + ' emoji in empty'); }
    return r.length;
  }
  let total = 0;
  for (const tab of ['Workouts', 'Nutrition', 'Progress', 'Home']) {
    const t = p.locator('nav button, .tabbar button, .tab', { hasText: tab }).first();
    if (await t.count()) { await t.click(); await p.waitForTimeout(500); total += await checkEmpties(tab); await shot(tab); }
  }
  if (total < 1) fail('no empty states found on a brand-new profile');
  // Components exist and render
  const ok = await p.evaluate(async () => {
    const ui = await import('/js/ui.js'); const { html, render } = await import('/js/lib.js');
    const d = document.createElement('div'); document.body.appendChild(d);
    render(html`<${ui.ErrorState} action="Try again" onAction=${() => {}}>Oops<//><${ui.Skeleton} h=${20} />`, d);
    const r = { err: !!d.querySelector('.empty.err svg.art'), btn: d.querySelectorAll('.empty.err button').length, skel: !!d.querySelector('.skel') };
    d.remove(); return r;
  });
  if (!ok.err || ok.btn !== 1 || !ok.skel) fail('ErrorState/Skeleton ' + JSON.stringify(ok));
  if (errs.length) fail('console errors ' + JSON.stringify(errs));
  await b.close();
} finally { server.kill(); }
console.log(bad ? 'C6 FAILED' : 'C6 PASS'); process.exit(bad ? 1 : 0);
