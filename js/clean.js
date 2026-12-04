// Safe number and text helpers for anything she types. Used at every save so a slip (empty, negative, huge, pasted text)
// can never store NaN, Infinity, a negative calorie count or a 300-character name.
/** A finite number inside [min, max], rounded to `dec` places; anything else becomes `fallback`. */
export function clampNum(v, min, max, dec = 1, fallback = 0) {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(',', '.'));
  if (!Number.isFinite(n)) return fallback;
  const k = 10 ** dec;
  return Math.min(max, Math.max(min, Math.round(n * k) / k));
}
/** One tidy line of text: line breaks and runs of spaces become one space, trimmed, capped at `max` characters. */
export function cleanText(s, max = 80, fallback = '') {
  const t = String(s ?? '').replace(/\s+/g, ' ').trim();
  return (t.length > max ? Array.from(t).slice(0, max).join('').trim() : t) || fallback;
}
/** Food numbers per serving, always safe. */
export function cleanMacros(f) {
  return { calories: Math.round(clampNum(f.calories, 0, 5000, 0)), protein: clampNum(f.protein, 0, 500), carbs: clampNum(f.carbs, 0, 1000), fat: clampNum(f.fat, 0, 500) };
}
