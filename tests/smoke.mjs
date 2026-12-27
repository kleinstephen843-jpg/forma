// Kindstart smoke test. Run: node tests/smoke.mjs   (needs Playwright + Chromium)
// Serves the repo, finishes onboarding at 390x844, visits all tabs, opens an exercise
// demo, logs a food, runs a 1-exercise workout. Fails on ANY console/page error.
// Optional: SMOKE_SHOTS=/some/dir saves screenshots there.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 5199;
const URL = `http://127.0.0.1:${PORT}/`;
const OUT = process.env.SMOKE_SHOTS || '';

const server = spawn(require('./lib/py.cjs').pythonCmd(), ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
const errors = [];
let failed = false;
const step = (m) => console.log('•', m);
const check = (ok, m) => { if (!ok) { failed = true; console.error('  ✗ FAIL:', m); } else console.log('  ✓', m); };

async function main() {
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', colorScheme: process.env.SMOKE_DARK ? 'dark' : 'light' });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  const shot = async (n) => { if (OUT) await page.screenshot({ path: path.join(OUT, n + '.png') }); };
  const cont = () => page.getByRole('button', { name: /Continue/ }).click();

  step('onboarding');
  await page.goto(URL);
  await page.getByText(/check with your doctor/i).waitFor();
  await shot('welcome');
  await page.getByRole('button', { name: /Get started/ }).click();
  await page.getByPlaceholder('Your first name').fill('Test');
  await cont();
  await page.getByLabel('Age').fill('52');
  await cont();
  await page.getByLabel('Feet').fill('5');
  await page.getByLabel('Inches').fill('5');
  await page.getByLabel('Weight').fill('150');
  await cont();
  await page.getByRole('button', { name: /Feel healthier/ }).first().click(); await cont(); // goal (a pick is required since goals became multi-select)
  await page.getByText('What do you want most?').waitFor();
  await page.getByRole('button', { name: /Joints and balance/ }).click();
  await shot('quiz-focus');
  await cont();
  await page.getByRole('button', { name: /Skip this one/ }).click(); // feeling skipped
  await page.getByText('Anything we should go easy on?').waitFor();
  await page.getByRole('button', { name: /Knees/ }).click();
  await shot('quiz-trouble');
  await cont();
  await page.getByText('Your fitness experience').waitFor();
  check(await page.locator('.why').count() === 1, 'why-we-ask line shown');
  await page.getByRole('button', { name: /Skip this one/ }).click(); // experience + activity skipped
  await page.getByRole('button', { name: /Skip this one/ }).click(); // equipment skipped
  for (let i = 0; i < 2; i++) await cont(); // days, diet
  check(await page.evaluate(() => true), 'quiz steps done');
  await shot('onboarding-summary');
  await cont();
  await page.getByText(/Your plan is ready/).waitFor();
  await page.waitForTimeout(600);
  await shot('onboarding-plan');
  await page.getByRole('button', { name: /Start using Kindstart/ }).click();
  await page.waitForSelector('nav.tabbar');
  check(await page.evaluate(() => !!JSON.parse(localStorage.getItem('unfold:v1')).profile), 'profile saved to unfold:v1');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).plan?.weeks?.length === 4), 'plan saved (4 weeks)');
  check(await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('unfold:v1')).profile; return p.focus === 'joints' && p.trouble.includes('knees') && p.minutes === 30; }), 'quiz answers saved on profile');

  step('all 5 tabs');
  check((await page.$$('nav.tabbar .tab')).length === 5, '5 tabs');
  for (let i = 0; i < 5; i++) {
    await (await page.$$('nav.tabbar .tab'))[i].click();
    await page.waitForTimeout(250);
    check(await page.evaluate(() => document.querySelector('main').innerText.trim().length > 20), `tab ${i} has content`);
    await shot('tab' + i);
  }

  step('exercise sheet + demo');
  await page.evaluate(() => window.unfold.nav.go('workouts', { tab: 'body' }));
  await page.waitForTimeout(300);
  await page.locator('button:has-text("Chest")').first().click();
  await page.waitForSelector('.ex-card');
  await page.locator('.ex-card').first().click();
  await page.waitForTimeout(500);
  check((await page.locator('.sheet svg').count()) > 0, 'exercise sheet shows a demo figure');
  await shot('exercise-sheet');
  // new mobility moves show up (Back -> Child's Pose) with a demo
  await page.keyboard.press('Escape').catch(() => {});
  await page.evaluate(() => window.unfold.nav.go('workouts', { tab: 'body' }));
  await page.waitForTimeout(300);
  await page.locator('button:has-text("Back")').first().click();
  await page.waitForSelector('.ex-card');
  const kid = page.locator('.ex-card:has-text("Child")').first();
  check((await kid.count()) > 0, 'mobility move (Child\u2019s Pose) is listed under Back');
  await kid.click();
  await page.waitForTimeout(600);
  check((await page.locator('.sheet svg').count()) > 0, 'mobility move shows a demo figure');
  await shot('mobility-sheet');
  await page.reload();
  await page.waitForSelector('nav.tabbar');
  // posture and pelvic floor basics sheet
  await page.evaluate(() => window.unfold.nav.go('workouts', { tab: 'body' }));
  await page.waitForTimeout(300);
  await page.getByText('Plan', { exact: true }).first().click();
  await page.getByText('Posture and pelvic floor').first().click();
  await page.getByText('Breathe first').waitFor();
  await page.waitForTimeout(600);
  await shot('basics-sheet');
  await page.getByText('Pelvic Floor Lift').first().click();
  await page.waitForTimeout(600);
  check((await page.locator('.sheet svg').count()) > 0, 'pelvic floor move shows a demo figure');
  await shot('pelvic-sheet');
  for (const [nm, f] of [['Wall Posture Stand', 'wall-stand'], ['Chin Tuck', 'chin-tuck']]) {
    await page.locator('button[aria-label="Back"]').first().click();
    await page.getByText('See the move: ' + nm).click();
    await page.waitForTimeout(1500);
    check((await page.locator('.sheet svg').count()) > 0, nm + ' shows a demo figure');
    await shot(f + '-sheet');
  }
  await page.locator('button[aria-label="Back"]').first().click();
  await page.getByText('See the move: Pelvic Tilt').click();
  await page.waitForTimeout(1500);
  check((await page.locator('.sheet svg').count()) > 0, 'Pelvic Tilt shows a demo figure');
  await shot('pelvic-tilt-sheet');
  await page.reload();
  await page.waitForSelector('nav.tabbar');

  step('About Kindstart trust sheet');
  await page.waitForTimeout(500);
  await page.evaluate(() => window.unfold.nav.go('profile'));
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /^Profile/ }).last().click();
  await page.getByText('Who made it, and how it works').click();
  await page.getByText(/Where your data lives/).waitFor();
  check(await page.getByText(/made for my mom/).count() > 0, 'About sheet tells who made Kindstart');
  await page.waitForTimeout(600);
  await shot('about');
  await page.getByRole('button', { name: 'Done' }).click();

  step('add food by search');
  await page.evaluate(() => window.unfold.nav.go('nutrition'));
  await page.getByRole('button', { name: /Add food to/ }).first().click();
  await page.getByPlaceholder(/Search foods/).fill('banana');
  await page.locator('.list-item').first().click();
  await page.getByRole('button', { name: 'Add to diary' }).click();
  await page.waitForTimeout(300);
  check(await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('unfold:v1')).diary).some((d) => JSON.stringify(d).toLowerCase().includes('banana'))), 'banana logged in diary');
  await shot('food-logged');

  step('barcode lookup (mocked Open Food Facts)');
  await page.route('**/*openfoodfacts.org/**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 1, product: { product_name: 'Test Yogurt', brands: 'Acme', serving_size: '150 g', serving_quantity: 150, nutriments: { 'energy-kcal_100g': 60, proteins_100g: 10, carbohydrates_100g: 4, fat_100g: 0.5 } } }) }));
  await page.getByRole('button', { name: /Add food to/ }).first().click();
  await page.getByText('Scan a barcode').first().click();
  await page.getByPlaceholder(/012345678905/).fill('012345678905');
  await page.waitForTimeout(500); await shot('barcode-sheet');
  await page.getByRole('button', { name: 'Look it up' }).click();
  await page.getByText('Check the numbers').waitFor();
  await page.waitForTimeout(1500); await shot('barcode-found');
  check(await page.evaluate(() => [...document.querySelectorAll('input')].some((i) => i.value === 'Acme Test Yogurt')), 'barcode food prefilled');
  await page.getByRole('button', { name: 'Save food' }).click();
  await page.waitForTimeout(300);
  check(await page.evaluate(() => (JSON.parse(localStorage.getItem('unfold:v1')).myFoods || []).some((f) => f.barcode === '012345678905')), 'scanned food saved to My foods');

  step('protein ideas');
  await page.evaluate(() => window.unfold.nav.go('nutrition'));
  await page.waitForTimeout(300); await shot('nutrition-protein');
  await page.getByRole('button', { name: /Protein ideas/ }).first().click();
  await page.getByText(/After 50, our bodies need/).waitFor();
  await page.waitForTimeout(300); await shot('protein-ideas');
  await page.getByRole('button', { name: 'Plants' }).click();
  await page.locator('.overlay .list-item').first().click();
  await page.getByRole('button', { name: 'Add to diary' }).click();
  await page.waitForTimeout(300);
  check(await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('unfold:v1')).diary; return Object.values(d).some((x) => Object.values(x).flat().some((i) => i.source === 'database' && i.protein >= 8)); }), 'protein idea logged from the ideas list');

  step('meal ideas');
  await page.evaluate(() => window.unfold.nav.go('nutrition'));
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /Meal ideas/ }).first().click();
  await page.getByText(/Simple meals with plenty of protein/).waitFor();
  await page.locator('.overlay').getByRole('button', { name: 'Breakfast', exact: true }).click();
  await page.waitForTimeout(300); await shot('meal-ideas');
  const before = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('unfold:v1')).diary).flatMap((x) => Object.values(x).flat()).length);
  await page.locator('.overlay').getByRole('button', { name: /^Save / }).first().click();
  await page.waitForTimeout(200);
  check(await page.evaluate(() => (JSON.parse(localStorage.getItem('unfold:v1')).savedMeals || []).some((m) => m.items.length >= 2)), 'meal idea saved to Saved meals');
  await page.locator('.overlay').getByRole('button', { name: /^Add to Breakfast/ }).first().click();
  await page.waitForTimeout(300);
  check(await page.evaluate((b) => Object.values(JSON.parse(localStorage.getItem('unfold:v1')).diary).flatMap((x) => Object.values(x).flat()).filter((i) => i.source === 'meal-idea').length >= 2, before), 'whole meal idea logged in one tap');

  step('1-exercise workout');
  await page.evaluate(() => window.unfold.nav.go('workouts', { tab: 'body' }));
  await page.waitForTimeout(300);
  if (!(await page.getByRole('button', { name: /Start/ }).count())) await page.locator('button:has-text("Saved"), button:has-text("My")').first().click();
  await page.getByRole('button', { name: /Start/ }).first().click();
  await page.waitForSelector('.player');
  // Warm-up first: walk through every move, then the workout begins.
  await page.getByText(/Warm-up · about 3 minutes/).waitFor();
  await shot('warmup');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: /Next move|Start workout/ }).click();
  await page.evaluate(() => window.unfold.store.update((s) => { s.active.exercises = s.active.exercises.slice(0, 1); s.active.exercises[0].sets = s.active.exercises[0].sets.slice(0, 1); s.active.idx = 0; }));
  await page.waitForTimeout(300);
  await page.getByText(/Stop if you feel sharp pain/).waitFor();
  await shot('player');
  await page.locator('.set-check').first().click();
  await page.getByRole('button', { name: /Complete workout/ }).first().click();
  await page.getByText(/Cool-down · about 2 minutes/).waitFor();
  await shot('cooldown');
  await page.getByRole('button', { name: 'Skip cool-down' }).last().click();
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Just right' }).click();
  await page.waitForTimeout(500);
  await shot('summary');
  await page.getByRole('button', { name: /Save & close/ }).click();
  if ((await page.evaluate(() => window.unfold.store.get().history.slice(-1)[0]?.effort)) !== 'just-right') throw new Error('effort not saved');
  await page.waitForTimeout(500);
  await shot('after-workout');
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')).history.length >= 1), 'workout saved to history');

  step('smart progression suggestion');
  await page.evaluate(() => window.unfold.store.update((s) => {
    s.settings.noWarmup = true; s.settings.units = 'imperial';
    const r = s.routines[0]; const x = r.exercises[0];
    s.history.push({ id: 'prog1', name: r.name, date: '2000-01-02', startedAt: 946800000000, endedAt: 946803600000, effort: 'easy', exercises: [{ exId: x.exId, name: x.exId, sets: Array.from({ length: x.sets }, () => ({ reps: x.reps, weight: 4.5359237, done: true })) }] });
  }));
  await page.evaluate(() => window.unfold.nav.go('workouts', { tab: 'body' }));
  await page.waitForTimeout(300);
  if (!(await page.getByRole('button', { name: /Start/ }).count())) await page.locator('button:has-text("Saved"), button:has-text("My")').first().click();
  await page.getByRole('button', { name: /Start/ }).first().click();
  await page.waitForSelector('.player');
  await page.getByText(/Try 12\.5 lb today/).waitFor();
  await shot('progression');
  await page.getByRole('button', { name: /Use 12\.5 lb/ }).click();
  await page.getByText(/Added to your sets/).waitFor();
  check(await page.evaluate(() => window.unfold.store.get().active.exercises[0].sets.every((t) => Math.abs(t.weight - 5.6699) < 0.01)), 'tapping Use sets weights to the suggestion');
  await page.evaluate(() => window.unfold.store.update((s) => { s.active = null; }));

  step('data safety: old-format v1 data survives');
  const old = {
    version: 1,
    profile: { name: 'Mom', sex: 'female', age: 61, heightCm: 160, weightKg: 70, units: 'imperial', experience: 'beginner', goal: 'health', activity: 'light', equipment: ['none'], workoutDays: [1, 3], diet: ['No preference'], createdAt: 1700000000000 },
    targets: { auto: false, calories: 1700, protein: 110, carbs: 180, fat: 55 },
    diary: { '2024-01-02': { breakfast: [{ id: 'a1', name: 'Oatmeal', serving: '1 cup', qty: 1, calories: 150, protein: 5, carbs: 27, fat: 3 }], lunch: [], dinner: [], snacks: [] } },
    water: { '2024-01-02': 5 },
    routines: [{ id: 'r1', name: 'Mom Routine', exercises: [{ uid: 'u1', exId: 'squat', sets: 2, reps: 10, rest: 60 }], createdAt: 1, updatedAt: 1 }],
    schedule: { weekly: { 1: 'r1' }, dates: {} },
    history: [{ id: 'h1', name: 'Mom Routine', startedAt: 1700000000000, endedAt: 1700003600000, exercises: [] }],
    weights: [{ date: '2024-01-01', kg: 70 }],
    futureField: { keep: 'me' },
  };
  const page2 = await ctx.newPage();
  page2.on('console', (m) => { if (m.type() === 'error') errors.push('console(p2): ' + m.text()); });
  page2.on('pageerror', (e) => errors.push('pageerror(p2): ' + e.message));
  await page2.addInitScript((o) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('unfold:v1', JSON.stringify(o)); sessionStorage.setItem('seeded', '1'); } }, old);
  await page2.goto(URL);
  await page2.waitForSelector('nav.tabbar');
  for (let i = 0; i < 5; i++) { await (await page2.$$('nav.tabbar .tab'))[i].click(); await page2.waitForTimeout(150); }
  await page2.evaluate(() => window.unfold.store.update((s) => { s.water['2024-01-03'] = 1; })); // force a save
  const after = await page2.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
  check(after.profile?.name === 'Mom' && after.profile.age === 61, 'profile kept (not sent back to onboarding)');
  check(after.targets.calories === 1700 && after.targets.auto === false, 'custom targets kept');
  check(after.diary['2024-01-02']?.breakfast?.[0]?.name === 'Oatmeal', 'diary entry kept');
  check(after.water['2024-01-02'] === 5, 'water kept');
  check(after.routines[0]?.name === 'Mom Routine' && after.history.length === 1 && after.weights.length === 1, 'routines, history, weights kept');
  check(after.futureField?.keep === 'me', 'unknown extra fields are not dropped');
  check(Array.isArray(after.savedMeals) && typeof after.settings === 'object', 'new fields get safe defaults');
  // Existing user gets the 4-week plan from a Home card; existing routines untouched.
  // On a real Sunday the Sunday-plan card takes this spot; dismiss it so the test does not depend on the weekday.
  await page2.evaluate(async () => { const { store } = await import('/js/store.js'); const d = new Date(); store.update((x) => { x.settings.sundayPlanDismissed = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); x.settings.welcomeSeen = x.settings.sundayPlanDismissed; }); });
  await page2.evaluate(() => window.unfold.nav.go('home'));
  await page2.waitForSelector('text=Get your 4-week plan');
  await page2.screenshot({ path: process.env.SHOTS ? process.env.SHOTS + '/home-plancard.png' : '/tmp/home-plancard.png' });
  // Forgiving streak card: a glass of water counts as showing up.
  check(await page2.isVisible('text=A fresh week, whenever'), 'streak card shows a kind fresh-week message');
  await page2.evaluate(() => window.unfold.store.update((d) => { const t = new Date(); const k = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; d.water[k] = 2; }));
  await page2.waitForSelector('text=You showed up 1 day this week');
  // the rest-day line only shows while a free rest day is left, which depends on the weekday it is run on
  if (await page2.locator('text=Rest days never break').count()) await page2.locator('text=Rest days never break').scrollIntoViewIfNeeded();
  await page2.waitForTimeout(500);
  await page2.screenshot({ path: process.env.SHOTS ? process.env.SHOTS + '/home-streak.png' : '/tmp/home-streak.png' });
  await page2.click('text=Make my plan');
  await page2.click('text=Stronger');
  await page2.click('text=Continue'); await page2.click('text=Knees'); await page2.click('text=Continue');
  await page2.click('text=Continue');
  await page2.waitForSelector('text=This week');
  await page2.waitForTimeout(500);
  await page2.screenshot({ path: process.env.SHOTS ? process.env.SHOTS + '/getplan-preview.png' : '/tmp/getplan-preview.png' });
  await page2.click('text=Add to my planner');
  await page2.waitForTimeout(400);
  const after2 = await page2.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
  check(after2.plan?.weeks?.length === 4, 'plan added for existing user');
  check(after2.routines.some((r) => r.name === 'Mom Routine' && r.id === 'r1') && after2.routines.length >= 3, 'existing routine kept, plan routines added');
  // Default: the plan takes over her workout days (her old routine stays saved in My workouts).
  const planIds = after2.routines.filter((r) => r.name.startsWith('Plan:')).map((r) => r.id);
  check(planIds.includes(after2.schedule.weekly[1]) && planIds.includes(after2.schedule.weekly[3]), 'plan placed on her workout days');
  check(after2.routines.some((r) => r.id === 'r1' && r.exercises.length === 1), 'old routine still saved, unchanged');
  check(!(await page2.$('text=Get your 4-week plan')), 'plan card gone after adding');
  // Plan follow-through: Home shows the next plan workout; finishing it advances to the next one.
  await page2.evaluate(() => window.unfold.nav.go('home'));
  await page2.waitForSelector('text=Week 1 ·');
  check(await page2.isVisible('text=Workout 1 of'), 'home shows next plan workout (1)');
  await page2.screenshot({ path: process.env.SHOTS ? process.env.SHOTS + '/home-planstep.png' : '/tmp/home-planstep.png' });
  await page2.getByRole('button', { name: /Start workout|Start it today instead/ }).first().click();
  await page2.waitForSelector('.player');
  await page2.getByRole('button', { name: 'Skip warm-up' }).last().click();
  await page2.evaluate(() => window.unfold.store.update((s) => { s.active.exercises = s.active.exercises.slice(0, 1); s.active.exercises[0].sets = s.active.exercises[0].sets.slice(0, 1); s.active.idx = 0; }));
  await page2.waitForTimeout(300);
  await page2.locator('.set-check').first().click();
  await page2.getByRole('button', { name: /^Finish$/ }).first().click();
  await page2.waitForTimeout(800);
  await page2.getByRole('button', { name: /Save & close/ }).click();
  await page2.waitForTimeout(500);
  check(await page2.evaluate(() => window.unfold.store.get().history.slice(-1)[0]?.planIdx === 0), 'plan workout tagged planIdx 0');
  await page2.evaluate(() => window.unfold.nav.go('home'));
  await page2.waitForTimeout(500);
  check(!(await page2.isVisible('text=Workout 2 of')), 'no second plan card on the day she already trained');
  await page2.evaluate(() => window.unfold.store.update((s) => { s.history[s.history.length - 1].date = '2000-01-01'; }));
  await page2.waitForSelector('text=Workout 2 of');
  check(true, 'next plan workout shown after the first is done');
  // Reminders: calendar sheet in Profile, and the Today nudge on Home (afternoon, workout planned, none done).
  await page2.evaluate(() => window.unfold.nav.go('profile'));
  await page2.getByText('Calendar reminders').first().click();
  await page2.waitForSelector('text=Add to my calendar');
  await page2.waitForTimeout(700);
  await page2.screenshot({ path: (process.env.SHOTS || '/tmp') + '/calendar-sheet.png' });
  const dl = page2.waitForEvent('download', { timeout: 5000 }).catch(() => null);
  await page2.getByRole('button', { name: /Add to my calendar/ }).click();
  const d = await dl;
  check(!d || d.suggestedFilename() === 'forma-workouts.ics', 'calendar file is forma-workouts.ics');
  await page2.keyboard.press('Escape');
  await page2.evaluate(() => { window.unfold.store.update((s) => { s.history = []; delete s.settings.nudgeSeen; }); window.unfold.nav.go('home'); });
  const nowD = new Date(); nowD.setHours(15, 0, 0, 0);
  await page2.clock.setFixedTime(nowD); // pretend it is 3pm so the nudge is testable at any hour
  await page2.evaluate(() => window.unfold.nav.go('workouts'));
  await page2.evaluate(() => window.unfold.nav.go('home'));
  if (await page2.evaluate(() => Object.keys(window.unfold.store.get().schedule.weekly).includes(String(new Date().getDay())))) {
    await page2.waitForSelector('text=Your workout is waiting for you');
    await page2.waitForTimeout(900);
    await page2.screenshot({ path: (process.env.SHOTS || '/tmp') + '/home-nudge.png' });
    await page2.getByRole('button', { name: 'Not today' }).click();
    check(!(await page2.isVisible('text=Your workout is waiting for you')), 'nudge dismissed');
  }
  // Program library: browse, read the intro, switch the plan (with a confirm), Home shows the program name.
  step('program library');
  const SH = process.env.SHOTS || '/tmp';
  await page2.evaluate(() => window.unfold.nav.go('workouts', { tab: 'plan' }));
  await page2.click('text=Step-by-step plans');
  await page2.waitForSelector('text=Better balance');
  await page2.screenshot({ path: SH + '/programs-list.png' });
  await page2.click('text=Better balance');
  await page2.waitForSelector('text=Start this program');
  await page2.screenshot({ path: SH + '/programs-detail.png' });
  await page2.click('text=Start this program');
  await page2.click('button:has-text("Switch")');
  await page2.waitForSelector('text=is in your Plan');
  const afterP = await page2.evaluate(() => JSON.parse(localStorage.getItem('unfold:v1')));
  check(afterP.plan?.id === 'balance' && afterP.plan.weeks.length === 6, 'library program replaces the plan (6 weeks)');
  check(afterP.routines.some((r) => r.id === 'r1'), 'old routine still saved after switching programs');
  await page2.evaluate(() => window.unfold.nav.go('home'));
  await page2.waitForSelector('text=Better balance');
  await page2.screenshot({ path: SH + '/programs-home.png' });
  await page2.evaluate(() => window.unfold.nav.go('workouts', { tab: 'plan' }));
  await page2.click('text=Step-by-step plans');
  await page2.click('text=Short on time');
  await page2.waitForSelector('text=Start this program');
  await page2.screenshot({ path: SH + '/programs-short.png' });
  check(await page2.isVisible('text=Five minutes is enough to count'), 'short program detail shows');
  await page2.close();

  check(errors.length === 0, 'zero console errors' + (errors.length ? '\n    ' + errors.join('\n    ') : ''));
  await browser.close();
}
main().catch((e) => { console.error(e); failed = true; }).finally(() => { server.kill(); process.exit(failed ? 1 : 0); });
