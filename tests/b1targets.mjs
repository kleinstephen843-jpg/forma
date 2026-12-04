// QA B1 follow-up: Nutrition touch targets (water glasses, date button, "Save as a meal") are at least 48px tall.
import { chromium, serve, richSeed, openApp } from './lib/seed.mjs';
const srv = await serve(5417); const b = await chromium.launch(); let bad = 0; const errs = [];
for (const width of [320, 390, 430]) {
  const p = await openApp(b, 5417, richSeed(), { width, errs });
  await p.getByRole('button', { name: /Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  const sizes = await p.evaluate(() => [...document.querySelectorAll('.glass, .date-btn, #app .link')].filter((e) => e.offsetParent).map((e) => [e.className, e.getBoundingClientRect().height]));
  if (!sizes.length) { bad++; console.log('FAIL no targets found'); }
  for (const [c, h] of sizes) if (h < 47.5) { bad++; console.log('FAIL', width, c, h); }
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) { bad++; console.log('FAIL sideways', width); }
}
if (errs.length) { bad++; console.log('FAIL console', errs); }
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'b1targets OK'); process.exit(bad ? 1 : 0);
