// "What can I make?" (Premium): she ticks what she has; the app's own meal ideas are matched locally (no server, no cost).
// Pure functions (tests/fridge.mjs). Each group is one tick-box; `re` finds it in a meal idea's food names.
export const GROUPS = [
  { id: 'eggs', label: 'Eggs', re: /\begg|omelet/i }, { id: 'chicken', label: 'Chicken', re: /chicken/i }, { id: 'turkey', label: 'Turkey', re: /turkey/i },
  { id: 'beef', label: 'Beef', re: /beef|steak/i }, { id: 'pork', label: 'Pork', re: /pork|ham\b|bacon/i }, { id: 'salmon', label: 'Salmon', re: /salmon/i },
  { id: 'tuna', label: 'Tuna', re: /tuna/i }, { id: 'whitefish', label: 'Cod or other white fish', re: /\bcod\b|tilapia|haddock/i }, { id: 'shrimp', label: 'Shrimp', re: /shrimp/i },
  { id: 'tofu', label: 'Tofu', re: /tofu/i }, { id: 'beans', label: 'Beans or lentils', re: /\bbeans?\b|chickpea|lentil|hummus/i },
  { id: 'yogurt', label: 'Yogurt', re: /yogurt/i }, { id: 'cottage', label: 'Cottage cheese', re: /cottage/i }, { id: 'cheese', label: 'Cheese', re: /cheese/i },
  { id: 'milk', label: 'Milk', re: /\bmilk\b/i }, { id: 'oats', label: 'Oats', re: /oat/i }, { id: 'bread', label: 'Bread, wraps or crackers', re: /toast|bread|wrap|pita|cracker|sandwich/i },
  { id: 'rice', label: 'Rice', re: /\brice\b/i }, { id: 'quinoa', label: 'Quinoa', re: /quinoa/i }, { id: 'potato', label: 'Potatoes', re: /potato/i },
  { id: 'broccoli', label: 'Broccoli', re: /broccoli/i }, { id: 'greens', label: 'Spinach or salad greens', re: /spinach|salad greens|lettuce|kale/i },
  { id: 'veg', label: 'Other vegetables', re: /carrot|cucumber|tomato|asparagus|greenbean|pepper|zucchini|cauliflower|onion/i },
  { id: 'avocado', label: 'Avocado', re: /avocado/i }, { id: 'banana', label: 'Bananas', re: /banana/i }, { id: 'berries', label: 'Berries', re: /berr/i },
  { id: 'fruit', label: 'Other fruit', re: /apple|orange|pear|grape|peach|melon/i }, { id: 'pb', label: 'Peanut butter or nuts', re: /peanut|almond|walnut|nuts?\b/i },
];
const byId = Object.fromEntries(GROUPS.map((g) => [g.id, g]));
export const labelOf = (id) => byId[id]?.label || id;
/** Short, safe words for the server (never her free text). */
export const wordFor = (id) => (byId[id]?.label || '').toLowerCase().replace(/ or other white fish/, ' fish').replace(/[^a-z ,]/g, '').replace(/,/g, '').slice(0, 29);

/** Which groups does one food name belong to? Foods in no group (oil, dressing, salsa) are pantry: never required. */
export const groupsOf = (name) => { const n = String(name).replace(/green beans?/ig, 'greenbean'); return GROUPS.filter((g) => g.re.test(n)).map((g) => g.id); };   // no lookbehind: older iPhones

/**
 * Rank meal ideas for what she ticked. Returns up to `limit` of { meal, have:[labels], missing:[labels], all:boolean }.
 * An idea needs at least 1 thing she has and at most 2 things she lacks.
 */
export function matchIdeas(ideas, ticked, limit = 3) {
  const t = new Set(ticked);
  if (!t.size) return [];
  const out = [];
  for (const meal of ideas) {
    const have = new Set(), miss = new Set();
    for (const it of meal.items || []) {
      const gs = groupsOf(it.name);
      if (!gs.length) continue;
      if (gs.some((g) => t.has(g))) gs.filter((g) => t.has(g)).forEach((g) => have.add(g)); else miss.add(gs[0]);
    }
    if (!have.size || miss.size > 2) continue;
    out.push({ meal, have: [...have].map(labelOf), missing: [...miss].map(labelOf), all: miss.size === 0 });
  }
  return out.sort((a, b) => a.missing.length - b.missing.length || b.have.length - a.have.length || a.meal.name.localeCompare(b.meal.name)).slice(0, limit);
}
