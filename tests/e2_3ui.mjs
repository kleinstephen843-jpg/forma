// E2.3 browser: "When should we nudge you?" in setup (Lock In, Lift) and Profile; flag off = no push button, calendar stays.
import { chromium, serve, openApp, richSeed, data } from './lib/seed.mjs';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('  ok', m); };
const srv = await serve(5496); const b = await chromium.launch(); const errs = [];
async function setup({ goal, exp, feeling, male, age = '30' }) {
  const ctx = await b.newContext({ viewport: { width: 375, height: 812 }, serviceWorkers: 'block' }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  p.on('console', (m) => m.type() === 'error' && !/503|Failed to load|workers\.dev|CORS/.test(m.text()) && errs.push(m.text()));
  await p.goto('http://127.0.0.1:5496/'); await p.waitForTimeout(800);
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

async function finishSetup(p) {
  await p.getByRole('button', { name: /Continue/ }).click(); await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Start using Kindstart/ }).click(); await p.waitForSelector('nav.tabbar'); await p.waitForTimeout(400);
}
{ // Lock In, chooses 7 AM
  const p = await setup({ goal: 'Lose weight', exp: 'Some experience', feeling: 'Ready to go', male: true, age: '18' });
  ok(await p.locator('#setup-nudge').count() === 1, 'Lock In setup asks "When should we nudge you?"');
  ok(/No reminders/.test(await p.locator('#setup-nudge').innerText()), 'with a No reminders choice');
  await p.locator('#setup-nudge .chip', { hasText: '7:00 AM' }).click();
  await finishSetup(p);
  const d = await data(p); ok(d.settings.reminderHour === 7 && !d.settings.nudgeOff, 'time saved');
  await p.context().close();
}
{ // Lock In, No reminders
  const p = await setup({ goal: 'Lose weight', exp: 'Some experience', feeling: 'Ready to go', male: true, age: '18' });
  await p.locator('#setup-nudge .chip', { hasText: 'No reminders' }).click();
  await finishSetup(p);
  const d = await data(p); ok(d.settings.nudgeOff === true, 'No reminders saved');
  await p.context().close();
}
{ // Gentle never sees it
  const p = await setup({ goal: 'Feel healthier', exp: 'New to this', feeling: null, age: '44' });
  ok(await p.locator('#setup-nudge').count() === 0, 'Gentle setup has no nudge question');
  await finishSetup(p);
  const d = await data(p); ok(d.settings.nudgeOff === undefined && d.settings.reminderHour === undefined, 'Gentle settings untouched');
  await p.context().close();
}
// Profile, Lift: change, turn off, flag off means no push button
for (const [track, has] of [['lift', true], ['gentle', false]]) {
  const seed = richSeed(); seed.profile.track = track;
  const p = await openApp(b, 5496, seed, { errs }); await p.waitForSelector('nav.tabbar');
  await p.evaluate(() => window.unfold.nav.go('profile')); await p.waitForTimeout(500);
  await p.getByText('Calendar reminders').first().click(); await p.waitForTimeout(300);
  ok((await p.locator('#nudge-block').count() === 1) === has, `${track}: nudge block ${has ? 'shown' : 'hidden'} in Profile`);
  if (has) {
    // PUSH_OPEN is true since 2026-12-31, so the phone-reminder button may show; the calendar reminder must stay either way.
    ok(await p.getByRole('button', { name: /Add to my calendar/ }).count() === 1, 'the calendar reminder is still there');
    await p.locator('#nudge-block .chip', { hasText: '8:00 AM' }).click();
    let d = await data(p); ok(d.settings.reminderHour === 8 && !d.settings.nudgeOff, 'Profile changes the time');
    await p.locator('#nudge-block .chip', { hasText: 'No reminders' }).click();
    d = await data(p); ok(d.settings.nudgeOff === true, 'Profile turns reminders off');
    const box = await p.locator('#nudge-block .chip').first().boundingBox(); ok(box.height >= 48, 'chips are 48px tall');
    await p.locator('#nudge-block .chip', { hasText: '9:00 AM' }).click();
    d = await data(p); ok(!d.settings.nudgeOff && d.settings.reminderHour === 9, 'picking a time turns them back on');
  }
  await p.context().close();
}
ok(!errs.length, 'no console errors ' + errs.slice(0, 2));
await b.close(); srv.kill();
console.log(bad ? 'FAILED' : 'e2_3ui ok'); process.exit(bad ? 1 : 0);
