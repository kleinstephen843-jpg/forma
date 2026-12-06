// "Describe your meal": words in, a list of foods out. The app picks a few of its OWN foods that might match
// (so the server can say "that is food c3, two servings"), then turns the answer into items she can edit.
import { searchFoods } from './data/foods.js';

export const MAX_TEXT = 400;
const STOP = new Set(['and', 'with', 'the', 'had', 'for', 'some', 'two', 'three', 'four', 'one', 'half', 'cup', 'cups', 'slice', 'slices', 'plus', 'then', 'also', 'a', 'an', 'of', 'my', 'was', 'ate', 'have', 'lunch', 'dinner', 'breakfast', 'snack', 'little', 'big', 'small', 'large', 'piece', 'pieces']);

/** Up to 40 of the app's own foods that could match the words (ids c1..c40 for this one request). */
export function candidatesFor(text) {
  const t = String(text || '').toLowerCase().replace(/[^a-z\s,]/g, ' ');
  const words = [...new Set(t.split(/[\s,]+/).filter((w) => w.length > 2 && !STOP.has(w)))].slice(0, 10);
  const seen = new Set(), out = [];
  const add = (f) => { const k = f.name + '|' + f.serving; if (!seen.has(k) && out.length < 40) { seen.add(k); out.push(f); } };
  // each comma/and-separated phrase first, then single words: "scrambled eggs" finds the eggs before "eggs" alone does
  for (const ph of String(text || '').toLowerCase().split(/,| and | with /).map((x) => x.replace(/[^a-z\s]/g, ' ').trim()).filter((x) => x.length > 2).slice(0, 8)) searchFoods(ph, 4).forEach(add);
  for (const w of words) searchFoods(w, 3).forEach(add);
  return out.map((f, i) => ({ id: 'c' + (i + 1), name: f.name, serving: f.serving, food: f }));
}

/** Turn the server's answer into review items (same shape the photo review uses). Matched foods use the app's own numbers. */
export function itemsFromAnswer(answer, cands, uid) {
  const byId = Object.fromEntries((cands || []).map((c) => [c.id, c]));
  return (answer?.items || []).filter((it) => it && it.name).slice(0, 10).map((it) => {
    const c = byId[it.match];
    const n = Math.min(20, Math.max(0.25, Number(it.servings) || 1));
    const key = uid();
    if (c) {
      const f = c.food, q = Math.round(n * 4) / 4;
      return { key, name: f.name, portion: q === 1 ? f.serving : `${q} × ${f.serving}`, grams: 0, calories: Math.round(f.calories * q), protein: Math.round(f.protein * q * 10) / 10, carbs: Math.round(f.carbs * q * 10) / 10, fat: Math.round(f.fat * q * 10) / 10, confidence: it.confidence === 'low' ? 'low' : 'high', scale: 1, matched: true, serving: f.serving };
    }
    return { key, name: String(it.name).slice(0, 80), portion: it.portion || '1 portion', grams: 0, calories: Math.round(it.calories || 0), protein: Math.round((it.protein_g || 0) * 10) / 10, carbs: Math.round((it.carbs_g || 0) * 10) / 10, fat: Math.round((it.fat_g || 0) * 10) / 10, confidence: it.confidence || 'low', scale: 1, matched: false };
  });
}

/** Server label answer -> a food for the check screen. Numbers that could not be read stay empty (null) so she fills them in; nothing is guessed. */
export function labelToFood(r) {
  if (!r || !r.is_label) return null;
  const n = (v) => (typeof v === 'number' && v >= 0 ? v : null);
  const food = { name: String(r.name || '').slice(0, 80) || 'Packaged food', serving: String(r.serving || '').slice(0, 60) || '1 serving', calories: n(r.calories), protein: n(r.protein_g), carbs: n(r.carbs_g), fat: n(r.fat_g) };
  const missing = [['calories', food.calories], ['protein', food.protein], ['carbs', food.carbs], ['fat', food.fat]].filter(([, v]) => v == null).map(([k]) => k);
  return { food, missing, perContainer: n(r.servings_per_container) > 0 ? r.servings_per_container : null };
}
