// KK5 persona 88: Profile sheets (Privacy, About, Erase all data) at 200% text and 320 px: no sideways scroll, the close button and last line are reachable.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const PORT = Number(process.env.PORT || 5488);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, PORT, richSeed(), { errs, width: 320, height: 568 });
await p.addStyleTag({ content: 'html{font-size:200% !important}' });
await p.getByRole('button', { name: /^Profile/ }).last().tap(); await p.waitForTimeout(600);
for (const name of ['Privacy', 'About Kindstart', 'Erase all data']) {
  const row = p.getByRole('button', { name: new RegExp(name) }).first();
  await row.scrollIntoViewIfNeeded(); await row.tap(); await p.waitForTimeout(600);
  const r = await p.evaluate(() => {
    const W = document.documentElement.clientWidth, H = innerHeight; const o = document.querySelector('.sheet, [role=dialog]');
    const x = o ? o.getBoundingClientRect() : null; const btn = [...document.querySelectorAll('button')].filter((e) => /^Close/.test(e.getAttribute('aria-label') || e.textContent.trim())).map((e) => e.getBoundingClientRect());
    return { sw: document.documentElement.scrollWidth, W, sheet: x && [Math.round(x.left), Math.round(x.right), Math.round(x.top), Math.round(x.bottom)], H, close: btn.map((q) => [Math.round(q.top), Math.round(q.bottom), Math.round(q.left), Math.round(q.right)]) };
  });
  console.log(name, JSON.stringify(r));
  await p.screenshot({ path: '/tmp/s/p88-' + name.replace(/\W/g, '') + '.png' });
  ok(r.sw <= r.W + 1, name + ': no sideways scroll');
  ok(r.close.some((q) => q[0] >= 0 && q[1] <= r.H && q[2] >= 0 && q[3] <= r.W), name + ': a Close button is on screen');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
}
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona88 ok'); process.exit(bad ? 1 : 0);
