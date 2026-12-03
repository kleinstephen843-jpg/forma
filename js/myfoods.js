// "My foods": foods she typed in or scanned, kept forever and shown first in Add food.
// Optional `myFoods` list in the store: { id, name, serving, calories, protein, carbs, fat, barcode?, createdAt } per serving.
const num = (v) => Math.max(0, Math.round((+v || 0) * 10) / 10);
const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
export const MAX_MY_FOODS = 300;

/** Stable key: barcode if there is one, else name + serving. */
export const foodKey = (f) => (f.barcode ? 'b:' + f.barcode : 'n:' + norm(f.name) + '|' + norm(f.serving));
/** Id for a food, falling back to its key for older entries saved without an id. */
export const idOf = (f) => f.id || foodKey(f);

export function cleanFood(f) {
  return {
    name: String(f.name || '').trim().slice(0, 80) || 'My food',
    serving: String(f.serving || '').trim().slice(0, 60) || '1 serving',
    calories: Math.min(5000, Math.round(num(f.calories))), protein: Math.min(500, num(f.protein)), carbs: Math.min(1000, num(f.carbs)), fat: Math.min(500, num(f.fat)),
    ...(f.barcode ? { barcode: String(f.barcode) } : {}),
  };
}
/** Add (or replace the same food) at the front. Returns the new list. */
export function addMyFood(list = [], food, mkId = () => Date.now().toString(36)) {
  const c = cleanFood(food);
  const k = foodKey(c);
  const old = list.find((x) => foodKey(x) === k);
  return [{ ...c, id: old?.id || mkId(), createdAt: old?.createdAt || Date.now() }, ...list.filter((x) => foodKey(x) !== k)].slice(0, MAX_MY_FOODS);
}
export function updateMyFood(list = [], id, patch) {
  return list.map((x) => (idOf(x) === id ? { ...x, ...cleanFood({ ...x, ...patch }), id: x.id || id } : x));
}
export const removeMyFood = (list = [], id) => list.filter((x) => idOf(x) !== id);
export const hasMyFood = (list = [], food) => list.some((x) => foodKey(x) === foodKey(cleanFood(food)));
/** A diary item's per-serving numbers as a food. */
export function itemToFood(item) {
  const b = item.base || item;
  return { name: item.name, serving: item.serving, calories: b.calories, protein: b.protein, carbs: b.carbs, fat: b.fat, ...(item.barcode ? { barcode: item.barcode } : {}) };
}
export const matchMyFoods = (list = [], q = '') => {
  const words = norm(q).split(' ').filter(Boolean);
  return list.filter((f) => words.every((w) => norm(f.name).includes(w)));
};
