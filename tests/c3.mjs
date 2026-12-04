// C3: every cartoon demo draws cleanly (no NaN, no errors) at start, middle and end, and a contact sheet is saved for a human to look at.
import { chromium, serve } from './lib/seed.mjs';
const PORT = 5493; const server = await serve(PORT); let bad = 0;
const out = process.env.SHEET_DIR || '/tmp';
try {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto(`http://localhost:${PORT}/index.html`);
  const r = await p.evaluate(async () => {
    const { DEMOS } = await import('/js/demo_poses.js');
    const { buildRig, poseAt } = await import('/js/demos.js');
    document.body.innerHTML = '<div id="sheet" style="display:grid;grid-template-columns:repeat(6,190px);gap:4px;background:#fff;padding:4px"></div>';
    const host = document.getElementById('sheet'); const ids = Object.keys(DEMOS); const nan = [];
    for (const id of ids) for (const t of [0, 0.25, 0.5, 0.75]) {
      const NS = 'http://www.w3.org/2000/svg'; const s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', DEMOS[id].vb || '0 0 200 130'); s.setAttribute('style', 'width:190px;height:123px;background:#FBF6F1');
      host.appendChild(s); buildRig(s, DEMOS[id])(poseAt(DEMOS[id].frames, t));
      if (/NaN|Infinity/.test(s.innerHTML)) nan.push(id + '@' + t);
    }
    return { count: ids.length, nan };
  });
  if (r.count < 67) { bad++; console.log('FAIL only', r.count, 'demos'); }
  if (r.nan.length) { bad++; console.log('FAIL NaN in', r.nan.slice(0, 5)); }
  if (errs.length) { bad++; console.log('FAIL errors', errs); }
  const el = await p.$('#sheet'); const box = await el.boundingBox(); const pages = Math.ceil(box.height / 900);
  for (let i = 0; i < pages; i++) await p.screenshot({ path: `${out}/c3-sheet-${i}.png`, clip: { x: 0, y: i * 900, width: 1200, height: Math.min(900, box.height - i * 900) }, fullPage: true });
  console.log('demos', r.count, 'sheet pages', pages);
  await b.close();
} finally { server.kill(); }
process.exit(bad ? 1 : 0);
