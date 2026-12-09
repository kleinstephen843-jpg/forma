// Shared: open the sheets that the readability tests also check. Each opener starts from any tab and leaves the sheet open.
const tab = async (p, name) => { await p.getByText(name, { exact: true }).last().evaluate((e) => (e.closest('button') || e).click()); await p.waitForTimeout(400); };
// The pain tip shows only the first time. Tap it when it is there; never wait half a minute for it when it is not (N7: that wait,
// three times per run and stretched on a busy machine, pushed dynamictype past the suite's time limit).
const gotIt = async (p) => { const g = p.getByText('Got it', { exact: true }); if (await g.count()) await g.first().click({ timeout: 3000 }).catch(() => {}); };
export const SHEETS = [
  ['Exercise sheet', async (p) => {
    await tab(p, 'Workouts');
    await p.getByRole('button', { name: /Arms|Legs|Core|Back|Chest|Shoulders/ }).first().click(); await p.waitForTimeout(500);
    await p.locator('.sheet .ex-card').first().click(); await p.waitForTimeout(600);
  }],
  ['Food search sheet', async (p) => {
    await tab(p, 'Nutrition');
    await p.getByRole('button', { name: /Add food to/ }).first().click(); await p.waitForTimeout(400);
    await p.getByPlaceholder(/Search foods/).fill('banana'); await p.waitForTimeout(500);
  }],
  ['Calendar reminders sheet', async (p) => {
    await tab(p, 'Profile');
    await p.getByText('Calendar reminders', { exact: true }).first().click(); await p.waitForTimeout(600);
  }],
  ['Program start confirm', async (p) => {
    const openDetail = async () => {
      await tab(p, 'Workouts');
      await p.getByText('Plan', { exact: true }).first().click(); await p.waitForTimeout(300);
      await p.getByText('Programs', { exact: true }).first().click(); await p.waitForTimeout(600);
      await p.getByText('Better balance').first().click(); await p.waitForTimeout(600);
    };
    await openDetail(); await p.getByRole('button', { name: /Start this program/ }).click(); await p.waitForTimeout(600);
    if (await p.getByRole('button', { name: 'Switch' }).count()) return; // a plan already existed, so it asked first
    await p.waitForTimeout(3500); // let the toast and confetti clear, then start again to reach the confirm
    await openDetail(); await p.getByRole('button', { name: /Start this program/ }).click(); await p.waitForTimeout(500);
  }],
  ['Player rest screen', async (p) => {
    await tab(p, 'Home');
    await p.getByRole('button', { name: /Try a 5-minute stretch/ }).click(); await p.waitForTimeout(600);
    await gotIt(p);
    await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(700);
  }],
  ['Workout summary sheet', async (p) => {
    await tab(p, 'Home');
    await p.getByRole('button', { name: /Try a 5-minute stretch/ }).click(); await p.waitForTimeout(600);
    await gotIt(p);
    await p.getByRole('button', { name: 'Complete set' }).first().click(); await p.waitForTimeout(400);
    await p.getByRole('button', { name: 'Finish' }).click(); await p.waitForTimeout(700);
    const save = p.getByRole('button', { name: 'Save & finish' }); if (await save.count()) { await save.first().click(); await p.waitForTimeout(700); } // sets are left, so Finish asks first (W28)
  }],
];
export const reset = async (p) => { await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('unfold:v1') || 'null'); if (d) { delete d.active; localStorage.setItem('unfold:v1', JSON.stringify(d)); } Storage.prototype.setItem = () => {}; /* the app saves a running workout again when the page unloads (persona 77); this page is going away, so stop that */ }); await p.reload(); await p.waitForTimeout(700); };
