// E0.1: a track for each person: mapping table, old profiles default to gentle, setup shows "Your track", Profile switches it, switching and backups keep history.
import { chromium, serve, openApp, richSeed, data } from './lib/seed.mjs';
import { suggestTrack, trackOf, TRACKS } from '../js/track.js';
import { parseBackup } from '../js/backup.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
// 1. mapping table
const T = [
  [{ goal: 'muscle', experience: 'advanced', feelings: [] }, 'lift'], [{ goal: 'muscle', experience: 'beginner', feelings: ['ready'] }, 'lift'],
  [{ goal: 'muscle', experience: 'beginner', feelings: ['curious'] }, 'gentle'], [{ goal: 'lose', experience: 'advanced', feelings: ['ready'] }, 'gentle'],
  [{ goal: 'lose', experience: 'intermediate', feelings: ['ready'] }, 'lockin'], [{ goal: 'lose', experience: 'intermediate', feelings: ['curious'] }, 'lockin'],
  [{ goal: 'health', experience: 'intermediate', feelings: ['ready'] }, 'gentle'], [{ goal: 'lose', experience: 'intermediate', feelings: ['nervous'] }, 'gentle'],
  [{ goal: 'lose', experience: 'intermediate', feelings: [] }, 'gentle'], [{ goal: 'muscle', experience: 'intermediate', feelings: ['curious'] }, 'lockin'],
  [{ goal: 'health', experience: 'beginner', feelings: [] }, 'gentle'], [{}, 'gentle'],
];
for (const [a, want] of T) ok(suggestTrack(a) === want, `${JSON.stringify(a)} -> ${want}`);
ok(!T.some(([a]) => suggestTrack(a) === 'prep'), 'prep is never auto-picked');
ok(TRACKS.map((t) => t.id).join() === 'gentle,lockin,lift,prep', 'four tracks');
// 2. defaults for old profiles
ok(trackOf({ name: 'Mom' }) === 'gentle' && trackOf(null) === 'gentle' && trackOf({ track: 'weird' }) === 'gentle' && trackOf({ track: 'lift' }) === 'lift', 'missing/unknown track is gentle');
// 3. backup round trip
const bk = parseBackup(JSON.stringify({ version: 1, profile: { name: 'A', track: 'lift' }, weights: [], diary: {}, history: [] }));
ok(bk.state.profile.track === 'lift', 'backup keeps track');
ok(trackOf(parseBackup(JSON.stringify({ version: 1, profile: { name: 'Mom' } })).state.profile) === 'gentle', 'old backup loads as gentle');
const srv = await serve(5494); const b = await chromium.launch(); const errs = [];
async function setup({ goal, exp, feeling, male, age = '30' }) {
  const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('console', (m) => m.type() === 'error' && !/503|Failed to load|workers\.dev|CORS/.test(m.text()) && errs.push(m.text()));
  await p.goto('http://127.0.0.1:5494/'); await p.waitForTimeout(800);
  const cont = () => p.getByRole('button', { name: /Continue/ }).click().then(() => p.waitForTimeout(200));
  const skip = () => p.getByRole('button', { name: /Skip this one/ }).click().then(() => p.waitForTimeout(200));
  await p.getByRole('button', { name: /Get started/ }).click(); await p.waitForTimeout(250);
  await p.getByPlaceholder('Your first name').fill('Sam'); await cont();
  await p.getByLabel('Age').fill(age); if (male) await p.getByRole('button', { name: /^Male/ }).click().catch(async () => { await p.locator('select').first().selectOption('male').catch(() => {}); }); await cont();
  await p.getByLabel('Feet').fill('5'); await p.getByLabel('Inches').fill('9'); await p.getByLabel('Weight').fill('170'); await cont();
  await p.getByRole('button', { name: new RegExp(goal) }).first().click(); await cont();
  await skip();
  if (feeling) { await p.getByRole('button', { name: new RegExp(feeling) }).first().click(); await cont(); } else await skip();
  await skip();
  await p.getByRole('button', { name: new RegExp(exp) }).first().click(); await cont();
  await skip(); await cont(); await skip();
  await p.getByText(/You’re all set/).waitFor(); return p;
}
for (const [label, args, want, wantText] of [
  ['lifter', { goal: 'Build muscle', exp: 'Experienced', feeling: 'Ready to go', male: true, age: '16' }, 'lift', 'Lift'],
  ['lock in', { goal: 'Lose weight', exp: 'Some experience', feeling: 'Ready to go', male: true, age: '18' }, 'lockin', 'Lock In'],
  ['beginner', { goal: 'Feel healthier', exp: 'New to this', feeling: null, age: '44' }, 'gentle', 'Gentle'],
]) {
  const p = await setup(args);
  const t = await p.locator('#setup-track').innerText();
  ok(new RegExp(`Your track: ${wantText.replace(' ', '\\s')}`).test(t), `${label}: all-set screen says "Your track: ${wantText}"`);
  if (label === 'lifter') { await p.locator('#track-change').click(); ok(/Your track: Gentle/.test(await p.locator('#setup-track').innerText()), 'Change moves to the next track'); await p.locator('#track-change').click(); await p.locator('#track-change').click(); }
  await p.getByRole('button', { name: /Continue/ }).click(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Start using Kindstart/ }).click(); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(400);
  ok((await data(p)).profile.track === want, `${label}: profile.track = ${want}`);
  await p.context().close();
}
// 4. skip setup = gentle; Profile switches; switching keeps history
{
  const seed = richSeed(); delete seed.profile.track; const before = JSON.stringify({ w: seed.weights, h: seed.history, d: seed.diary });
  const p = await openApp(b, 5494, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(500);
  ok(/Track\s*Gentle/.test((await p.locator('#track-row').innerText()).replace(/\n/g, '')), 'old profile shows Track: Gentle');
  await p.locator('#track-row').click(); await p.waitForTimeout(300);
  const sheet = await p.locator('.sheet').innerText();
  ok(['Gentle', 'Lock In', 'Lift', 'Prep'].every((x) => sheet.includes(x)), 'Track sheet lists the four options with a sentence each');
  await p.locator('[data-track=lift]').click(); await p.waitForTimeout(300);
  const d = await data(p); ok(d.profile.track === 'lift', 'switched to Lift');
  ok(JSON.stringify({ w: d.weights, h: d.history, d: d.diary }) === before, 'switching keeps all history');
  await p.reload(); await p.waitForSelector('nav.tabbar'); ok((await data(p)).profile.track === 'lift', 'track survives a reload');
  await p.context().close();
}
{ const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' }); const q = await ctx.newPage(); await q.goto('http://127.0.0.1:5494/'); await q.waitForTimeout(800);
  await q.getByRole('button', { name: /Skip setup/ }).click(); await q.waitForSelector('nav.tabbar'); ok((await data(q)).profile.track === 'gentle', 'skip setup is gentle'); await ctx.close(); }
ok(!errs.length, 'no console errors: ' + errs.join(' | '));
await b.close(); srv.kill(); console.log(bad ? 'FAILED' : 'e0_1 ok'); process.exit(bad ? 1 : 0);
