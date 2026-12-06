// App Store screenshots (P2). Makes the six screens Apple wants from the REAL app with MADE-UP demo data (never a real person's).
// Run: node tools/store-shots.mjs [outdir]   Default outdir: launch/screenshots/
// Size: 1179 x 2556 (iPhone Dynamic Island class, "medium") = a 393 x 852 page at 3x. Light mode. Status bar: none is drawn (Apple adds a clean one only in
// simulator shots; these are plain page shots, so the top of each image is the app's own header).
// Nothing is sent anywhere: the AI scan result is a fake, the worker address is answered locally with an empty reply.
import fs from 'node:fs'; import path from 'node:path';
import { chromium, serve, richSeed, openApp, ds, NOW } from '../tests/lib/seed.mjs';
const OUT = process.argv[2] || 'launch/screenshots'; fs.mkdirSync(OUT, { recursive: true });
const PORT = 5611; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const seed = richSeed();
seed.profile.name = 'Anna'; seed.profile.trouble = [];
seed.streak = { current: 12, best: 12, lastDay: ds(0), startedOn: ds(11) };
seed.settings.planCardHidden = true;
// a made-up scanned dinner for today (marked as an estimate, like the real scan does)
seed.diary[ds(0)].dinner = [
  { id: 'ds1', name: 'Grilled chicken', serving: '1 palm', qty: 1, calories: 200, protein: 35, carbs: 0, fat: 5, source: 'ai-photo', estimated: true },
  { id: 'ds2', name: 'White rice', serving: '1 cup', qty: 1, calories: 210, protein: 4, carbs: 45, fat: 0.4, source: 'ai-photo', estimated: true }];
process.env.FORMA_BROWSER = 'webkit'; // (only makes the shared helper answer the worker address locally; the browser is still Chromium)
const p = await openApp(b, PORT, seed, { errs, width: 393, height: 852, scale: 3 });
const wait = (ms = 700) => p.waitForTimeout(ms);
const tab = async (n) => { await p.getByRole('button', { name: new RegExp('^' + n) }).last().tap(); await wait(800); };
const shot = async (n) => { await p.evaluate(() => { document.activeElement?.blur?.(); }); await p.screenshot({ path: path.join(OUT, n + '.png') }); console.log('wrote', n); };
// 1 Home with the streak
await shot('1-home');
// 2 tap-the-body workout builder
await tab('Workouts'); await shot('2-build-workout');
// 3 a workout with its cartoon demo: start the saved routine
await p.getByText('My workouts', { exact: true }).first().tap(); await wait();
await p.getByRole('button', { name: /^Start/ }).first().tap(); await wait(900);
await p.getByText('Skip warm-up', { exact: true }).tap(); await wait(1200); await shot('3-workout');
// 4 the food diary with a scanned meal
await p.getByRole('button', { name: 'End workout' }).tap(); await wait(500); await p.getByRole('button', { name: 'Discard workout' }).tap(); await wait(900); await wait(3500); await tab('Nutrition'); await p.getByText('White rice').first().scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, 330)); await wait(600); await shot('4-food-diary');
// 5 a recipe with its video
await p.getByText('Meal ideas').first().tap(); await wait(900);
await p.getByRole('button', { name: /^How to make/ }).first().tap(); await wait(1000); await shot('5-recipe');
// 6 Progress
await p.reload(); await wait(900); await tab('Progress'); await wait(5500); await shot('6-progress');
console.log(errs.length ? 'console errors: ' + errs.join(' | ') : 'no console errors');
await b.close(); srv.kill(); process.exit(errs.length ? 1 : 0);
