// Browse tags and recipe times for every meal idea (the ideas themselves are in recipes-ideas.js, which loads on demand). Small on purpose: it loads up front.
// Add the tags and the time of each new idea here; ids match recipes-ideas.js.
// quick: 10 min or less; nocook: no stove, oven or microwave; veg: no meat or fish; onepan: one pan, pot, tray or bowl; budget: pantry and frozen staples;
// df: no dairy as written; vegan: plants only; fish: fish, no meat; twice: R10 batch dinner or its next-day meal. vegan and fish are not chips, they only sort.
export const TAGS = {
  b1: 'quick nocook veg', b2: 'quick veg onepan', b3: 'quick veg onepan', b4: 'quick nocook veg', b5: 'veg onepan df', b6: 'quick veg', b7: 'quick veg onepan', b8: 'quick nocook veg',
  b9: 'quick nocook veg', b10: 'veg onepan', b11: 'veg onepan', b12: 'veg onepan', b13: 'quick veg onepan', b14: 'veg onepan df vegan', b15: 'quick veg', b16: 'onepan df', b17: 'quick veg onepan df vegan', b18: 'veg onepan df',
  l1: 'onepan df', l2: 'quick nocook fish', l3: 'quick nocook', l4: 'quick veg onepan', l5: 'veg onepan', l6: 'veg onepan', l7: 'quick nocook df fish', l8: 'quick nocook veg',
  l9: 'onepan df', l10: 'quick nocook df fish', l11: 'quick nocook df', l12: 'onepan df', l13: 'quick veg onepan', l14: 'onepan fish', l15: 'quick nocook', l16: 'df',
  l17: 'veg onepan budget df', l18: 'budget fish', l19: 'quick veg onepan budget', l20: 'veg onepan budget df vegan',
  l21: 'veg df vegan', l22: 'quick nocook veg df vegan', l23: 'quick nocook veg', l24: 'quick nocook df',
  l25: 'quick nocook twice', l26: 'twice', l27: 'quick nocook veg df vegan twice',
  l28: 'quick df twice', l29: 'quick df fish twice', l30: 'veg twice',
  l31: 'quick nocook', l32: 'quick nocook veg', l33: 'quick nocook df fish', l34: 'veg onepan df',
  l35: 'onepan df', l36: 'veg onepan', l37: 'veg onepan', l38: 'veg onepan df vegan',
  l39: 'df fish', l40: 'onepan', l41: 'veg onepan', l42: 'veg onepan',
  l43: 'quick nocook df fish', l44: 'quick veg onepan df', l45: 'onepan', l46: 'veg',
  d1: 'onepan df fish', d2: 'df', d3: 'onepan df', d4: 'onepan df fish', d5: 'onepan df fish', d6: 'onepan df', d7: 'veg onepan df vegan', d8: 'df',
  d9: 'onepan df', d10: 'onepan df', d11: 'onepan df', d12: 'onepan df', d13: 'onepan df fish', d14: 'onepan df fish', d15: 'onepan', d16: 'onepan df',
  d17: 'veg onepan budget', d18: 'budget df fish', d19: 'veg onepan budget df vegan', d20: 'veg onepan budget',
  d21: 'veg onepan', d22: 'veg onepan df vegan', d23: 'veg onepan', d24: 'veg onepan', d25: 'onepan df', d26: 'onepan df',
  d27: 'df twice', d28: 'onepan df twice', d29: 'veg twice',
  d30: 'df twice', d31: 'onepan df fish twice', d32: 'veg onepan df vegan twice',
  d33: 'df', d34: 'onepan df fish', d35: 'onepan fish', d36: 'veg onepan df vegan',
  d37: 'onepan', d38: 'onepan', d39: 'veg onepan', d40: 'onepan df',
  d41: 'onepan df', d42: 'onepan df', d43: 'df fish', d44: 'veg df vegan',
  d45: 'onepan', d46: 'onepan df fish', d47: 'onepan', d48: 'veg',
  b19: 'quick veg onepan', b20: 'veg', b21: 'quick nocook veg', b22: 'veg onepan df', b23: 'veg', b24: 'quick', b25: 'veg onepan', b26: 'veg onepan',
  s1: 'quick nocook veg df vegan', s2: 'quick nocook veg', s3: 'quick nocook veg', s4: 'veg onepan df', s5: 'quick veg onepan df vegan', s6: 'quick nocook veg',
  s7: 'quick nocook veg', s8: 'quick nocook', s9: 'quick nocook fish', s10: 'veg onepan df vegan', s11: 'quick nocook veg', s12: 'quick nocook veg', s13: 'quick nocook veg', s14: 'quick veg onepan',
  s15: 'nocook veg', s16: 'veg onepan df', s17: 'quick nocook veg', s18: 'quick nocook veg', s19: 'quick nocook', s20: 'quick nocook veg', s21: 'veg onepan', s22: 'quick veg',
};

// R12: recipe times, so a card can say "How to make it · 15 min" before the recipe text loads. A meal has a recipe exactly when it has a time here (tests/recipelazy.mjs).
export const RECIPE_TIME = {
  b1: '2 min, no cooking', b2: '8 min', b3: '5 min', b4: '2 min, no cooking', b5: '15 min', b6: '3 min', b7: '10 min', b8: '3 min, no cooking', b9: '5 min tonight, no cooking',
  b10: '30 min (makes breakfast for 2 days)', b11: '20 min', b12: '12 min', b13: '8 min', b14: '15 min', b15: '5 min', b16: '12 min', b17: '10 min', b18: '15 min', l1: '15 min',
  l2: '5 min, no cooking', l3: '3 min, no cooking', l4: '5 min', l5: '20 min (or 5 with ready-boiled eggs)', l6: '20 min (5 with ready-cooked quinoa)', l7: '5 min, no cooking',
  l8: '3 min, no cooking', l9: '25 min', l10: '10 min, no cooking', l11: '10 min, no cooking', l12: '15 min', l13: '10 min', l14: '12 min', l15: '10 min, no cooking',
  l16: '20 min', l17: '15 min', l18: '20 min', l19: '8 min', l20: '20 min', l21: '15 min', l22: '10 min, no cooking', l23: '10 min, no cooking', l24: '10 min, no cooking',
  l25: '8 min, no cooking', l26: '12 min', l27: '5 min, no cooking', l28: '10 min', l29: '10 min', l30: '15 min', d1: '25 min', d2: '30 min', d3: '20 min',
  d4: '12 min (10 more to thaw frozen shrimp)', d5: '25 min', d6: '15 min', d7: '20 min', d8: '35 min', d9: '45 min', d10: '35 min', d11: '20 min',
  d12: '15 min, then 4 hours in the slow cooker', d13: '25 min', d14: '25 min', d15: '30 min', d16: '20 min', d17: '20 min', d18: '20 min', d19: '25 min', d20: '15 min',
  d21: '15 min', d22: '30 min', d23: '15 min', d24: '20 min', d25: '45 min', d26: '15 min', d27: '35 min', d28: '40 min', d29: '40 min', d30: '30 min', d31: '35 min',
  d32: '45 min', s1: '2 min, no cooking', s2: '1 min, no cooking', s3: '1 min, no cooking', s4: '15 min (make extra for the week)', s5: '3 min', s6: '1 min, no cooking',
  s7: '3 min, no cooking', s8: '5 min, no cooking', s9: '10 min, no cooking', s10: '35 min', s11: '5 min, no cooking', s12: '5 min, no cooking', s13: '10 min, no cooking',
  s14: '6 min', l31: '10 min, no cooking', l32: '10 min, no cooking', l33: '8 min, no cooking', l34: '15 min', d33: '25 min', d34: '25 min', d35: '20 min', d36: '35 min',
  l35: '30 min', l36: '30 min', l37: '35 min', l38: '40 min', d37: '35 min', d38: '40 min', d39: '40 min', d40: '45 min',
  l39: '15 min', l40: '30 min', l41: '20 min', l42: '12 min', d41: '30 min', d42: '25 min', d43: '15 min', d44: '25 min',
  l43: '10 min, no cooking', l44: '10 min', l45: '15 min', l46: '15 min', d45: '25 min', d46: '35 min', d47: '20 min', d48: '15 min',
  b19: '10 min', b20: '45 min (makes breakfast for 4 days)', b21: '5 min tonight, no cooking', b22: '20 min', b23: '15 min', b24: '5 min', b25: '15 min', b26: '12 min',
  s15: '15 min, no cooking (makes 12)', s16: '15 min (5 with a ready-boiled egg)', s17: '5 min, no cooking', s18: '3 min, no cooking', s19: '5 min, no cooking', s20: '2 min, no cooking', s21: '25 min', s22: '5 min',
};
