// Simple meal ideas: ~30 easy, high-protein meals built from foods already in the database.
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
  ['l1', 'lunch', 'Chicken salad plate', 'Chicken on mixed greens with tomatoes and a light dressing.', [['Chicken breast, grilled', 1], ['Mixed salad greens', 2], ['Cherry tomatoes', 0.5], ['Salad dressing, vinaigrette', 1]]],
  ['l2', 'lunch', 'Tuna salad on greens', 'Scoop the tuna salad over greens, with crackers on the side.', [['Tuna salad', 1], ['Mixed salad greens', 2], ['Crackers, Triscuit', 1]]],
  ['l3', 'lunch', 'Turkey and cheese wrap', 'Roll turkey, cheese and greens in a whole wheat wrap.', [['Wrap, whole wheat (10")', 1], ['Deli turkey', 1.5], ['Swiss cheese', 1], ['Spinach, raw', 1]]],
  ['l4', 'lunch', 'Lentil soup and a side of cottage cheese', 'Warm and filling, and easy to make ahead.', [['Lentil soup', 1.5], ['Cottage cheese, low-fat', 1], ['Pear', 1]]],
  ['l5', 'lunch', 'Egg salad sandwich and cottage cheese', 'A classic, with a little cottage cheese and carrots.', [['Egg salad sandwich', 1], ['Cottage cheese, low-fat', 1], ['Carrots', 1]]],
  ['l6', 'lunch', 'Quinoa chickpea bowl', 'Quinoa, chickpeas, cucumber and feta with olive oil.', [['Quinoa, cooked', 1], ['Canned chickpeas, drained', 1], ['Cucumber', 1], ['Feta cheese', 1], ['Olive oil', 1]]],
  ['l7', 'lunch', 'Salmon and avocado salad', 'Canned or leftover salmon over greens with avocado.', [['Salmon, canned', 1.5], ['Mixed salad greens', 2], ['Avocado', 1], ['Salad dressing, vinaigrette', 1]]],
  ['l8', 'lunch', 'Hummus and veggie plate with cheese', 'Dip, crunch and a little cheese, no cooking.', [['Hummus, store-bought', 1], ['Carrots', 1], ['Cucumber', 1], ['String cheese', 2], ['Pita bread, whole wheat', 1]]],
  ['d1', 'dinner', 'Baked salmon, sweet potato and broccoli', 'One tray in the oven, about 20 minutes.', [['Salmon, baked', 1], ['Sweet potato, baked', 1], ['Broccoli, cooked', 1]]],
  ['d2', 'dinner', 'Chicken, brown rice and green beans', 'Simple and balanced.', [['Chicken breast, baked', 0.75], ['Brown rice, cooked', 1], ['Green beans', 1]]],
  ['d3', 'dinner', 'Turkey burger with a side salad', 'No bun needed, or use a whole wheat one.', [['Turkey burger', 1], ['Mixed salad greens', 2], ['Salad dressing, vinaigrette', 1], ['Sweet potato, baked', 1]]],
  ['d4', 'dinner', 'Shrimp and veggie stir-fry over rice', 'Shrimp, frozen vegetables and a splash of soy sauce.', [['Shrimp, cooked', 1], ['Brown rice, cooked', 1], ['Broccoli, cooked', 1], ['Olive oil', 1]]],
  ['d5', 'dinner', 'Baked cod with quinoa and asparagus', 'Light, tender and quick.', [['Cod, baked', 1.25], ['Quinoa, cooked', 1], ['Asparagus, cooked', 1]]],
  ['d6', 'dinner', 'Lean beef and black bean bowl', 'Beef, beans, rice and salsa.', [['Ground beef 90% lean, cooked', 1], ['Black beans', 1], ['Brown rice, cooked', 0.75], ['Salsa', 1]]],
  ['d7', 'dinner', 'Tofu and vegetable bowl', 'Crisp the tofu in a pan, then add rice and vegetables.', [['Tofu, firm', 1], ['Brown rice, cooked', 1], ['Broccoli, cooked', 1], ['Olive oil', 1]]],
  ['d8', 'dinner', 'Pork tenderloin with sweet potato and greens', 'Slice it thin and it stretches further.', [['Pork tenderloin', 1], ['Sweet potato, baked', 1], ['Spinach, cooked', 1]]],
  ['s1', 'snacks', 'Apple and peanut butter', 'The classic.', [['Apple slices with peanut butter', 1]]],
  ['s2', 'snacks', 'Cheese and whole grain crackers', 'A little cheese, a little crunch.', [['String cheese', 2], ['Whole grain crackers', 1]]],
  ['s3', 'snacks', 'Greek yogurt and a handful of almonds', 'Cool, creamy and crunchy.', [['Greek yogurt, plain nonfat', 1], ['Almonds', 0.5]]],
  ['s4', 'snacks', 'Hard-boiled eggs and fruit', 'Make a few on Sunday so they are ready.', [['Egg, hard-boiled', 1], ['Apple', 1]]],
  ['s5', 'snacks', 'Edamame with sea salt', 'Warm from the microwave in two minutes.', [['Edamame, shelled', 2]]],
  ['s6', 'snacks', 'Protein shake and a banana', 'Handy after a workout.', [['Fairlife protein shake', 1], ['Banana', 1]]],
];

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
    out.push({ id, slot, name, hint, items, ...tot });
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
