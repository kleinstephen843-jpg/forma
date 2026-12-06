// Simple meal ideas: about 70 easy, high-protein meals built from foods already in the database.
// Pure helpers (no UI). Tested in tests/mealideas.mjs.
import { IDEAS, TAGS } from './data/recipes-ideas.js';

// Browse filters for the Meal ideas sheet. quick: ready in 10 minutes or less of work (the first number in the recipe's time);
// nocook: no stove, oven or microwave; veg: no meat or fish; onepan: all the cooking happens in one pan, pot, tray or bowl
// (a toaster or a microwave rice pouch does not count as a second pan); budget: pantry and frozen staples. tests/mealideas.mjs checks quick and nocook against the recipe times.
export const FILTERS = [['quick', '10 minutes'], ['nocook', 'No cooking'], ['veg', 'Vegetarian'], ['onepan', 'One pan'], ['budget', 'Budget']];

export const SLOTS = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['snacks', 'Snacks']];

// Turn the ideas into meals with real numbers from the food list. Ideas whose foods are missing are dropped.
export function buildMealIdeas(foods) {
  const byName = new Map();
  for (const f of foods) if (!byName.has(f.name)) byName.set(f.name, f);
  const out = [];
  for (const [id, slot, name, hint, parts] of IDEAS) {
    const items = [];
    for (const [fname, qty] of parts) {
      const f = byName.get(fname);
      if (!f) break;
      items.push({ name: f.name, serving: f.serving, qty, base: { calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat } });
    }
    if (items.length !== parts.length) continue;
    const tot = mealTotals(items);
    out.push({ id, slot, name, hint, items, tags: (TAGS[id] || '').split(' ').filter(Boolean), ...tot });
  }
  return out;
}

export function mealTotals(items) {
  const t = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  for (const it of items) for (const k of Object.keys(t)) t[k] += (it.base[k] || 0) * it.qty;
  for (const k of Object.keys(t)) t[k] = Math.round(t[k]);
  return t;
}

export const ideasFor = (ideas, slot) => ideas.filter((m) => m.slot === slot);

const fold = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
/** What the Meal ideas sheet shows. Typed words search every meal (name, foods and hint, each word must match);
 *  with no words it shows the chosen slot. Every picked filter must apply. Never throws. */
export function filterIdeas(ideas, { slot, query = '', tags = [] } = {}) {
  const words = fold(query).split(' ').filter(Boolean);
  return (ideas || []).filter((m) => {
    if (!words.length && slot && m.slot !== slot) return false;
    if (words.length) { const hay = fold([m.name, m.hint, ...m.items.map((i) => i.name)].join(' ')); if (!words.every((w) => hay.includes(w))) return false; }
    return (tags || []).every((t) => (m.tags || []).includes(t));
  });
}
