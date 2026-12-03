// Protein made simple: pure helpers (no UI). Tested in tests/protein.mjs.

// Foods worth suggesting: real protein in a sensible serving, not restaurant plates.
export function proteinIdeas(foods, group = 'all') {
  const plant = (f) => /tofu|tempeh|seitan|bean|lentil|edamame|chickpea|hummus|plant|beyond|quinoa/i.test(f.name) || f.category === 'Beans, nuts & seeds';
  const shake = (f) => /shake|protein bar|protein powder|protein smoothie/i.test(f.name);
  const list = foods.filter((f) => {
    if (f.category === 'Restaurants' || f.calories > 450) return false;
    const enough = f.protein >= 12 || (f.category === 'Beans, nuts & seeds' && f.protein >= 8);
    if (!enough) return false;
    if (f.category !== 'Beans, nuts & seeds' && (f.protein * 4) / Math.max(1, f.calories) < 0.2) return false;
    if (group === 'plant') return plant(f);
    if (group === 'dairy') return f.category === 'Dairy & eggs';
    if (group === 'meat') return f.category === 'Meat & fish' && !plant(f);
    if (group === 'quick') return shake(f);
    if (group === 'light') return f.calories <= 200;
    return true;
  });
  list.sort((a, b) => b.protein / b.calories - a.protein / a.calories);
  return list;
}

// Plain-words reason behind her number, for the info sheet.
export function proteinWhy(targetG) {
  return `Your goal is about ${targetG} g a day, worked out from your weight and goal. After 50, our bodies need a little more protein to keep muscle, and it also helps you feel full. Spreading it out, about ${Math.round(targetG / 4 / 5) * 5 || 20} g at each meal and snack, works well. It’s a guide, not a test.`;
}

// A gentle evening nudge. Only after 4pm, only when she is well under, never shaming.
export function proteinHint(eatenG, targetG, hour, hasLoggedAnything) {
  if (!(targetG > 0) || hour < 16 || !hasLoggedAnything) return null;
  if (eatenG >= targetG * 0.6) return null;
  const gap = Math.round(targetG - eatenG);
  return { gap, text: `You’re at ${Math.round(eatenG)} g of about ${targetG} g protein today. Something small with protein would help, like yogurt, eggs or a handful of nuts. No pressure.` };
}

// Water-rich, light snacks (fruit and vegetables): good for fullness and a little fibre. Names only; no health claims.
const NOT_FRESH = /dried|raisin|dates|sauce|juice|mashed|hash|fries|guacamole|coleslaw|potato|corn|fruit cup|canned|pumpkin|cooked|sautéed|peas|edamame|beets|squash|kimchi|olives|pickles|salsa|sauerkraut|onion|rice|lemon/i;
export function waterRichIdeas(foods) {
  return foods.filter((f) => (f.category === 'Fruit' || f.category === 'Vegetables') && f.calories <= 135 && !NOT_FRESH.test(f.name))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Lower-salt picks: plain, home-cooked whole foods by exact name (the foods data has no sodium numbers, so no claims about amounts).
export const LOWER_SALT_NAMES = ['Egg, large (boiled or poached)', 'Egg whites', 'Oatmeal, cooked with water', 'Greek yogurt, plain nonfat', 'Milk, 2%', 'Banana', 'Avocado', 'Sweet potato, baked', 'Potato, baked',
  'Chicken breast, baked', 'Turkey breast, roasted', 'Salmon, baked', 'Cod, baked', 'Shrimp, cooked', 'Tofu, firm', 'Lentils, cooked', 'Brown rice, cooked', 'Quinoa, cooked', 'Walnuts', 'Almonds'];
export function lowerSaltIdeas(foods) {
  const out = [];
  for (const n of LOWER_SALT_NAMES) { const f = foods.find((x) => x.name === n); if (f) out.push(f); }
  return out;
}
