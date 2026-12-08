// Phase 23 R1: richer recipe view (video shapes, extra sections, Cook mode with timer) + the pure helpers.
import { chromium, serve, openApp, emptySeed, NOW } from './lib/seed.mjs';
import { recipeVideo, stepSeconds, RECIPES } from '../js/data/recipes.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const meal = (id) => ({ id, name: 'Test meal' });
// pure: video shapes
RECIPES.zy = { time: '1 min', need: ['x'], steps: ['a'] }; const old = recipeVideo(meal('zy')); ok(old.kind === 'search' && /results\?search_query=/.test(old.url) && old.label === 'Watch someone make it', 'old/no video falls back to a search');
RECIPES.zz = { time: '1 min', need: ['x'], steps: ['a b c d e f'], video: { id: 'dQw4w9WgXcQ', title: 'How to <b>bake</b> salmon', channel: 'Some Kitchen', minutes: 6.4 } };
let v = recipeVideo(meal('zz')); ok(v.kind === 'video' && v.url === 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' && /^Watch: How to bbake\/b salmon · Some Kitchen · 6 min$/.test(v.label), 'youtube id label: ' + v.label);
ok(!/[<>]/.test(v.label), 'label has no angle brackets');
RECIPES.zz.video = { id: 'bad id!', title: 't' }; ok(recipeVideo(meal('zz')).kind === 'search', 'invalid id falls back to search');
RECIPES.zz.video = { id: '../../evil' }; ok(recipeVideo(meal('zz')).kind === 'search', 'path-like id falls back');
RECIPES.zz.video = { file: 'media/recipes/b1.mp4' }; ok(recipeVideo(meal('zz')).kind === 'file', 'file video');
RECIPES.zz.video = { file: 'https://evil.test/x.mp4' }; ok(recipeVideo(meal('zz')).kind === 'search', 'remote file refused');
RECIPES.zz.video = { file: '../x.mp4' }; ok(recipeVideo(meal('zz')).kind === 'search', 'traversal file refused');
delete RECIPES.zz;
// pure: step timers
ok(stepSeconds('Set a timer for 10 minutes.') === 600, '10 minutes');
ok(stepSeconds('Cook 6 to 7 minutes without moving it.') === 420, 'range uses the larger');
ok(stepSeconds('Wait 30 seconds, then stir.') === 30, 'seconds');
ok(stepSeconds('Stir for 2 minutes until soft.') === 120, '2 minutes');
ok(stepSeconds('Add the salt.') === 0 && stepSeconds('') === 0 && stepSeconds(undefined) === 0, 'no time');
ok(stepSeconds('Wait 5 seconds.') === 0, 'tiny times ignored');
// UI
const srv = await serve(5462); const b = await chromium.launch(); const errs = [];
for (const dark of [false, true]) {
  const p = await openApp(b, 5462, emptySeed(), { errs, dark });
  await p.evaluate(async () => {
    const m = await import('/js/data/recipes.js');
    Object.assign(m.RECIPES.b2, { serves: '1 person', amounts: ['3 large eggs', '1 slice bread', '1 tsp butter', '1 orange', 'Pan, fork, bowl, toaster'], before: ['Wash your hands.', 'Get everything out first.'],
      swaps: ['No butter? Use a little oil.'], mistakes: [{ wrong: 'Heat too high.', fix: 'Turn it down so the eggs stay soft.' }], keep: 'Best eaten right away. Do not keep scrambled eggs.',
      video: { id: 'dQw4w9WgXcQ', title: 'Soft scrambled eggs', channel: 'Some Kitchen', minutes: 4 } });
  });
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(400);
  const nm = await p.evaluate(async () => { const { buildMealIdeas, loadIdeas } = await import('/js/mealideas.js'); await loadIdeas(); const { FOODS } = await import('/js/data/foods.js'); return buildMealIdeas(FOODS).find((m) => m.id === 'b2').name; });
  await p.getByRole('button', { name: 'How to make ' + nm }).tap(); await p.waitForTimeout(400);
  const txt = await p.locator('#recipe-view').evaluate((e) => e.parentElement.innerText);
  for (const s of ['Serves 1 person', 'Before you start', '3 large eggs', 'Common mistakes', 'Heat too high.', 'Easy swaps', 'Keeping leftovers', 'Best eaten right away']) ok(txt.includes(s), `${dark ? 'dark ' : ''}recipe shows: ${s}`);
  const href = await p.locator('#recipe-video').getAttribute('href'); ok(href === 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'watch link goes to the exact video');
  ok((await p.locator('#recipe-video').innerText()).includes('Watch: Soft scrambled eggs · Some Kitchen · 4 min'), 'watch label has title, channel, minutes');
  const bx = await p.locator('#cook-start').boundingBox(); ok(bx.height >= 48 && bx.x >= 0 && bx.x + bx.width <= 390, 'cook button sized and inside the screen');
  await p.screenshot({ path: `/tmp/recipe-${dark ? 'dark' : 'light'}.png` });
  // cook mode
  await p.locator('#cook-start').tap(); await p.waitForTimeout(300);
  const step1 = await p.locator('#cook-step').innerText(); ok(step1 === RECIPES.b2.steps[0], 'cook mode shows step 1');
  ok(await p.getByRole('button', { name: 'Back', exact: true }).isDisabled(), 'Back disabled on step 1');
  let sawTimer = false;
  for (let i = 1; i < RECIPES.b2.steps.length; i++) {
    await p.getByRole('button', { name: 'Next', exact: true }).tap(); await p.waitForTimeout(120);
    ok((await p.locator('#cook-step').innerText()) === RECIPES.b2.steps[i], 'step ' + (i + 1));
    if (stepSeconds(RECIPES.b2.steps[i])) {
      const t = p.getByRole('button', { name: /Start .* timer/ }); ok(await t.count() === 1, 'timer button on a timed step');
      if (!sawTimer) { sawTimer = true; await t.tap(); await p.waitForTimeout(1200); const tt = await p.locator('#cook-timer').innerText(); ok(/^\d+:\d\d$/.test(tt), 'timer counts: ' + tt); await p.screenshot({ path: `/tmp/cook-${dark ? 'dark' : 'light'}.png` }); }
    }
  }
  ok(sawTimer, 'b2 has at least one timed step');
  await p.getByRole('button', { name: /Done: enjoy/ }).tap(); await p.waitForTimeout(200);
  ok(await p.locator('#cook-start').count() === 1, 'leaving cook mode returns to the recipe');
  await p.context().close();
}
{ // a recipe with a video file plays inline, not preloaded
  const p = await openApp(b, 5462, emptySeed(), { errs });
  await p.evaluate(async () => { const m = await import('/js/data/recipes.js'); m.RECIPES.b4.video = { file: 'media/recipes/b4.mp4' }; });
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(300);
  await p.getByText('Meal ideas').first().tap(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: 'How to make Cottage cheese & berries' }).first().tap().catch(() => {});
  const any = await p.getByRole('button', { name: /How to make .*/ }).count(); ok(any > 0, 'recipes list renders');
  for (let i = 0; i < any; i++) { await p.getByRole('button', { name: /How to make .*/ }).nth(i).tap(); await p.waitForTimeout(200); if (await p.locator('#recipe-file').count()) break; await p.getByRole('button', { name: 'Back to meal ideas' }).last().tap(); await p.waitForTimeout(150); }
  const f = p.locator('#recipe-file'); ok(await f.count() === 1, 'inline video element shown'); 
  if (await f.count()) { ok(await f.getAttribute('preload') === 'none', 'preload none'); ok((await f.getAttribute('playsinline')) !== null, 'playsinline'); }
}
const real = errs.filter((e) => !/Failed to load resource|net::ERR|offline|media|NotSupported/i.test(e)); ok(real.length === 0, 'console errors: ' + real.slice(0, 3).join('|'));
await b.close(); srv.kill(); console.log(bad ? bad + ' FAILED' : 'recipeview OK'); process.exit(bad ? 1 : 0);
