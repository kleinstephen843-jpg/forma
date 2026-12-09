import { DEEP } from './recipes-deep.js';
import { MORE_RECIPES } from './recipes-more.js';
import { MED_RECIPES } from './recipes-med.js';
import { WEEK_RECIPES } from './recipes-week.js';
import { PAN_RECIPES } from './recipes-pan.js';
// Step-by-step "how to make it" for every meal idea (ids match js/mealideas.js).
// Written for someone who has never cooked: plain words, one action per step, times and heat levels spelled out.
// Each: { time, need: [what to get out], steps: [...], tip? , video? (YouTube search words) }
export const RECIPES = {
  b1: { time: '2 min, no cooking', need: ['1 small tub plain Greek yogurt', 'A handful of blueberries (fresh or frozen)', 'A small handful of walnuts', 'A bowl and a spoon'],
    steps: ['Spoon the yogurt into a bowl.', 'Rinse the blueberries under cold water and put them on top. Frozen ones can go straight on.', 'Break the walnuts into pieces with your fingers and sprinkle them over.', 'Eat right away.'],
    tip: 'Too sour? Stir in a teaspoon of honey.' },
  b2: { time: '8 min', need: ['3 eggs', '1 slice whole wheat bread', '1 teaspoon butter', '1 orange', 'A small non-stick pan, a fork, a bowl, a toaster'],
    steps: ['Crack the eggs into a bowl. Add a pinch of salt and beat with a fork until all yellow.', 'Put the bread in the toaster.', 'Put the pan on the stove on medium-low heat. Add the butter and let it melt.', 'Pour in the eggs. Wait 20 seconds, then stir slowly with a spoon or spatula, scraping the bottom.', 'Keep stirring gently for 2 to 3 minutes. Take the pan off the heat when the eggs look soft and just set, not runny and not dry.', 'Put the eggs on a plate with the toast. Peel the orange and add it on the side.'],
    tip: 'Low heat is the secret. High heat makes eggs rubbery.' },
  b3: { time: '5 min', need: ['Half a cup of plain rolled oats', '1 cup water', '1 scoop protein powder', '1 banana', 'A microwave-safe bowl (a big one, oats bubble up)'],
    steps: ['Put the oats and water in the bowl.', 'Microwave for 2 minutes. Stir. If it is still watery, microwave 30 seconds more.', 'Let it sit for 1 minute so it is not boiling hot.', 'Stir in the protein powder until smooth. Add a splash of water or milk if it gets too thick.', 'Peel the banana, slice it and lay the slices on top.'],
    tip: 'Add the protein powder after cooking. If you cook it, it goes lumpy.' },
  b4: { time: '2 min, no cooking', need: ['1 cup low-fat cottage cheese', 'A handful of strawberries', 'A small handful of almonds', 'A bowl, a knife'],
    steps: ['Spoon the cottage cheese into a bowl.', 'Rinse the strawberries, cut off the green tops and slice them.', 'Put the strawberries and almonds on top.'] },
  b5: { time: '15 min', need: ['3 eggs', '1 slice whole wheat bread', 'Half a ripe avocado', 'Salt and pepper', 'A small pot, a toaster, a fork'],
    steps: ['Put the eggs in a small pot and cover them with cold water.', 'Put the pot on high heat until the water boils with big bubbles.', 'Turn the heat off, put a lid on and set a timer for 10 minutes.', 'While you wait, toast the bread. Cut the avocado in half, scoop one half onto the toast and mash it flat with a fork. Add a pinch of salt.', 'When the timer rings, pour out the hot water and run cold water over the eggs for a minute.', 'Tap each egg on the counter, peel off the shell, slice the eggs and lay them on the toast.'],
    tip: 'A ripe avocado gives a little when you press it gently.' },
  b6: { time: '3 min', need: ['2 slices whole wheat bread', '2 tablespoons peanut butter', '1 banana', '1 glass of milk', 'A toaster, a butter knife'],
    steps: ['Toast the bread.', 'Spread the peanut butter on both slices while they are warm.', 'Peel the banana, slice it and lay the slices on top.', 'Pour a glass of milk to go with it.'] },
  b7: { time: '10 min', need: ['3 eggs', 'A small handful of chopped vegetables (spinach, peppers, tomato or mushrooms)', 'A small handful of grated cheese', '1 teaspoon butter or oil', 'A handful of blueberries', 'A non-stick pan, a bowl, a fork, a spatula'],
    steps: ['Crack the eggs into a bowl, add a pinch of salt and beat with a fork.', 'Put the pan on medium heat with the butter or oil.', 'Add the vegetables and stir for 2 minutes until they soften.', 'Pour the eggs over the vegetables. Do not stir. Let it cook for 2 minutes until the edges look set.', 'Sprinkle the cheese over one half.', 'Slide the spatula under the other half and fold it over the cheese. Cook 1 more minute.', 'Slide it onto a plate and add the blueberries on the side.'],
    tip: 'If it breaks when you fold it, that is fine. It tastes the same.' },
  b8: { time: '3 min, no cooking', need: ['1 ready-made protein shake', '1 banana', 'A handful of strawberries', 'A few ice cubes', 'A blender'],
    steps: ['Pour the protein shake into the blender.', 'Peel the banana and break it into pieces. Rinse the strawberries and cut off the green tops. Add both.', 'Add the ice.', 'Put the lid on tight and blend for 30 seconds until smooth.', 'Pour into a glass.'],
    tip: 'No blender? Drink the shake and eat the fruit on the side.' },

  l1: { time: '15 min', need: ['1 chicken breast (or ready-cooked chicken)', '2 big handfuls of salad greens', 'A handful of cherry tomatoes', '2 tablespoons vinaigrette dressing', '1 teaspoon oil, salt and pepper', 'A pan, a knife, a plate'],
    steps: ['If your chicken is already cooked, skip to step 5.', 'Sprinkle salt and pepper on both sides of the chicken.', 'Heat the oil in a pan on medium heat. Add the chicken and cook for 6 to 7 minutes without moving it.', 'Flip it and cook 6 to 7 minutes more. Cut into the thickest part: it should be white all the way through with no pink, 165°F (74°C) if you have a food thermometer. Let it rest for 3 minutes.', 'Put the greens on a plate. Cut the tomatoes in half and add them.', 'Slice the chicken and lay it on top. Drizzle the dressing over.'],
    tip: 'Wash your hands and the cutting board after touching raw chicken.', video: 'how to cook chicken breast in a pan for beginners' },
  l2: { time: '5 min, no cooking', need: ['1 can of tuna in water', '1 tablespoon mayonnaise or plain Greek yogurt', '2 big handfuls of salad greens', 'A few whole grain crackers', 'A bowl, a fork, a can opener'],
    steps: ['Open the can and press the lid down to squeeze out the water over the sink.', 'Tip the tuna into a bowl. Add the mayonnaise or yogurt and a pinch of pepper. Mix with a fork.', 'Put the greens on a plate and scoop the tuna on top.', 'Add the crackers on the side.'],
    tip: 'A little chopped celery or pickle adds crunch.' },
  l3: { time: '3 min, no cooking', need: ['1 large whole wheat wrap', 'About 6 thin slices of deli turkey (4½ oz)', '1 slice Swiss cheese', 'A handful of spinach', 'Mustard or a little mayonnaise if you like'],
    steps: ['Lay the wrap flat on a plate.', 'Spread a thin line of mustard or mayonnaise down the middle if you like.', 'Lay the turkey, then the cheese, then the spinach in the middle.', 'Fold the bottom edge up, then roll it tightly from one side.', 'Cut it in half.'] },
  l4: { time: '5 min', need: ['1 can or carton of lentil soup', 'Half a cup of cottage cheese', '1 pear', 'A pot or a microwave-safe bowl'],
    steps: ['Pour the soup into a pot and warm it on medium heat for 4 to 5 minutes, stirring now and then, until it steams. Or microwave it in a bowl for 2 minutes, stir, then 1 minute more.', 'Spoon the cottage cheese into a small dish.', 'Rinse the pear and slice it.', 'Eat the soup with the cottage cheese and pear on the side.'],
    tip: 'Canned soup can be salty. Look for one that says "low sodium".' },
  l5: { time: '20 min (or 5 with ready-boiled eggs)', need: ['2 eggs', '1 tablespoon mayonnaise or plain Greek yogurt', '2 slices whole wheat bread', 'Half a cup of cottage cheese', 'A handful of baby carrots', 'A small pot, a bowl, a fork'],
    steps: ['Put the eggs in a small pot, cover with cold water and bring to a boil on high heat.', 'Turn the heat off, cover with a lid and wait 10 minutes.', 'Cool the eggs under cold running water, then peel them.', 'Put the eggs in a bowl and mash with a fork. Mix in the mayonnaise or yogurt, a pinch of salt and pepper.', 'Spread it on one slice of bread and put the other slice on top.', 'Serve with the cottage cheese and carrots.'] },
  l6: { time: '20 min (5 with ready-cooked quinoa)', need: ['A third of a cup of dry quinoa (or a pouch of cooked quinoa)', 'Half a can of chickpeas', 'Half a cucumber', 'A small handful of crumbled feta', '1 tablespoon olive oil, a squeeze of lemon', 'A small pot with a lid, a strainer, a bowl'],
    steps: ['Rinse the quinoa in a strainer under cold water.', 'Put it in a pot with ⅔ cup of water (twice as much water as quinoa). Bring to a boil, then turn the heat to low and put the lid on.', 'Cook for 15 minutes without lifting the lid. Turn off the heat and let it sit for 5 minutes. Fluff with a fork.', 'While it cooks, open the chickpeas, pour them into the strainer and rinse. Chop the cucumber into small pieces.', 'Put the quinoa in a bowl. Add the chickpeas, cucumber and feta.', 'Drizzle the olive oil and lemon over the top and stir.'],
    tip: 'A microwave pouch of cooked quinoa takes 90 seconds and works just as well.' },
  l7: { time: '5 min, no cooking', need: ['1 can of salmon (or leftover cooked salmon)', '2 big handfuls of salad greens', 'Half an avocado', '2 tablespoons vinaigrette dressing', 'A knife, a spoon, a plate'],
    steps: ['Open the can and drain off the liquid.', 'Put the greens on a plate.', 'Break the salmon into chunks with a fork and put it on the greens.', 'Cut the avocado in half around the pit. Scoop out one half with a spoon, slice it and add it.', 'Drizzle the dressing over.'],
    tip: 'The soft little bones in canned salmon are safe to eat and full of calcium. You can pick them out if you prefer.' },
  l8: { time: '3 min, no cooking', need: ['A few tablespoons of hummus', 'A handful of baby carrots', 'Half a cucumber', '2 string cheeses', '1 small whole wheat pita', 'A plate, a knife'],
    steps: ['Spoon the hummus onto one side of a plate.', 'Slice the cucumber into rounds.', 'Cut the pita into triangles.', 'Arrange the carrots, cucumber, pita and cheese around the hummus and dip as you go.'] },

  d1: { time: '25 min', need: ['1 salmon fillet', '1 sweet potato', '2 cups broccoli pieces', '1 tablespoon olive oil', 'Salt and pepper', 'A baking tray, foil or parchment paper, a fork'],
    steps: ['Turn the oven on to 400°F (200°C).', 'Wash the sweet potato and poke it 5 or 6 times with a fork. Microwave it for 5 minutes to give it a head start.', 'Line the tray with foil. Put the salmon in the middle, skin side down. Put the broccoli around it.', 'Drizzle the oil over the salmon and broccoli. Sprinkle with salt and pepper.', 'Bake for 12 to 15 minutes. The salmon is done when it is pale pink and flakes apart easily with a fork, 145°F (63°C) in the thickest part.', 'Microwave the sweet potato 2 to 3 minutes more, until a fork slides in easily. Cut it open and serve everything together.'],
    tip: 'Use oven mitts, and let the tray cool before washing it.', video: 'easy baked salmon sheet pan for beginners' },
  d2: { time: '30 min', need: ['1 chicken breast', 'Half a cup of dry brown rice (or a microwave pouch)', '2 handfuls of green beans (fresh or frozen)', '1 teaspoon olive oil', 'Salt and pepper', 'A baking dish, a pot with a lid'],
    steps: ['Turn the oven on to 400°F (200°C).', 'Put the chicken in a baking dish. Rub it with the oil and sprinkle with salt and pepper.', 'Bake for 20 to 25 minutes. Cut into the thickest part: it should be white all the way through with no pink, 165°F (74°C).', 'While it bakes, cook the rice: follow the package, or microwave a ready pouch for 90 seconds.', 'Put the green beans in a bowl with 2 tablespoons of water, cover with a plate and microwave for 3 minutes.', 'Let the chicken rest for 3 minutes, slice it and serve with the rice and beans.'],
    tip: 'Wash your hands and anything the raw chicken touched.', video: 'how to bake chicken breast for beginners' },
  d3: { time: '20 min', need: ['1 turkey burger patty', '2 big handfuls of salad greens', '2 tablespoons vinaigrette dressing', '1 sweet potato', '1 teaspoon oil', 'A pan, a spatula, a fork'],
    steps: ['Wash the sweet potato and poke it 5 or 6 times with a fork. Microwave it for 6 to 8 minutes, until a fork slides in easily.', 'Heat the oil in a pan on medium heat.', 'Add the patty and cook for 5 to 6 minutes. Flip it and cook 5 to 6 minutes more.', 'Cut into the middle: it should be cooked through with no pink, 165°F (74°C).', 'Put the greens on a plate and drizzle with the dressing.', 'Add the burger and the sweet potato, cut open.'],
    tip: 'Do not press down on the burger while it cooks. That squeezes out the juice.' },
  d4: { time: '12 min (10 more to thaw frozen shrimp)', need: ['About 4 oz (a generous three-quarters of a cup) cooked shrimp, thawed if frozen', '2 cups frozen stir-fry vegetables or broccoli', '1 cup cooked brown rice (a microwave pouch is fine)', '1 tablespoon oil', '1 tablespoon soy sauce', 'A large pan'],
    steps: ['If the shrimp are frozen, put them in a bowl of cold water for 10 minutes, then drain.', 'Heat the oil in a large pan on medium-high heat.', 'Add the vegetables and stir for 4 to 5 minutes, until hot and a little soft.', 'Add the shrimp and the soy sauce. Stir for 2 minutes until the shrimp are hot.', 'Warm the rice in the microwave.', 'Put the rice in a bowl and spoon the shrimp and vegetables on top.'],
    tip: 'Cooked shrimp only need warming. Too long in the pan makes them tough.', video: 'easy shrimp stir fry for beginners' },
  d5: { time: '25 min', need: ['1 cod fillet', 'Half a cup of dry quinoa (or a cooked pouch)', 'A handful of asparagus spears', '1 tablespoon olive oil', 'Half a lemon, salt and pepper', 'A baking tray lined with foil'],
    steps: ['Turn the oven on to 400°F (200°C).', 'Cook the quinoa: rinse it, then simmer it in 1 cup of water with the lid on for 15 minutes. Or microwave a ready pouch.', 'Bend each asparagus spear near the bottom until it snaps. Throw away the tough ends.', 'Put the cod and asparagus on the tray. Drizzle with the oil, squeeze the lemon over, and add salt and pepper.', 'Bake for 10 to 12 minutes. The fish is done when it turns white and flakes apart with a fork, 145°F (63°C).', 'Serve the fish and asparagus over the quinoa.'] },
  d6: { time: '15 min', need: ['About 5 oz of lean ground beef (a little under a third of a pound)', 'Half a can of black beans', '¾ cup cooked brown rice (a microwave pouch is fine)', '¼ cup salsa', 'A pan, a wooden spoon, a strainer'],
    steps: ['Put a pan on medium-high heat. Add the beef and break it up with the spoon.', 'Cook for 6 to 8 minutes, stirring, until it is brown all over with no pink, 160°F (71°C).', 'Carefully tip the pan and spoon off any extra fat.', 'Rinse the beans in a strainer, add them to the pan and stir for 2 minutes until hot.', 'Warm the rice in the microwave.', 'Put the rice in a bowl, add the beef and beans, and top with the salsa.'],
    tip: 'Wash your hands after touching raw meat.' },
  d7: { time: '20 min', need: ['About a third of a block (4 to 5 oz) of firm tofu', '1 cup cooked brown rice (a microwave pouch is fine)', '2 cups broccoli pieces', '1 tablespoon olive oil', '1 tablespoon soy sauce', 'A non-stick pan, paper towels'],
    steps: ['Wrap the tofu in paper towels and press gently to squeeze out water. Cut it into bite-size cubes.', 'Heat the oil in a pan on medium-high heat.', 'Add the tofu in one layer. Leave it for 3 to 4 minutes until golden underneath, then turn the pieces and cook 3 to 4 minutes more.', 'Add the broccoli and 2 tablespoons of water. Put a lid on for 3 minutes.', 'Stir in the soy sauce.', 'Warm the rice and serve the tofu and broccoli on top.'],
    tip: 'Dry tofu gets crisp. Wet tofu stays soft and sticks.', video: 'how to cook crispy tofu for beginners' },
  d8: { time: '35 min', need: ['About 6 oz of pork tenderloin (a small piece)', '1 sweet potato', '3 big handfuls of spinach', '1 tablespoon olive oil', 'Salt and pepper', 'A baking dish, a pan'],
    steps: ['Turn the oven on to 400°F (200°C).', 'Rub the pork with half the oil and sprinkle with salt and pepper. Put it in a baking dish.', 'Bake for 20 to 25 minutes. Cut into the middle: it should be white with just a hint of pink and the juices should run clear, 145°F (63°C).', 'While it bakes, wash the sweet potato, poke it with a fork and microwave it for 6 to 8 minutes until soft.', 'Let the pork rest for 5 minutes, then slice it thinly.', 'Heat the rest of the oil in a pan on medium heat, add the spinach and stir for 1 minute until it wilts. Serve everything together.'],
    tip: 'A meat thermometer makes this easy: pork is done at 145°F (63°C).', video: 'how to cook pork tenderloin in the oven for beginners' },

  s1: { time: '2 min, no cooking', need: ['1 apple', '2 tablespoons peanut butter', 'A knife'],
    steps: ['Rinse the apple.', 'Cut it into quarters and cut out the core from each piece. Slice the quarters.', 'Put the peanut butter in a small dish and dip the slices.'] },
  s2: { time: '1 min, no cooking', need: ['2 string cheeses', 'A small handful of whole grain crackers'],
    steps: ['Unwrap the cheese.', 'Put it on a plate with the crackers.'] },
  s3: { time: '1 min, no cooking', need: ['1 small tub plain Greek yogurt', 'A small handful of almonds'],
    steps: ['Open the yogurt or spoon it into a bowl.', 'Sprinkle the almonds on top.'],
    tip: 'A few berries or a teaspoon of honey make it sweeter.', video: { file: 'media/recipes/s3.mp4' } },
  s4: { time: '15 min (make extra for the week)', need: ['2 eggs', '1 apple', 'A small pot'],
    steps: ['Put the eggs in a small pot and cover with cold water.', 'Bring to a boil on high heat. Turn the heat off, put a lid on and wait 10 minutes.', 'Run cold water over the eggs for a minute, then peel.', 'Eat with the apple. Extra boiled eggs keep in the fridge for up to a week in their shells.'] },
  s5: { time: '3 min', need: ['1 cup frozen shelled edamame', 'A pinch of sea salt', 'A microwave-safe bowl'],
    steps: ['Put the edamame in a bowl with 1 tablespoon of water.', 'Cover with a plate and microwave for 2 minutes.', 'Carefully pour off the water (it is hot), sprinkle with salt and stir.'] },
  s6: { time: '1 min, no cooking', need: ['1 ready-made protein shake', '1 banana'],
    steps: ['Shake the bottle well and open it.', 'Peel the banana and enjoy both.'], video: { file: 'media/recipes/s6.mp4' } },
};
// The in-depth layer (amounts, before, swaps, mistakes, keep, verified videos) for recipes that have one.
for (const id of Object.keys(DEEP)) Object.assign(RECIPES[id], DEEP[id]);
// New meal ideas from Phase 23 R4 on arrive whole (plain and in-depth together).
Object.assign(RECIPES, MORE_RECIPES, MED_RECIPES, WEEK_RECIPES, PAN_RECIPES);

// Optional richer fields a recipe may carry (all optional; old recipes keep working):
//   serves: '1 person', amounts: ['3 eggs', ...] (exact amounts, same order as need), before: [2-3 "before you start" lines],
//   swaps: ['No X? Use Y.'], mistakes: [{ wrong, fix }], keep: 'How to store and reheat it safely.',
//   video: 'search words' (old) | { id, title, channel, minutes } (one exact YouTube video) | { file: 'media/recipes/b1.mp4', poster? } (plays inline)

const YT_ID = /^[A-Za-z0-9_-]{11}$/;
const cleanStr = (x, n) => String(x ?? '').replace(/[<>]/g, '').trim().slice(0, n);

/** What the Watch button should do for this meal: { kind: 'video'|'file'|'search', url, label, note }. Never throws. */
export function recipeVideo(meal) {
  const r = RECIPES[meal.id]; const v = r && r.video;
  if (v && typeof v === 'object' && typeof v.file === 'string' && /^media\/recipes\/[\w.-]+\.(mp4|m4v|mov)$/.test(v.file)) {
    return { kind: 'file', url: v.file, poster: typeof v.poster === 'string' && /^media\/recipes\/[\w.-]+\.(jpg|jpeg|png|webp)$/.test(v.poster) ? v.poster : '', label: 'Watch how it is made', note: '' };
  }
  if (v && typeof v === 'object' && YT_ID.test(String(v.id || ''))) {
    const min = Math.round(Number(v.minutes));
    const label = 'Watch: ' + cleanStr(v.title, 80) + (v.channel ? ' · ' + cleanStr(v.channel, 40) : '') + (min > 0 ? ` · ${min} min` : '');
    return { kind: 'video', url: 'https://www.youtube.com/watch?v=' + v.id, label, note: 'Opens this video on YouTube in a new tab' };
  }
  const words = (typeof v === 'string' && v) || `how to make ${meal.name} easy for beginners`;
  return { kind: 'search', url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(words), label: 'Watch someone make it', note: 'Opens a YouTube search in a new tab' };
}

/** Old name kept for callers and tests: the link the Watch button opens. */
export function recipeVideoUrl(meal) { return recipeVideo(meal).url; }

/** If a step names a time ("for 10 minutes", "2 to 3 minutes", "30 seconds"), the seconds to count down (the larger number); else 0. */
export function stepSeconds(step) {
  const m = /(\d+)(?:\s*(?:to|-|–)\s*(\d+))?\s*(minutes?|mins?|seconds?|secs?)\b/i.exec(String(step));
  if (!m) return 0;
  const n = Math.max(Number(m[1]), Number(m[2] || 0));
  const sec = /^s/i.test(m[3]) ? n : n * 60;
  return sec >= 10 && sec <= 3 * 3600 ? sec : 0;
}

// R10: a shopping list for one recipe, to share or copy. The last "what you need" lines are usually the tools (a pan, a bowl); those are left off.
const TOOLS = /\b(pan|pot|bowl|tray|knife|spoon|fork|jar|blender|toaster|plate|skillet|mug|grater|board|container|whisk|spatula|strainer|colander|parchment paper)\b/i;
/** The foods to buy for a recipe (no tools). Never throws; an unknown meal gives []. */
export function shoppingItems(meal) {
  const r = meal && RECIPES[meal.id]; if (!r) return [];
  const need = (Array.isArray(r.amounts) && r.amounts.length ? r.amounts : r.need) || [];
  const list = need.map((x) => cleanStr(x, 200)).filter(Boolean);
  while (list.length > 1 && TOOLS.test(list[list.length - 1]) && !/^[\d¼½¾⅓⅔]/.test(list[list.length - 1])) list.pop();
  return list;
}
export function shoppingText(meal) {
  const items = shoppingItems(meal); if (!items.length) return '';
  return 'Shopping list: ' + cleanStr(meal.name, 80) + '\n' + items.map((x) => '• ' + x).join('\n') + '\n\nFrom Kindstart. Check what you already have at home first.';
}
