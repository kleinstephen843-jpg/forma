// QA A3: find-ability. "Log a walk" and "Past workouts" are reachable from the first Workouts screen (2 taps).
import fs from 'node:fs'; import path from 'node:path';
import { chromium, serve, richSeed, emptySeed, openApp, data } from './lib/seed.mjs';
const OUT = process.env.SHOTS; if (OUT) fs.mkdirSync(OUT, { recursive: true });
const srv = await serve(5413); const b = await chromium.launch(); const errs = []; let bad = 0;
const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const tab = async (p, n) => { await p.getByRole('button', { name: new RegExp(n) }).last().tap(); await p.waitForTimeout(450); };
for (const [label, seed] of [['rich', richSeed()], ['empty', emptySeed()]]) {
  const p = await openApp(b, 5413, seed, { errs });
  await tab(p, 'Workouts'); // tap 1
  if (OUT) await p.screenshot({ path: path.join(OUT, `a3-${label}-workouts.png`) });
  const w = await p.locator('#quick-walk').boundingBox(); ok(w && w.height >= 48, label + ' walk button >= 48px');
  ok(await p.locator('#quick-past').count() === 1, label + ' past workouts button');
  await p.locator('#quick-walk').tap(); await p.waitForTimeout(450); // tap 2
  ok(await p.getByText(/Log a walk|Other activity|activity/i).count() > 0, label + ' walk sheet opens');
  if (OUT) await p.screenshot({ path: path.join(OUT, `a3-${label}-walk.png`) });
  await p.getByRole('button', { name: /Close|Cancel/i }).first().tap().catch(() => {}); await p.waitForTimeout(300);
  await p.keyboard.press('Escape');
  if (!(await p.locator('#quick-past').isVisible())) await p.reload();
  await tab(p, 'Workouts'); await p.locator('#quick-past').tap(); await p.waitForTimeout(700);
  ok(await p.locator('#past-workouts').isVisible(), label + ' Past workouts section shown');
  ok(await p.getByRole('heading', { name: 'Past workouts' }).count() === 1, label + ' heading text');
  const y = await p.locator('#past-workouts').boundingBox(); ok(y && y.y >= -1 && y.y < 844, label + ' heading is on screen, y=' + y?.y); // on an empty profile it is the last thing, so it cannot reach the top
  if (OUT) await p.screenshot({ path: path.join(OUT, `a3-${label}-past.png`) });
  ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), label + ' no sideways scroll');
}
ok(errs.length === 0, 'console errors: ' + errs.join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'a3 OK'); process.exit(bad ? 1 : 0);
