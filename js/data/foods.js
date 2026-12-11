import { MORE as MORE_BASE } from './foods_more.js';
import { EXTRA } from './foods_extra.js';
const MORE = { ...MORE_BASE, ...EXTRA };

// Common foods (reference data). Values are typical averages per listed serving (USDA-style),
// so they're good estimates, not exact for every brand.
// [name, serving, calories, protein g, carbs g, fat g]
const RAW = [
  // Breakfast
  ['Egg, large (boiled or poached)', '1 egg', 72, 6.3, 0.4, 4.8],
  ['Egg, scrambled with butter', '2 eggs', 200, 13, 2, 15],
  ['Egg whites', '½ cup', 63, 13, 1, 0],
  ['Oatmeal, cooked with water', '1 cup', 166, 6, 28, 3.6],
  ['Greek yogurt, plain nonfat', '¾ cup (170 g)', 100, 17, 6, 0.7],
  ['Greek yogurt, plain 2%', '¾ cup (170 g)', 150, 17, 7, 4],
  ['Yogurt, flavored low-fat', '1 cup', 220, 9, 40, 2.5],
  ['Granola', '¼ cup', 120, 3, 18, 4.5],
  ['Cheerios-style oat cereal', '1 cup', 100, 3, 20, 2],
  ['Bagel, plain', '1 medium', 270, 11, 53, 1.5],
  ['Toast, whole wheat', '1 slice', 80, 4, 14, 1],
  ['Toast, white', '1 slice', 75, 2.5, 14, 1],
  ['English muffin', '1 muffin', 130, 5, 26, 1],
  ['Pancakes', '2 medium (4")', 180, 5, 28, 5],
  ['Bacon', '2 slices', 86, 6, 0, 6.7],
  ['Turkey sausage', '2 links', 110, 10, 1, 7],
  ['Avocado toast', '1 slice', 230, 6, 22, 14],
  ['Peanut butter', '2 tbsp', 190, 7, 7, 16],
  ['Almond butter', '2 tbsp', 196, 7, 6, 18],
  ['Butter', '1 tsp', 34, 0, 0, 3.8],
  ['Cream cheese', '1 tbsp', 50, 1, 1, 5],
  ['Coffee, black', '1 cup', 2, 0.3, 0, 0],
  ['Coffee with milk & sugar', '1 cup', 60, 1.5, 9, 1.5],
  ['Latte, 2% milk', '12 oz', 150, 10, 15, 6],
  ['Orange juice', '1 cup', 112, 1.7, 26, 0.5],
  ['Protein shake (typical)', '1 scoop + water', 120, 24, 3, 1.5],
  ['Smoothie, fruit', '16 oz', 260, 4, 60, 1],
  // Fruit
  ['Apple', '1 medium', 95, 0.5, 25, 0.3],
  ['Banana', '1 medium', 105, 1.3, 27, 0.4],
  ['Orange', '1 medium', 62, 1.2, 15, 0.2],
  ['Strawberries', '1 cup', 49, 1, 12, 0.5],
  ['Blueberries', '1 cup', 84, 1.1, 21, 0.5],
  ['Grapes', '1 cup', 104, 1.1, 27, 0.2],
  ['Avocado', '½ fruit', 120, 1.5, 6, 11],
  ['Pineapple', '1 cup', 82, 0.9, 22, 0.2],
  ['Watermelon', '1 cup', 46, 0.9, 11.5, 0.2],
  // Vegetables
  ['Broccoli, cooked', '1 cup', 55, 3.7, 11, 0.6],
  ['Spinach, raw', '2 cups', 14, 1.7, 2.2, 0.2],
  ['Mixed salad greens', '2 cups', 15, 1.2, 3, 0.2],
  ['Carrots', '1 cup', 52, 1.2, 12, 0.3],
  ['Green beans', '1 cup', 44, 2.4, 10, 0.4],
  ['Sweet potato, baked', '1 medium', 103, 2.3, 24, 0.2],
  ['Potato, baked', '1 medium', 160, 4.3, 37, 0.2],
  ['Corn', '1 ear', 90, 3.3, 19, 1.4],
  ['Roasted vegetables with oil', '1 cup', 120, 3, 14, 6],
  // Proteins
  ['Chicken breast, grilled', '4 oz (113 g)', 187, 35, 0, 4],
  ['Chicken thigh, roasted', '4 oz', 235, 28, 0, 13],
  ['Salmon, baked', '4 oz', 233, 25, 0, 14],
  ['Tuna, canned in water', '1 can (5 oz)', 120, 26, 0, 1],
  ['Shrimp, cooked', '4 oz', 112, 27, 0, 0.3],
  ['Tilapia / white fish', '4 oz', 145, 30, 0, 3],
  ['Ground beef 90% lean, cooked', '4 oz', 245, 28, 0, 14],
  ['Steak, sirloin', '4 oz', 230, 30, 0, 12],
  ['Ground turkey, cooked', '4 oz', 230, 27, 0, 13],
  ['Pork chop', '4 oz', 210, 30, 0, 9],
  ['Tofu, firm', '½ cup', 180, 20, 4, 11],
  ['Black beans', '½ cup', 114, 7.6, 20, 0.5],
  ['Lentils, cooked', '½ cup', 115, 9, 20, 0.4],
  ['Chickpeas', '½ cup', 134, 7, 22, 2],
  ['Cottage cheese, low-fat', '½ cup', 90, 12, 5, 2.5],
  ['Deli turkey', '3 oz', 90, 15, 3, 1.5],
  // Grains & sides
  ['White rice, cooked', '1 cup', 205, 4.3, 45, 0.4],
  ['Brown rice, cooked', '1 cup', 216, 5, 45, 1.8],
  ['Quinoa, cooked', '1 cup', 222, 8, 39, 3.6],
  ['Pasta, cooked', '1 cup', 220, 8, 43, 1.3],
  ['Tortilla, flour (8")', '1 tortilla', 140, 4, 24, 3.5],
  ['Tortilla, corn', '2 small', 104, 2.8, 22, 1.4],
  ['Dinner roll', '1 roll', 110, 3, 19, 2],
  ['Sandwich bread, whole wheat', '2 slices', 160, 8, 28, 2],
  ['French fries', 'medium serving', 365, 4, 48, 17],
  // Meals
  ['Turkey sandwich', '1 sandwich', 350, 24, 38, 10],
  ['Chicken Caesar salad', '1 bowl', 470, 33, 14, 31],
  ['Cheeseburger', '1 burger', 535, 30, 40, 28],
  ['Pizza, cheese', '1 slice (14")', 285, 12, 36, 10],
  ['Burrito bowl (chicken, rice, beans)', '1 bowl', 650, 42, 75, 18],
  ['Sushi roll (California)', '8 pieces', 260, 9, 38, 7],
  ['Spaghetti with meat sauce', '1.5 cups', 480, 24, 60, 15],
  ['Chicken stir-fry with rice', '1 plate', 550, 32, 65, 15],
  ['Soup, chicken noodle', '1 cup', 90, 6, 10, 2.5],
  ['Grilled cheese', '1 sandwich', 390, 14, 30, 24],
  // Snacks & dairy
  ['Almonds', '¼ cup (1 oz)', 164, 6, 6, 14],
  ['Cashews', '1 oz', 157, 5, 9, 12],
  ['String cheese', '1 stick', 80, 7, 1, 6],
  ['Cheddar cheese', '1 oz', 113, 7, 0.4, 9],
  ['Hummus', '2 tbsp', 70, 2, 4, 5],
  ['Baby carrots with hummus', '10 carrots + 2 tbsp', 105, 3, 12, 5],
  ['Protein bar (typical)', '1 bar', 200, 20, 22, 7],
  ['Granola bar', '1 bar', 140, 3, 22, 5],
  ['Rice cake', '1 cake', 35, 0.7, 7.3, 0.3],
  ['Popcorn, air-popped', '3 cups', 93, 3, 19, 1],
  ['Potato chips', '1 oz', 152, 2, 15, 10],
  ['Dark chocolate', '1 oz', 170, 2, 13, 12],
  ['Cookie, chocolate chip', '1 medium', 150, 2, 20, 7],
  ['Ice cream', '½ cup', 137, 2.3, 16, 7],
  ['Milk, 2%', '1 cup', 122, 8, 12, 4.8],
  ['Milk, skim', '1 cup', 83, 8, 12, 0.2],
  ['Almond milk, unsweetened', '1 cup', 30, 1, 1, 2.5],
  ['Olive oil', '1 tbsp', 119, 0, 0, 13.5],
  ['Salad dressing, ranch', '2 tbsp', 130, 0.4, 2, 13],
  ['Salad dressing, vinaigrette', '2 tbsp', 90, 0, 3, 9],
  // Drinks
  ['Soda, regular', '12 oz can', 140, 0, 39, 0],
  ['Wine, red or white', '5 oz glass', 123, 0.1, 4, 0],
  ['Beer, regular', '12 oz', 153, 1.6, 13, 0],
  ['Sparkling water', '12 oz', 0, 0, 0, 0],
];

const BASE_CAT = 'Common foods';
const seen = new Set();
const ALL = [];
for (const r of RAW) { seen.add(r[0].toLowerCase() + '|' + r[1]); ALL.push([...r.slice(0, 6), '', BASE_CAT]); }
for (const [cat, rows] of Object.entries(MORE)) {
  for (const r of rows) {
    const k = r[0].toLowerCase() + '|' + r[1];
    if (seen.has(k)) continue;
    seen.add(k);
    ALL.push([r[0], r[1], r[2], r[3], r[4], r[5], r[6] || '', cat]);
  }
}

// LB7: the same food listed twice with the same serving. The second copy stays in the list (ids must never shift) but search skips it.
const TWINS = new Set(['pita bread, whole wheat|1 pita', 'tortilla chips|1 oz', 'applesauce pouch|1 pouch', 'green tea|8 oz', 'hard seltzer|12 oz', 'chicken caesar salad|1 entree salad', 'cobb salad|1 entree salad']);

// Existing items keep their ids (f0..f127) so saved data stays valid; new foods continue the sequence.
export const FOODS = ALL.map(([name, serving, calories, protein, carbs, fat, alias, category], i) => ({
  id: 'f' + i, name, serving, calories, protein, carbs, fat, category, ...(TWINS.has(name.toLowerCase() + '|' + serving) ? { _twin: true } : {}),
  _n: norm(name), _nw: words(name), _w: words(name + ' ' + alias + ' ' + category), _a: norm(alias),
}));

export const FOOD_CATEGORIES = [BASE_CAT, ...Object.keys(MORE)];

function norm(t) {
  return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function stem(w) {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 4 && /(ches|shes|sses|xes|oes)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}
function words(t) { return norm(t).split(' ').filter(Boolean).map(stem); }

export function editDist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let lo = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < lo) lo = cur[j];
    }
    if (lo > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

// Score one query word against a food's words: 3 = whole word, 2 = prefix, 1 = typo-tolerant, 0 = no match.
function wordScore(qw, fw) {
  let best = 0;
  for (const w of fw) {
    if (w === qw) return 3;
    if (qw.length >= 2 && w.startsWith(qw)) best = Math.max(best, 2);
    else if (qw.length >= 4 && best < 1) {
      const max = qw.length >= 7 ? 2 : 1;
      if (editDist(qw, w.slice(0, qw.length + 1), max) <= max || editDist(qw, w, max) <= max) best = 1;
    }
  }
  return best;
}

// KK5 persona 32: people type what they ate ("2 eggs", "1 cup rice", "a banana"). The amount is not part of the food's name.
const QTY_WORDS = new Set(['a', 'an', 'some', 'of', 'half', 'one', 'two', 'three', 'four', 'cup', 'cups', 'tbsp', 'tsp', 'tablespoon', 'tablespoons', 'teaspoon', 'teaspoons', 'oz', 'g', 'gram', 'grams', 'slice', 'slices', 'piece', 'pieces', 'bowl', 'glass', 'serving', 'servings', 'the']);
export function withoutAmount(qn) {
  const w = qn.split(' ').filter(Boolean);
  const kept = w.filter((x) => !(/^\d+(\.\d+)?$/.test(x) || QTY_WORDS.has(x)));
  return kept.length ? kept.join(' ') : qn;
}
// KK5 persona 60: dictation gives a whole sentence ("two scrambled eggs and a slice of toast with butter"). When the whole phrase matches nothing, look up each part on its own.
const FILLER = new Set(['i', 'had', 'ate', 'have', 'just', 'my', 'the', 'about', 'slice', 'slices', 'piece', 'pieces', 'bowl', 'glass', 'for', 'breakfast', 'lunch', 'dinner', 'snack', 'today', 'this', 'morning', 'and', 'with', 'plus', 'then', 'also']);
function searchParts(q, limit) {
  const parts = String(q).toLowerCase().split(/[,;.]|\band\b|\bwith\b|\bplus\b|\bthen\b|\balso\b/).map((x) => norm(x).split(' ').filter((w) => w && !FILLER.has(w)).join(' ')).filter(Boolean);
  const out = [], seen = new Set();
  for (const part of parts.slice(0, 6)) for (const f of searchFoods(part, 2, true)) if (!seen.has(f)) { seen.add(f); out.push(f); }
  return out.slice(0, limit);
}
// near: no food has every word -> the 6 with the most words (.close is true).
export function searchFoods(q, limit = 30, noParts = false, near = false) {
  const qn = withoutAmount(norm(q || ''));
  if (!qn) return [];
  const qw = qn.split(' ').map(stem);
  const out = [], part = [];
  for (const f of FOODS) {
    if (f._twin) continue;
    let total = 0, hit = 0;
    for (const w of qw) {
      const sc = wordScore(w, f._w);
      if (!sc && !near) break;
      if (sc) hit++, total += sc;
    }
    if (hit < qw.length) { if (hit) part.push([hit * 9 + total + qw.filter((w) => f._nw.includes(w)).length * 2 - f._n.length / 100, f]); continue; }
    let score = total;
    // Words found in the food's own name count extra (category-only matches rank lower)
    for (const w of qw) if (f._nw.includes(w)) score += 1.5;
    if (f._nw[0] && qw.includes(f._nw[0])) score += 4;
    // Compare against both what was typed and its singular form ("eggs" -> "egg")
    const qs = qw.join(' ');
    if (f._n === qn || f._n === qs) score += 30;
    else if (f._n.startsWith(qn) || f._n.startsWith(qs)) score += 15;
    else if (f._a && (f._a.split(' ').includes(qn) || f._a.split(' ').includes(qs))) score += 8;
    else if (f._n.includes(qn) || f._n.includes(qs)) score += 6;
    // The plain staple first: "Egg, large" for "egg", "Apple" for "apples"
    const head = norm(f.name.split(',')[0]);
    if (head === qn || head === qs) score += 12;
    if (f.category === BASE_CAT) score += 3;
    // Prefer short names (the plain food) and the everyday list over restaurant items on ties
    score -= f._n.length / 100;
    if (f.category === 'Restaurants') score -= 0.5;
    out.push([score, f]);
  }
  const top = (l, n) => l.sort((a, b) => b[0] - a[0]).slice(0, n).map(([, f]) => f);
  if (!out.length && !noParts) {
    const p = searchParts(q, limit);
    if (p.length || !near) return p;
    const c = top(part, 6);
    c.close = true;
    return c;
  }
  return top(out, limit);
}
