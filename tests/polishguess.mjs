// Plan step 3 (appearance), forty-third pass (2026-12-26): "Describe your meal" and "Scan a meal" results, the line that says how sure the estimate is.
// "A reasonable guess" keeps each word whole beside the three little bars; when the longest word does not fit beside them
// (320 px phone at 160% text: it read "reasonabl" / "e guess") the words go under the bars instead.
import { chromium, serve, openApp, richSeed, NOW } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const PORT = 5695; const srv = await serve(PORT); const b = await chromium.launch(); const errs = [];
const member = richSeed(NOW); member.settings.badgesSeen = ['x'];
member.settings.premium = { token: 'UF1.a.b', active: true, status: 'active', checkedAt: Date.now() };
const WORDS = ['A reasonable guess', 'Just a rough guess', 'Fairly sure'];
let beside = 0, under = 0;
for (const [width, zoom] of [[320, 1], [320, 1.3], [320, 1.6], [320, 2], [375, 1], [375, 1.6], [390, 1], [390, 1.3], [430, 1.6]]) {
  const tag = `${width}px ${Math.round(zoom * 100)}%`;
  const p = await openApp(b, PORT, structuredClone(member), { errs, width, height: 760, scale: 1 });
  await p.context().route(/workers\.dev/, (r) => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, contentType: 'application/json', body: '{"active":true,"status":"active"}' }));
  await p.evaluate(() => { window.__formaDescribeMock = async () => ({ is_food: true, describesLeftToday: 19, items: [
    { name: 'Whole-wheat sourdough toast', portion: '2 thick slices', match: '', servings: 1, calories: 1320, protein_g: 113, carbs_g: 144, fat_g: 105, confidence: 'medium' },
    { name: 'Coffee with milk', portion: '1 cup', match: '', servings: 1, calories: 30, protein_g: 1, carbs_g: 3, fat_g: 1, confidence: 'low' },
    { name: 'Egg', portion: '1', match: '', servings: 1, calories: 70, protein_g: 6, carbs_g: 0, fat_g: 5, confidence: 'high' }] }); });
  if (zoom !== 1) await p.evaluate((z) => { document.documentElement.style.fontSize = (17 * z) + 'px'; }, zoom);
  await p.evaluate(() => window.unfold.nav.go('nutrition')); await p.waitForTimeout(400);
  await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(500);
  await p.getByText('Describe your meal').click(); await p.waitForTimeout(400);
  await p.locator('textarea').fill('toast, a coffee with milk and an egg'); await p.click('button:has-text("Add it up")'); await p.waitForSelector('text=Coffee with milk'); await p.waitForTimeout(300);
  const rows = await p.evaluate(() => [...document.querySelectorAll('.sheet .conf')].map((c) => {
    const lab = c.nextElementSibling, card = c.closest('.card').getBoundingClientRect(), cr = c.getBoundingClientRect(), tn = lab.firstChild, rg = document.createRange();
    const num = c.closest('.row.top').lastElementChild.getBoundingClientRect();
    const words = [...lab.textContent.matchAll(/\S+/g)].map((m) => { rg.setStart(tn, m.index); rg.setEnd(tn, m.index + m[0].length); const q = [...rg.getClientRects()].filter((x) => x.width > 0.5);
      return { w: m[0], lines: new Set(q.map((x) => Math.round(x.top))).size, left: Math.min(...q.map((x) => x.left)), right: Math.max(...q.map((x) => x.right)), top: Math.min(...q.map((x) => x.top)), bottom: Math.max(...q.map((x) => x.bottom)) }; });
    const bars = [...c.children].map((i) => { const r = i.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); });
    return { t: lab.textContent, words, bars: bars.join(' '), barsIn: cr.left >= card.left + 8 && cr.right <= card.right - 8, cr: { left: cr.left, right: cr.right, top: cr.top, bottom: cr.bottom },
      clearNum: words.every((x) => x.right <= num.left + 0.5 || x.top >= num.bottom - 0.5), inCard: words.every((x) => x.left >= card.left + 8 && x.right <= card.right - 8) }; }));
  if (process.env.SHOTS) { await p.locator('.sheet .conf').first().evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.screenshot({ path: `${process.env.SHOTS}/guess-${width}-${zoom}.png` }); }
  ok(rows.length === 3 && rows.map((r) => r.t).join('|') === WORDS.join('|'), `${tag}: the three foods say how sure the estimate is, in the same words (${rows.map((r) => r.t).join(', ')})`);
  for (const r of rows) {
    ok(r.words.every((x) => x.lines === 1), `${tag}: "${r.t}": no word is broken over two lines (${r.words.filter((x) => x.lines > 1).map((x) => x.w).join(', ')})`);
    ok(r.bars === '6x12 6x12 6x12' && r.barsIn, `${tag}: "${r.t}": the three little bars keep their shape, inside the card (${r.bars})`);
    ok(r.inCard && r.clearNum, `${tag}: "${r.t}": the words stay inside the card and clear of the calorie number`);
    const first = r.words[0]; const side = first.left >= r.cr.right + 4 && first.top < r.cr.bottom; const below = first.top >= r.cr.bottom - 0.5 && first.left < r.cr.right;
    ok(side || below, `${tag}: "${r.t}": the words start beside the bars or right under them`);
    if (side) beside++; if (below) under++;
    if (zoom === 1) ok(side && r.words.every((x) => Math.abs(x.top - first.top) < 2), `${tag}: "${r.t}": at normal text the words sit on one line beside the bars, as before`);
  }
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: no sideways scroll`);
  if (width === 320 && zoom === 1.6) { await p.locator('.sheet button', { hasText: /^1\.5×$/ }).first().click(); await p.waitForTimeout(200); ok(await p.locator('.sheet b', { hasText: '≈1980' }).count() === 1, `${tag}: tapping a portion size still changes the number`); }
  await p.context().close();
}
ok(beside > 0 && under > 0, `the words sit beside the bars at some sizes (${beside}) and under them at others (${under})`);
ok(errs.length === 0, 'no console errors: ' + errs.slice(0, 3).join(' | '));
await b.close(); srv.kill?.(); console.log(bad ? bad + ' FAILED' : 'polishguess OK'); process.exit(bad ? 1 : 0);
