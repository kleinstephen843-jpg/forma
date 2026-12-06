// Simple meal ideas: about 54 easy, high-protein meals built from foods already in the database.
// Pure helpers (no UI). Tested in tests/mealideas.mjs.
// Each idea: [id, slot, name, hint, [[food name, servings], ...]]  (slot: breakfast|lunch|dinner|snacks)
const IDEAS = [
  ['b1', 'breakfast', 'Greek yogurt with berries and nuts', 'Spoon berries and a few walnuts over the yogurt.', [['Greek yogurt, plain nonfat', 1], ['Blueberries', 0.5], ['Walnuts', 0.5]]],
  ['b2', 'breakfast', 'Scrambled eggs and whole wheat toast', 'Three eggs, one slice of toast, and a piece of fruit.', [['Egg, scrambled with butter', 1.5], ['Toast, whole wheat', 1], ['Orange', 1]]],
  ['b3', 'breakfast', 'Oatmeal with protein and banana', 'Stir a scoop of protein powder into warm oatmeal, then slice a banana on top.', [['Oatmeal, cooked with water', 1], ['Protein powder, whey', 1], ['Banana', 1]]],
  ['b4', 'breakfast', 'Cottage cheese and fruit bowl', 'Cold, creamy and ready in a minute.', [['Cottage cheese, low-fat', 2], ['Strawberries', 1], ['Almonds', 0.5]]],
  ['b5', 'breakfast', 'Avocado toast with eggs', 'Mash the avocado on toast and top with boiled eggs.', [['Avocado toast', 1], ['Egg, large (boiled or poached)', 3]]],
  ['b6', 'breakfast', 'Peanut butter banana toast', 'With a glass of milk. A quick one when you are on the go.', [['Toast, whole wheat', 2], ['Peanut butter', 1], ['Banana', 1], ['Milk, skim', 1]]],
  ['b7', 'breakfast', 'Veggie omelet with fruit', 'Three eggs with whatever vegetables you have.', [['Omelet, cheese & veggie', 1], ['Blueberries', 0.5]]],
  ['b8', 'breakfast', 'Protein smoothie', 'Blend the shake with the banana and berries and a little ice.', [['Premier Protein shake', 1], ['Banana', 1], ['Strawberries', 0.5]]],
  ['b9', 'breakfast', 'Overnight oats with berries', 'Stir it together at night; breakfast is waiting in the fridge.', [['Oats, rolled, dry', 1], ['Milk, skim', 0.5], ['Greek yogurt, plain nonfat', 0.67], ['Chia seeds', 1], ['Raspberries', 0.5]]],
  ['b10', 'breakfast', 'Spinach and pepper egg muffin cups', 'Bake six at once and warm them up all week.', [['Egg, large (boiled or poached)', 3], ['Spinach, raw', 0.5], ['Bell pepper, raw', 0.5], ['Cheddar cheese', 0.5]]],
  ['b11', 'breakfast', 'Cottage cheese pancakes with blueberries', 'Blend, pour, flip. Soft little pancakes with plenty of protein.', [['Cottage cheese, low-fat', 1], ['Egg, large (boiled or poached)', 2], ['Oats, rolled, dry', 0.5], ['Olive oil', 0.33], ['Blueberries', 0.5]]],
  ['b12', 'breakfast', 'Egg and black bean breakfast burrito', 'Scrambled eggs, beans, cheese and salsa rolled up warm.', [['Tortilla, flour (8")', 1], ['Egg, scrambled with butter', 1], ['Canned black beans, drained', 0.5], ['Cheddar cheese', 0.5], ['Salsa', 1]]],
  ['b13', 'breakfast', 'Egg and cheese English muffin', 'A homemade breakfast sandwich, with strawberries on the side.', [['English muffin, whole wheat', 1], ['Egg, fried in oil', 2], ['Cheddar cheese', 0.5], ['Strawberries', 1]]],
  ['b14', 'breakfast', 'Tofu scramble with toast', 'No eggs and no dairy: tofu, mushrooms and spinach in one pan.', [['Tofu, firm', 1], ['Spinach, raw', 0.5], ['Mushrooms, raw', 0.5], ['Olive oil', 0.33], ['Toast, whole wheat', 1]]],
  ['b15', 'breakfast', 'Ricotta toast with strawberries', 'Creamy ricotta on warm toast, topped with fruit.', [['Toast, whole wheat', 2], ['Ricotta, part-skim', 1], ['Strawberries, sliced', 0.5]]],
  ['b16', 'breakfast', 'Turkey sausage, eggs and berries', 'A cooked breakfast in one pan, ready in about 12 minutes.', [['Turkey sausage', 1], ['Egg, fried in oil', 2], ['Blueberries', 0.5]]],
  ['l1', 'lunch', 'Chicken salad plate', 'Chicken on mixed greens with tomatoes and a light dressing.', [['Chicken breast, grilled', 1], ['Mixed salad greens', 2], ['Cherry tomatoes', 0.5], ['Salad dressing, vinaigrette', 1]]],
  ['l2', 'lunch', 'Tuna salad on greens', 'Scoop the tuna salad over greens, with crackers on the side.', [['Tuna salad', 1], ['Mixed salad greens', 2], ['Crackers, Triscuit', 1]]],
  ['l3', 'lunch', 'Turkey and cheese wrap', 'Roll turkey, cheese and greens in a whole wheat wrap.', [['Wrap, whole wheat (10")', 1], ['Deli turkey', 1.5], ['Swiss cheese', 1], ['Spinach, raw', 1]]],
  ['l4', 'lunch', 'Lentil soup and a side of cottage cheese', 'Warm and filling, and easy to make ahead.', [['Lentil soup', 1.5], ['Cottage cheese, low-fat', 1], ['Pear', 1]]],
  ['l5', 'lunch', 'Egg salad sandwich and cottage cheese', 'A classic, with a little cottage cheese and carrots.', [['Egg salad sandwich', 1], ['Cottage cheese, low-fat', 1], ['Carrots', 1]]],
  ['l6', 'lunch', 'Quinoa chickpea bowl', 'Quinoa, chickpeas, cucumber and feta with olive oil.', [['Quinoa, cooked', 1], ['Canned chickpeas, drained', 1], ['Cucumber', 1], ['Feta cheese', 1], ['Olive oil', 1]]],
  ['l7', 'lunch', 'Salmon and avocado salad', 'Canned or leftover salmon over greens with avocado.', [['Salmon, canned', 1.5], ['Mixed salad greens', 2], ['Avocado', 1], ['Salad dressing, vinaigrette', 1]]],
  ['l8', 'lunch', 'Hummus and veggie plate with cheese', 'Dip, crunch and a little cheese, no cooking.', [['Hummus, store-bought', 1], ['Carrots', 1], ['Cucumber', 1], ['String cheese', 2], ['Pita bread, whole wheat', 1]]],
  ['l9', 'lunch', 'Chicken noodle soup', 'A warm pot of soup made with ready-cooked chicken.', [['Chicken breast, rotisserie, no skin', 1], ['Pasta, cooked', 0.5], ['Carrots', 0.5], ['Celery', 1], ['Onion, raw', 0.5], ['Olive oil', 0.33], ['Vegetable broth', 2]]],
  ['l10', 'lunch', 'Tuna and white bean salad', 'Two cans, a lemon and a handful of greens. No cooking.', [['Tuna, canned in water', 1], ['White beans / cannellini', 1], ['Cherry tomatoes', 0.5], ['Mixed salad greens', 1], ['Olive oil', 1], ['Lemon juice', 1]]],
  ['l11', 'lunch', 'Chicken and hummus pita', 'Hummus, chicken and crunchy vegetables tucked into a pita pocket.', [['Pita bread, whole wheat', 1], ['Chicken breast, rotisserie, no skin', 0.75], ['Hummus, store-bought', 1], ['Cucumber', 0.5], ['Tomato, raw', 0.5]]],
  ['l12', 'lunch', 'Chicken burrito bowl', 'Rice, chicken, beans and corn in one bowl, with salsa on top.', [['Brown rice, cooked', 0.75], ['Chicken breast, grilled', 1], ['Black beans', 1], ['Corn, canned', 0.5], ['Salsa', 1], ['Avocado', 0.5]]],
  ['l13', 'lunch', 'Minestrone with white beans and toast', 'Extra beans and parmesan turn a simple soup into a filling lunch.', [['Soup, minestrone', 2], ['White beans / cannellini', 1], ['Parmesan, grated', 1], ['Bread, sourdough', 1]]],
  ['l14', 'lunch', 'Open tuna melt', 'Tuna and melted cheese on toast, hot from the oven.', [['Bread, multigrain / Dave\'s Killer', 2], ['Tuna, canned in water', 1], ['Mayonnaise, light', 1], ['Cheddar cheese', 1], ['Celery', 0.5], ['Tomato, raw', 0.5]]],
  ['l15', 'lunch', 'Chicken Caesar wrap', 'Chicken, crisp lettuce and parmesan rolled up. No cooking.', [['Wrap, whole wheat (10")', 1], ['Chicken breast, rotisserie, no skin', 1], ['Lettuce, romaine', 1], ['Parmesan, grated', 1], ['Salad dressing, Caesar', 0.5]]],
  ['l16', 'lunch', 'Cobb salad', 'A big salad in tidy stripes: chicken, egg, avocado and turkey bacon.', [['Lettuce, romaine', 1], ['Chicken breast, rotisserie, no skin', 1], ['Egg, hard-boiled', 0.5], ['Avocado', 1], ['Cherry tomatoes', 0.5], ['Turkey bacon', 1], ['Salad dressing, vinaigrette', 1]]],
  ['d1', 'dinner', 'Baked salmon, sweet potato and broccoli', 'One tray in the oven, about 20 minutes.', [['Salmon, baked', 1], ['Sweet potato, baked', 1], ['Broccoli, cooked', 1]]],
  ['d2', 'dinner', 'Chicken, brown rice and green beans', 'Simple and balanced.', [['Chicken breast, baked', 0.75], ['Brown rice, cooked', 1], ['Green beans', 1]]],
  ['d3', 'dinner', 'Turkey burger with a side salad', 'No bun needed, or use a whole wheat one.', [['Turkey burger', 1], ['Mixed salad greens', 2], ['Salad dressing, vinaigrette', 1], ['Sweet potato, baked', 1]]],
  ['d4', 'dinner', 'Shrimp and veggie stir-fry over rice', 'Shrimp, frozen vegetables and a splash of soy sauce.', [['Shrimp, cooked', 1], ['Brown rice, cooked', 1], ['Broccoli, cooked', 1], ['Olive oil', 1]]],
  ['d5', 'dinner', 'Baked cod with quinoa and asparagus', 'Light, tender and quick.', [['Cod, baked', 1.25], ['Quinoa, cooked', 1], ['Asparagus, cooked', 1]]],
  ['d6', 'dinner', 'Lean beef and black bean bowl', 'Beef, beans, rice and salsa.', [['Ground beef 90% lean, cooked', 1], ['Black beans', 1], ['Brown rice, cooked', 0.75], ['Salsa', 1]]],
  ['d7', 'dinner', 'Tofu and vegetable bowl', 'Crisp the tofu in a pan, then add rice and vegetables.', [['Tofu, firm', 1], ['Brown rice, cooked', 1], ['Broccoli, cooked', 1], ['Olive oil', 1]]],
  ['d8', 'dinner', 'Pork tenderloin with sweet potato and greens', 'Slice it thin and it stretches further.', [['Pork tenderloin', 1], ['Sweet potato, baked', 1], ['Spinach, cooked', 1]]],
  ['d9', 'dinner', 'Sheet-pan chicken thighs, potato and green beans', 'Everything roasts on one tray while you put your feet up.', [['Chicken thigh, roasted', 1.25], ['Potato, baked', 1], ['Green beans', 1], ['Olive oil', 0.67]]],
  ['d10', 'dinner', 'One-pot turkey chili', 'A warm pot of chili with beans. Tomorrow\'s bowl is already made.', [['Ground turkey, cooked', 0.75], ['Kidney beans', 1.5], ['Canned diced tomatoes', 1.75], ['Onion, raw', 0.5], ['Bell pepper, raw', 0.5], ['Olive oil', 0.33]]],
  ['d11', 'dinner', 'Chicken and broccoli stir-fry', 'Tender chicken and bright broccoli in a simple soy and honey sauce, over rice.', [['Chicken breast, grilled', 1], ['Broccoli, cooked', 1], ['Brown rice, cooked', 0.75], ['Soy sauce', 1], ['Honey', 0.33], ['Vegetable / canola oil', 0.67]]],
  ['d12', 'dinner', 'Slow cooker salsa chicken bowl', 'Four things in the slow cooker, then walk away. Makes four dinners.', [['Chicken breast, grilled', 1], ['Salsa', 2], ['Black beans, canned', 0.75], ['Corn, canned', 0.5], ['Brown rice, cooked', 0.75]]],
  ['d13', 'dinner', 'Baked lemon tilapia with rice and green beans', 'Mild white fish with lemon, baked on one tray in about 15 minutes.', [['Tilapia / white fish', 1.5], ['Basmati rice, cooked', 0.75], ['Green beans', 1], ['Olive oil', 0.67], ['Lemon juice', 1]]],
  ['d14', 'dinner', 'Sheet-pan shrimp fajitas', 'Shrimp, peppers and onion roasted on a tray, then wrapped in warm tortillas.', [['Shrimp, cooked', 1], ['Bell pepper, raw', 1], ['Onion, raw', 1], ['Olive oil', 0.67], ['Tortilla, flour (8")', 2], ['Salsa', 1], ['Avocado', 0.5]]],
  ['d15', 'dinner', 'One-pot turkey spaghetti', 'The pasta cooks right in the sauce, so there is one pot and no draining.', [['Ground turkey, cooked', 0.75], ['Pasta, whole wheat, cooked', 1], ['Jarred marinara sauce', 1.5], ['Spinach, raw', 0.5], ['Parmesan, grated', 1], ['Olive oil', 0.33]]],
  ['d16', 'dinner', 'Beef and vegetable stir-fry', 'Lean ground beef and a bag of frozen vegetables, over rice in 20 minutes.', [['Ground beef 90% lean, cooked', 0.75], ['Frozen stir-fry vegetables', 1.5], ['White rice, cooked', 0.75], ['Soy sauce', 1], ['Vegetable / canola oil', 0.33]]],
  ['s1', 'snacks', 'Apple and peanut butter', 'The classic.', [['Apple slices with peanut butter', 1]]],
  ['s2', 'snacks', 'Cheese and whole grain crackers', 'A little cheese, a little crunch.', [['String cheese', 2], ['Whole grain crackers', 1]]],
  ['s3', 'snacks', 'Greek yogurt and a handful of almonds', 'Cool, creamy and crunchy.', [['Greek yogurt, plain nonfat', 1], ['Almonds', 0.5]]],
  ['s4', 'snacks', 'Hard-boiled eggs and fruit', 'Make a few on Sunday so they are ready.', [['Egg, hard-boiled', 1], ['Apple', 1]]],
  ['s5', 'snacks', 'Edamame with sea salt', 'Warm from the microwave in two minutes.', [['Edamame, shelled', 2]]],
  ['s6', 'snacks', 'Protein shake and a banana', 'Handy after a workout.', [['Fairlife protein shake', 1], ['Banana', 1]]],
];

// Browse filters for the Meal ideas sheet. quick: ready in 10 minutes or less of work (the first number in the recipe's time);
// nocook: no stove, oven or microwave; veg: no meat or fish; onepan: all the cooking happens in one pan, pot, tray or bowl
// (a toaster or a microwave rice pouch does not count as a second pan). tests/mealideas.mjs checks quick and nocook against the recipe times.
export const FILTERS = [['quick', '10 minutes'], ['nocook', 'No cooking'], ['veg', 'Vegetarian'], ['onepan', 'One pan']];
const TAGS = {
  b1: 'quick nocook veg', b2: 'quick veg onepan', b3: 'quick veg onepan', b4: 'quick nocook veg', b5: 'veg onepan', b6: 'quick veg', b7: 'quick veg onepan', b8: 'quick nocook veg',
  b9: 'quick nocook veg', b10: 'veg onepan', b11: 'veg onepan', b12: 'veg onepan', b13: 'quick veg onepan', b14: 'veg onepan', b15: 'quick veg', b16: 'onepan',
  l1: 'onepan', l2: 'quick nocook', l3: 'quick nocook', l4: 'quick veg onepan', l5: 'veg onepan', l6: 'veg onepan', l7: 'quick nocook', l8: 'quick nocook veg',
  l9: 'onepan', l10: 'quick nocook', l11: 'quick nocook', l12: 'onepan', l13: 'quick veg onepan', l14: 'onepan', l15: 'quick nocook', l16: '',
  d1: 'onepan', d2: '', d3: 'onepan', d4: 'onepan', d5: 'onepan', d6: 'onepan', d7: 'veg onepan', d8: '',
  d9: 'onepan', d10: 'onepan', d11: 'onepan', d12: 'onepan', d13: 'onepan', d14: 'onepan', d15: 'onepan', d16: 'onepan',
  s1: 'quick nocook veg', s2: 'quick nocook veg', s3: 'quick nocook veg', s4: 'veg onepan', s5: 'quick veg onepan', s6: 'quick nocook veg',
};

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
