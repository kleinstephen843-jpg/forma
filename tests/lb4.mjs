// LB4 (first-time walk-through): three things a brand-new 55-year-old found unclear, kept fixed.
// 1. Home "This week" never shows a dash for a missing plan. 2. The body map says what to do above the figure, on the first screen.
// 3. Chart axes use plain numbers ("1,000"), not "1.0k". 4. At 160% text the Workouts switch does not split "workouts" across two lines.
import { chromium, serve, openApp, emptySeed } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const srv = await serve(5492); const b = await chromium.launch(); const errs = [];
const shots = process.env.SHOTS;
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const seed = emptySeed(); seed.profile.days = []; seed.diary = { [new Date(2026, 11, 3).toISOString().slice(0, 10)]: { breakfast: [{ id: 'f1', name: 'Oatmeal', serving: '1 cup', qty: 1, calories: 160, protein: 6, carbs: 28, fat: 3 }], lunch: [], dinner: [], snacks: [] } };
  const p = await openApp(b, 5492, seed, { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  const wk = await p.locator('#week-count').innerText();
  ok(!/—|undefined|NaN/.test(wk) && /done/.test(wk), 'Home week count reads plainly: ' + wk);
  await p.getByRole('button', { name: /^Workouts/ }).last().tap(); await p.waitForTimeout(500);
  const hint = p.locator('#map-hint');
  ok(await hint.count() === 1, 'body map hint is shown');
  const pos = await p.evaluate(() => { const h = document.querySelector('#map-hint').getBoundingClientRect(); const s = document.querySelector('.body-stage').getBoundingClientRect(); return { hintBottom: h.bottom, stageTop: s.top, vh: innerHeight, fs: parseFloat(getComputedStyle(document.querySelector('#map-hint')).fontSize) }; });
  ok(pos.hintBottom <= pos.stageTop + 1 && pos.fs >= 14, 'hint sits above the figure at a readable size: ' + JSON.stringify(pos));
  if (zoom === 1) ok(pos.hintBottom < pos.vh - 90, 'hint is on the first screen, above the tab bar: ' + JSON.stringify(pos));
  const seg = await p.evaluate(() => [...document.querySelectorAll('.seg button')].map((b) => { const r = document.createRange(); r.selectNodeContents(b); const lines = new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size; return { t: b.textContent.trim(), lines, words: b.textContent.trim().split(/\s+/).length }; }));
  ok(seg.length === 3 && seg.every((x) => x.lines <= x.words), 'Body map / My workouts / Plan never break in the middle of a word: ' + JSON.stringify(seg));
  if (shots) await p.screenshot({ path: `${shots}/map-${dark ? 'dark' : 'light'}-${zoom}.png` });
  await p.locator('[data-muscle="chest"]').first().tap(); await p.waitForTimeout(300);
  ok(await p.locator('#map-hint').count() === 0 && await p.locator('.body-label').count() === 1, 'once a muscle is picked the hint gives way to its name');
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(500);
  const axis = await p.locator('svg text').evaluateAll((els) => els.map((e) => e.textContent || ''));
  { const a4 = await p.locator('.chart-wrap').evaluateAll((ws) => ws.map((w) => { const u = w.querySelector('ul.sr'), r = u && u.getBoundingClientRect(); return { n: u ? u.children.length : 0, marks: w.querySelectorAll('.hit').length, t: u ? u.children[u.children.length - 1].textContent : '', w: r ? r.width : 99, vis: u ? getComputedStyle(u).display !== 'none' && getComputedStyle(u).visibility !== 'hidden' : false }; }));
    ok(a4.length >= 1 && a4.every((c) => c.n > 0 && c.n === c.marks && c.w <= 1 && c.vis && /\S: [\d.,]+ \S/.test(c.t)), 'A4 Nutrition: every chart reads out each bar or point as a line of text, off screen: ' + JSON.stringify(a4)); }
  if (zoom === 1) ok(axis.some((t) => /^\d,\d{3}$/.test(t.trim())) && !axis.some((t) => /\dk$/.test(t.trim())), 'calorie chart axis uses plain numbers: ' + axis.join(' '));
  else ok(axis.some((t) => /^\d\.\dk$/.test(t.trim())), 'at very large text the axis keeps the short form so it fits: ' + axis.join(' '));
  const fit = await p.evaluate(() => [...document.querySelectorAll('svg text')].filter((t) => /^\d[,.]\d+k?$/.test(t.textContent.trim())).every((t) => t.getBoundingClientRect().left >= t.closest('.card').getBoundingClientRect().left + 2));
  ok(fit, 'axis numbers stay inside their card');
  // W8: the chart note is a plain sentence that stays inside the screen.
  const note = await p.evaluate(() => { const h = [...document.querySelectorAll('.section-title')].find((x) => /Last 7 days/.test(x.textContent)); const sp = h && h.querySelector('span'); const r = sp && sp.getBoundingClientRect(); return sp ? { t: sp.textContent, right: r.right, left: r.left, vw: innerWidth } : null; });
  ok(note && note.t === 'The dashed line is your daily target' && note.left >= 0 && note.right <= note.vw + 1, 'W8 chart note in plain words, on screen: ' + JSON.stringify(note));
  if (shots) { await p.getByText('Last 7 days').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/w8-${dark ? 'dark' : 'light'}-${zoom}.png` }); }
  if (shots) { await p.locator('svg text').last().scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/chart-${dark ? 'dark' : 'light'}-${zoom}.png` }); await p.getByRole('button', { name: /^Home/ }).last().tap(); await p.waitForTimeout(300); await p.locator('#week-count').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/week-${dark ? 'dark' : 'light'}-${zoom}.png` }); }
  // W7: the Scan a meal card says what it does in words, with no arrow.
  await p.getByRole('button', { name: /^Home/ }).last().tap(); await p.waitForTimeout(400);
  ok(await p.getByText('Take a photo, get an estimate').count() === 1 && await p.getByText('→').count() === 0, 'W7 Scan a meal line uses words, no arrow');
  // W6: Home shows protein once, and "Eaten" / "Target" and their numbers never break in the middle (160% text stacks them under the ring).
  const w6 = await p.evaluate(() => { const c = document.querySelector('#home-nutrition'); const one = (e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size <= 1; };
    return { protein: [...c.querySelectorAll('span, div, b')].filter((e) => e.children.length === 0 && e.textContent.trim() === 'Protein').length, oneLine: [...c.querySelectorAll('.col .row.between > *')].every(one), n: c.querySelectorAll('.col .row.between > *').length, wide: document.documentElement.scrollWidth <= innerWidth }; });
  ok(w6.protein === 1 && w6.oneLine && w6.n >= 4 && w6.wide, 'W6 Home nutrition card: protein once, numbers on one line: ' + JSON.stringify(w6));
  if (shots) { await p.getByText('Take a photo, get an estimate').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/w7-${dark ? 'dark' : 'light'}-${zoom}.png` }); }
  // W9: the weight range buttons use words ("1 month"); the short form stays only where words cannot fit on one line.
  await p.getByRole('button', { name: /^Progress/ }).last().tap(); await p.waitForTimeout(400);
  const w9 = await p.evaluate(() => { const el = [...document.querySelectorAll('.seg')].find((x) => /All/.test(x.innerText)); return el ? { labels: [...el.children].map((c) => c.innerText.trim()).join(), tall: [...el.children].some((c) => c.getBoundingClientRect().height > 56) } : null; });
  ok(w9 && w9.labels === (zoom === 1 ? '1 month,3 months,1 year,All' : '1M,3M,1Y,All') && !w9.tall, 'W9 range buttons: ' + JSON.stringify(w9));
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll');
  await p.context().close();
}
// W12, W13: the setup quiz asks for "Sex", not "Body type for calorie formula", and no step says the same thing twice.
{
  const p = await openApp(b, 5492, { version: 1 }, { errs }); await p.getByRole('button', { name: /^Get started/ }).tap(); await p.waitForTimeout(400);
  await p.locator('input[placeholder="Your first name"]').fill('Mary'); await p.getByRole('button', { name: /^Continue/ }).tap(); await p.waitForTimeout(400);
  const t = await p.locator('body').innerText();
  ok(/Sex \(for the calorie estimate\)/.test(t) && !/Body type/.test(t), 'W12 the quiz asks for Sex in plain words');
  ok((t.match(/estimate/g) || []).length === 2 && !/Used only to estimate/.test(t), 'W13 the age step explains itself once: ' + (t.match(/estimate/g) || []).length);
  await p.context().close();
}
// W16-W19 (the sheets): plain labels, whole numbers with commas, words instead of arrows, an honest food count.
for (const [dark, zoom] of [[false, 1], [true, 1], [false, 1.6]]) {
  const p = await openApp(b, 5492, emptySeed(), { errs, dark });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  const tag = `${dark ? 'dark' : 'light'}-${zoom}`;
  const sheet = async () => { await p.waitForTimeout(400); return p.evaluate(() => { const s = [...document.querySelectorAll('.sheet')].pop(); return s ? s.innerText : ''; }); };
  const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  const shut = async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(400); };
  await p.getByRole('button', { name: /^Profile/ }).last().tap(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: 'Edit', exact: true }).tap(); let t = await sheet();
  ok(/Sex \(for calories\)/.test(t) && !/Formula/.test(t), 'W16 Edit profile asks for Sex in plain words');
  ok(await fits(), 'W16 no sideways scroll ' + tag);
  if (shots) await p.screenshot({ path: `${shots}/w16-${tag}.png` });
  await shut();
  await p.getByRole('button', { name: 'Adjust', exact: true }).tap(); t = await sheet();
  ok(/1,810 kcal/.test(t) && /about 1,\d{3} calories at rest/.test(t) && !/\b\d{4}\b/.test(t), 'W17 Daily targets writes thousands with a comma: ' + t.replace(/\n+/g, ' | ').slice(0, 200));
  if (shots) await p.screenshot({ path: `${shots}/w17-${tag}.png` });
  await shut();
  const bk = p.getByRole('button', { name: /Back up & restore/ }).first(); await bk.scrollIntoViewIfNeeded(); await bk.tap(); t = await sheet();
  ok(/Profile, then Back up & restore/.test(t) && !/→/.test(t) && await fits(), 'W18 the backup steps use words, not an arrow');
  if (shots) { await p.getByText('Getting it back').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/w18-${tag}.png` }); }
  await shut();
  await p.getByRole('button', { name: /^Nutrition/ }).last().tap(); await p.waitForTimeout(400);
  const add = p.getByRole('button', { name: 'Add food to Breakfast' }); await add.scrollIntoViewIfNeeded(); await add.tap(); t = await sheet();
  ok(/Type to search over 1,000 foods\./.test(t) && !/100\+/.test(t) && await fits(), 'W19 Add food says how many foods there really are');
  if (shots) { await p.getByText('Type to search over').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${shots}/w19-${tag}.png` }); }
  await shut();
  await p.getByRole('button', { name: /^Progress/ }).last().tap(); await p.waitForTimeout(400);
  ok(await p.getByText('Set a weekly routine in Workouts, under Plan, to see your target.').count() === 1 && await p.getByText('→').count() === 0, 'W18 Progress points to Plan in words');
  await p.context().close();
}
// Part 9 (W40-W43): the main tabs for someone six weeks in.
for (const zoom of [1, 1.6]) {
  const { richSeed } = await import('./lib/seed.mjs');
  const p = await openApp(b, 5492, richSeed(), { errs });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  ok(await p.getByText('Days of food logged').count() === 1 && await p.getByText('Days logged', { exact: true }).count() === 0, 'W40 the Home tile says what was logged');
  await p.getByRole('button', { name: /^Workouts/ }).last().tap(); await p.waitForTimeout(400);
  await p.locator('.seg button', { hasText: 'My workouts' }).tap(); await p.waitForTimeout(400);
  ok(await p.getByText('3 exercises · about 10 min').count() === 1 && await p.getByText(/~\d/).count() === 0, 'W42 a workout card says "about 10 min", no "~"');
  await p.locator('.seg button', { hasText: 'Plan' }).tap(); await p.waitForTimeout(400);
  const past = await p.locator('#past-workouts').innerText();
  ok(/14 workouts · 1 activity/.test(past), 'W41 past workouts counts "1 activity", not "1 other": ' + past);
  if (zoom === 1) ok(await p.locator('#past-workouts').evaluate((el) => { const h = el.querySelector('h2'); const r = document.createRange(); r.selectNodeContents(h); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size === 1; }), 'W41 "Past workouts" stays on one line');
  await p.getByRole('button', { name: /^Progress/ }).last().tap(); await p.waitForTimeout(500);
  const ax = await p.locator('svg text').evaluateAll((els) => els.map((e) => (e.textContent || '').trim()));
  { const a4 = await p.locator('.chart-wrap').evaluateAll((ws) => ws.map((w) => { const u = w.querySelector('ul.sr'), r = u && u.getBoundingClientRect(); return { n: u ? u.children.length : 0, marks: w.querySelectorAll('.hit').length, t: u ? u.children[u.children.length - 1].textContent : '', w: r ? r.width : 99, vis: u ? getComputedStyle(u).display !== 'none' && getComputedStyle(u).visibility !== 'hidden' : false }; }));
    ok(a4.length >= 1 && a4.every((c) => c.n > 0 && c.n === c.marks && c.w <= 1 && c.vis && /\S: [\d.,]+ \S/.test(c.t)), 'A4 Progress: every chart reads out each bar or point as a line of text, off screen: ' + JSON.stringify(a4)); }
  if (zoom === 1) ok(ax.includes('Oct 19') && !ax.some((t) => /^\d+\/\d+$/.test(t)), 'W43 the weekly chart names the month: ' + ax.join(' '));
  else ok(ax.includes('10/19'), 'W43 at very large text the short dates stay so they fit: ' + ax.join(' '));
  await p.context().close();
}
{ const { FOODS } = await import('../js/data/foods.js').catch(() => ({})); if (FOODS) ok(FOODS.length > 1000, 'there really are over 1,000 foods: ' + FOODS.length); }
ok(errs.length === 0, 'zero console errors: ' + errs.join(' | '));
await b.close(); srv.kill();
console.log(bad ? bad + ' FAILED' : 'lb4 OK'); process.exit(bad ? 1 : 0);
