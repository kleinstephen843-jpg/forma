// Plain-words "how sure is this?" ranges for AI photo scans. Pure, so it can be tested.
const SPREAD = { high: 0.15, medium: 0.25, low: 0.4 };
const WORDS = {
  high: 'Fairly sure',
  medium: 'A reasonable guess',
  low: 'Just a rough guess',
};
const round5 = (n) => Math.round(n / 5) * 5;

/** @returns {{low:number, high:number, label:string}} kcal range for a scanned item */
export function scanRange(calories, confidence = 'medium', scale = 1) {
  const c = SPREAD[confidence] ? confidence : 'medium';
  const kcal = Math.max(0, (+calories || 0) * (+scale || 1));
  const s = SPREAD[c];
  return { low: round5(kcal * (1 - s)), high: round5(kcal * (1 + s)), label: WORDS[c] };
}
