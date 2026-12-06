// LB1: the open cosmetic QA rows, one check per row as each is fixed.
// Row 4: on Home, a protein total of 0 is drawn in the normal ink colour (a zero is never red; see DESIGN.md), and a real number keeps the protein colour.
import { chromium, serve, openApp, emptySeed, richSeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5472); const b = await chromium.launch(); const errs = [];
for (const dark of [false, true]) {
  const read = async (seed) => {
    const p = await openApp(b, 5472, seed, { errs, dark });
    const r = await p.evaluate(() => { const el = document.querySelector('#home-protein'); const ink = getComputedStyle(el.parentElement.parentElement.querySelector('b')).color; return { text: el.textContent, color: getComputedStyle(el).color, ink }; });
    await p.context().close(); return r;
  };
  const zero = await read(emptySeed());
  ok(zero.text === '0g' && zero.color === zero.ink, `row 4 (${dark ? 'dark' : 'light'}): 0g protein is plain ink, got ${zero.color} vs ${zero.ink}`);
  const some = await read(richSeed());
  ok(some.text !== '0g' && some.color !== some.ink, `row 4 (${dark ? 'dark' : 'light'}): eaten protein keeps its colour (${some.text})`);
}
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'lb1 OK'); process.exit(bad ? 1 : 0);
