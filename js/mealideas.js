// Simple meal ideas: about 80 easy, high-protein meals built from foods already in the database.
// Pure helpers (no UI). Tested in tests/mealideas.mjs.
import { TAGS } from './data/recipes-tags.js';
import { editDist } from './data/foods.js';

// The list of ideas (js/data/recipes-ideas.js, about 35 KB) loads the first time something needs it, not with the food diary (KK8).
let LIST = null; let pending = null;
export const loadIdeas = () => (pending ||= import('./data/recipes-ideas.js').then((m) => (LIST = m.IDEAS), (e) => { pending = null; throw e; }));
export const ideasLoaded = () => !!LIST;

// Browse filters for the Meal ideas sheet. quick: ready in 10 minutes or less of work (the first number in the recipe's time);
// nocook: no stove, oven or microwave; veg: no meat or fish; onepan: all the cooking happens in one pan, pot, tray or bowl
// (a toaster or a microwave rice pouch does not count as a second pan); budget: pantry and frozen staples; df: no dairy in the meal as written. tests/mealideas.mjs checks quick and nocook against the recipe times.
export const FILTERS = [['quick', '10 minutes'], ['nocook', 'No cooking'], ['veg', 'Vegetarian'], ['onepan', 'One pan'], ['budget', 'Budget'], ['df', 'Dairy-free'], ['twice', 'Cook once, eat twice']];
// Tags that are not chips: they only help put meals that fit her eating style first.
export const HIDDEN_TAGS = ['vegan', 'fish'];

// R9: the eating style from setup (profile.diet) puts matching meals first. Nothing is hidden. Styles we cannot judge honestly are left alone.
const DIET_FITS = { Vegetarian: (t) => t.includes('veg'), Vegan: (t) => t.includes('vegan'), Pescatarian: (t) => t.includes('veg') || t.includes('fish'), 'Dairy-free': (t) => t.includes('df') };
/** { list, styles, count }: the same meals with those that fit every recognised style first (order otherwise unchanged). Never throws. */
export function sortForDiet(ideas, diet) {
  const list = ideas || []; const styles = [].concat(diet || []).filter((d) => DIET_FITS[d]);
  if (!styles.length) return { list, styles, count: 0 };
  const fits = (m) => styles.every((d) => DIET_FITS[d](m.tags || []));
  const first = list.filter(fits);
  return { list: [...first, ...list.filter((m) => !fits(m))], styles, count: first.length };
}

export const SLOTS = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['snacks', 'Snacks']];

// Turn the ideas into meals with real numbers from the food list. Ideas whose foods are missing are dropped.
export function buildMealIdeas(foods, list = LIST) {
  if (!list) return [];
  const byName = new Map();
  for (const f of foods) if (!byName.has(f.name)) byName.set(f.name, f);
  const out = [];
  for (const [id, slot, name, hint, parts] of list) {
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

const fold = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const stem = (w) => w.replace(/ies$/, 'y').replace(/oes$/, 'o').replace(/s$/, '');
// Smart search (2026-12-11). Words that mean a filter, typed in the search box.
const ALIAS = { quick: 'quick', fast: 'quick', vegetarian: 'veg', meatless: 'veg', vegan: 'vegan', budget: 'budget', cheap: 'budget', df: 'df', nocook: 'nocook', onepan: 'onepan', hp: 'hp' };
const PHRASE = [[/dairy free/, 'df'], [/no cook(ing)?\b/, 'nocook'], [/one (pan|pot)\b/, 'onepan'], [/high protein/, 'hp'], [/10 min(ute)?s?\b/, 'quick']];
/** The Meal ideas list. Each typed word must match a meal's name, foods, hint, a filter word ("quick", "vegetarian", "high protein": only meals with that tag), the meal time ("breakfast") or more(id), the recipe's list; "eggs" finds "egg".
 *  Best match first. If nothing matches exactly, small typos are forgiven, then the meals matching the most words are offered (the list's .close is true).
 *  No words: the chosen slot. Every picked filter must apply. Never throws. */
export function filterIdeas(ideas, { slot, query = '', tags = [], more } = {}) {
  let qn = fold(query); for (const [r, t] of PHRASE) qn = qn.replace(r, t);
  const words = qn.split(' ').filter(Boolean), n = words.length;
  const pool = (ideas || []).filter((m) => (n || !slot || m.slot === slot) && (tags || []).every((t) => (m.tags || []).includes(t)));
  if (!n) return pool;
  const rows = pool.map((m) => {
    const name = fold(m.name), own = fold([m.name, m.hint, ...m.items.map((i) => i.name)].join(' ')), ow = own.split(' '), hay = own + ' ' + fold(more ? more(m.id) : ''), hs = hay.split(' ').map(stem);
    let exact = 0, near = 0, score = 0;
    for (const w of words) {
      const t = ALIAS[w], max = w.length > 6 ? 2 : 1;
      if (t ? (m.tags || []).includes(t) || (t === 'hp' && m.protein >= (m.slot === 'snacks' ? 15 : 30)) : hay.includes(w) || hs.includes(stem(w)) || (w.length > 3 && m.slot.startsWith(stem(w)))) { exact++; near++; score += t ? 1 : name.includes(w) ? 3 : own.includes(w) ? 2 : 1; }
      else if (w.length > 3 && ow.some((x) => editDist(w, x, max) <= max)) near++;
    }
    return { m, exact, near, score };
  });
  let hit = rows.filter((r) => r.exact === n); const close = !hit.length;
  if (close) hit = rows.filter((r) => r.near === n);
  const best = (l) => l.sort((a, b) => b.near - a.near || b.score - a.score);
  if (!hit.length) hit = best(rows.filter((r) => r.near)).slice(0, 6);
  const out = best(hit).map((r) => r.m);
  out.close = close && out.length > 0; return out;
}
