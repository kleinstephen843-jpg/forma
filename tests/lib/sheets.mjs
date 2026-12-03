// Shared: open the sheets that the readability tests also check. Each opener starts from any tab and leaves the sheet open.
const tab = async (p, name) => { await p.getByText(name, { exact: true }).last().click(); await p.waitForTimeout(400); };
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
];
export const reset = async (p) => { await p.reload(); await p.waitForTimeout(700); };
