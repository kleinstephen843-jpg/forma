// KK5 persona 85: Bold text + Larger text together at 320 px on Progress and Profile: no sideways scroll, nothing cut off or overlapping.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const PORT = Number(process.env.PORT || 5485);
const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, PORT, richSeed(), { errs, width: 320, height: 568 });
await p.addStyleTag({ content: 'html{font-size:200% !important} *{font-weight:700 !important}' });
for (const tab of ['Progress', 'Profile']) {
  await p.getByRole('button', { name: new RegExp('^' + tab) }).last().tap(); await p.waitForTimeout(700);
  const r = await p.evaluate(() => {
    const W = document.documentElement.clientWidth; const out = [];
    document.querySelectorAll('button, a, h1, h2, h3, .row, .card, input').forEach((e) => {
      const q = e.getBoundingClientRect(); if (!q.width || !q.height) return;
      if (q.right > W + 1 || q.left < -1) out.push((e.textContent || e.className).trim().slice(0, 40) + ' @' + Math.round(q.left) + '-' + Math.round(q.right));
    });
    const cut = []; document.querySelectorAll('button, .chip, .btn, h1, h2, h3').forEach((e) => { if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') cut.push((e.textContent || '').trim().slice(0, 40)); });
    const split = []; document.querySelectorAll('.section-title h2, .eyebrow').forEach((e) => { const w = e.textContent.trim().split(/\s+/); const r = document.createRange(); e.childNodes.length && r.selectNodeContents(e); const lh = parseFloat(getComputedStyle(e).lineHeight) || 20; if (w.length === 1 && e.getBoundingClientRect().height > lh * 1.6) split.push(w[0]); });
    return { split, scrollW: document.documentElement.scrollWidth, W, out: out.slice(0, 8), cut: cut.slice(0, 8) };
  });
  console.log(tab, JSON.stringify(r));
  ok(r.scrollW <= r.W + 1, tab + ': no sideways scroll');
  ok(r.out.length === 0, tab + ': nothing past the screen edge ' + r.out.join(' | '));
  ok(r.split.length === 0, tab + ': no one-word heading broken in two ' + r.split.join(','));
  ok(r.cut.length === 0, tab + ': no clipped text ' + r.cut.join(' | '));
  await p.evaluate(() => document.querySelector('main, #app')?.scrollTo?.(0, 0));
  await p.screenshot({ path: '/tmp/s/p85-' + tab + '.png', fullPage: true });
}
ok(errs.length === 0, 'no console errors ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona85 ok'); process.exit(bad ? 1 : 0);
