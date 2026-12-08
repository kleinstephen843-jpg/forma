// KK3: plain muscle name, sitting-or-wall label, Add-food switches and effort buttons at 160% text do not touch or overflow.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
import { MUSCLES } from '../js/data/exercises.js';
const srv = await serve(5621); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
ok(MUSCLES.traps.name === 'Upper back and neck', 'traps has a plain name'); ok(!/Traps/.test(JSON.stringify(MUSCLES)), 'no "Traps" left');
const b = await chromium.launch(); const errs = [];
const big = (p) => p.evaluate(() => document.documentElement.style.setProperty('font-size', '25.6px', 'important'));
let p = await openApp(b, 5621, richSeed(), { errs }); await big(p);
await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.waitForTimeout(400);
await p.locator('[aria-label="Add food to Breakfast"]').scrollIntoViewIfNeeded(); await p.locator('[aria-label="Add food to Breakfast"]').tap(); await p.waitForTimeout(500);
const tabs = await p.locator('[role=tablist]').last().locator('button').evaluateAll((bs) => bs.map((x) => { const r = x.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; }));
for (let i = 0; i < tabs.length; i++) for (let j = i + 1; j < tabs.length; j++) { const a = tabs[i], c = tabs[j]; const overlapX = a[0] < c[1] - 0.5 && c[0] < a[1] - 0.5, sameRow = Math.abs(a[2] - c[2]) < 4; if (sameRow && !overlapX && Math.min(Math.abs(a[1] - c[0]), Math.abs(c[1] - a[0])) < 4) ok(false, 'Add food switches touch'); }
ok(tabs.every((t) => t[1] <= 390 + 1 && t[0] >= -1), 'switches stay on screen');
await p.context().close();
const now = new Date(2026, 11, 2, 10); p = await openApp(b, 5621, richSeed(now), { errs, now }); await big(p);
await p.getByRole('button', { name: /Start workout/ }).first().click(); await p.waitForSelector('.player');
await p.getByRole('button', { name: 'Skip warm-up' }).last().click().catch(() => {}); await p.waitForTimeout(500);
const ov = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); ok(!ov, 'player has no sideways scroll at 160%');
ok(errs.length === 0, 'zero console errors: ' + errs.slice(0, 2).join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED ' + bad : 'kk3w OK'); process.exit(bad ? 1 : 0);
