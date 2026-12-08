// KK5 persona 34: rotates the phone while a sheet is open. The sheet must stay on screen, keep what she typed, scroll, and keep its Close button reachable.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ✓', m); };
const srv = await serve(5434); const b = await chromium.launch(); const errs = [];
const p = await openApp(b, 5434, richSeed(), { errs });
const go = async (t) => { await p.locator('nav.tabbar').getByText(new RegExp(t, 'i')).first().click(); await p.waitForTimeout(500); };
const geom = () => p.evaluate(() => { const d = document.querySelector('[role=dialog]'); if (!d) return null; const q = d.getBoundingClientRect(); const c = [...d.querySelectorAll('button')].find((x) => /close/i.test(x.getAttribute('aria-label') || x.textContent)); const cr = c && c.getBoundingClientRect(); return { top: q.top, bottom: q.bottom, vh: innerHeight, val: d.querySelector('input')?.value, closeIn: !!cr && cr.top >= 0 && cr.bottom <= innerHeight, scrolls: d.scrollHeight > d.clientHeight || [...d.querySelectorAll('*')].some((e) => e.scrollHeight > e.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(e).overflowY)), sx: document.documentElement.scrollWidth > innerWidth }; });
const rotate = async (name, typed) => {
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(500);
  const g = await geom(); ok(g && g.bottom <= g.vh + 1 && g.top >= 0, name + ': sheet fits the sideways screen'); ok(g && g.closeIn, name + ': Close still on screen sideways'); ok(g && !g.sx, name + ': no sideways scroll'); ok(g && g.scrolls, name + ': long sheet scrolls');
  if (typed) ok(g.val === typed, name + ': typed text kept sideways');
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500);
  const h = await geom(); ok(h && h.bottom <= h.vh + 1 && h.closeIn, name + ': back upright, sheet fits'); if (typed) ok(h.val === typed, name + ': typed text kept upright');
};
await go('Nutrition');
await p.getByRole('button', { name: /Add food to Breakfast/ }).first().click(); await p.waitForTimeout(500);
await p.getByLabel('Search foods').fill('banana'); await p.waitForTimeout(300);
await rotate('Add food', 'banana');
await p.keyboard.press('Escape'); await p.waitForTimeout(500);
ok(!(await geom()), 'Add food closes after rotating');
await go('Home');
const w = p.getByText('Log weight', { exact: true }).first();
await w.click(); await p.waitForTimeout(500); ok(!!(await geom()), 'weight sheet opened'); await rotate('Weight', null);
ok(!errs.length, 'no console errors ' + errs.slice(0, 2).join('|'));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'persona34 ok'); process.exit(bad ? 1 : 0);
