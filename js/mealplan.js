// "This week's meals" (LB3): she picks a few meal ideas for the week, sees them by day, and gets one combined shopping list.
// Pure helpers, no UI. Stored in the optional `mealPlan` field: { days: { mon: [ideaId, ...], ... } }.
// The field may be missing or damaged; every reader here copes with that and never throws. Tested in tests/mealplan.mjs.
export const PLAN_DAYS = [['mon', 'Monday'], ['tue', 'Tuesday'], ['wed', 'Wednesday'], ['thu', 'Thursday'], ['fri', 'Friday'], ['sat', 'Saturday'], ['sun', 'Sunday']];
export const MAX_PER_DAY = 6;
export const MAX_COOK = 4;
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

/** Which plan day a date falls on ('mon' ... 'sun'). */
export const dayKey = (date = new Date()) => PLAN_DAYS[(date.getDay() + 6) % 7][0];

/** A clean copy of the plan: every day present, only known meal ideas (when `ideas` is given), no repeats in a day. */
export function readPlan(state, ideas = null) {
  const raw = isObj(state) && isObj(state.mealPlan) && isObj(state.mealPlan.days) ? state.mealPlan.days : {};
  const known = ideas ? new Set(ideas.map((m) => m.id)) : null;
  const days = {};
  for (const [k] of PLAN_DAYS) {
    const list = Array.isArray(raw[k]) ? raw[k] : [];
    days[k] = [...new Set(list.filter((id) => typeof id === 'string' && (!known || known.has(id))))].slice(0, MAX_PER_DAY);
  }
  const c = isObj(state) && isObj(state.mealPlan) ? Math.round(Number(state.mealPlan.cook)) : 1;
  return { days, cook: c >= 1 && c <= MAX_COOK ? c : 1 };   // KK12: "Cooking for" 1-4 people; a missing or odd value means 1
}
export const planCount = (plan) => PLAN_DAYS.reduce((n, [k]) => n + ((plan && plan.days && plan.days[k]) || []).length, 0);

/** Change the plan inside a store.update() draft. Each returns true when something changed. */
export function planAdd(st, day, id) {
  if (!PLAN_DAYS.some(([k]) => k === day) || typeof id !== 'string') return false;
  const plan = readPlan(st);
  if (plan.days[day].includes(id) || plan.days[day].length >= MAX_PER_DAY) return false;
  plan.days[day].push(id); st.mealPlan = plan; return true;
}
export function planRemove(st, day, id) {
  const plan = readPlan(st);
  if (!plan.days[day] || !plan.days[day].includes(id)) return false;
  plan.days[day] = plan.days[day].filter((x) => x !== id); st.mealPlan = plan; return true;
}
export function planClear(st) { st.mealPlan = { days: {}, cook: readPlan(st).cook }; return true; }
/** KK12: how many people she cooks for. The shopping list and recipe amounts scale; the food diary stays one portion. */
export function planCook(st, n) {
  const c = Math.round(Number(n));
  if (!(c >= 1 && c <= MAX_COOK)) return false;
  const plan = readPlan(st); if (plan.cook === c) return false;
  plan.cook = c; st.mealPlan = plan; return true;
}

const FRAC = { 25: '¼', 50: '½', 75: '¾' };
/** 1.5 -> "1½". Amounts are rounded to the nearest quarter, and never below a quarter. */
export function fmtQty(q) {
  const n = Math.max(0.25, Math.round((Number(q) || 0) * 4) / 4);
  const whole = Math.floor(n), part = Math.round((n - whole) * 100);
  return (whole ? String(whole) : '') + (FRAC[part] || '') || '¼';
}

const UNI = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
const COUNTED = /^(cup|slice|egg|link|tortilla|stick|piece|wrap|muffin|pita|breast|burger|serving|scoop|shake|can|skewer|taco|cake|bar|patt(y)|fruit)(s|ies)?\b/;
/** "1½ lots of 4 oz (113 g)" reads badly on a shopping list, so the serving is multiplied out: 6 oz.
 *  Servings that cannot be multiplied safely keep the plain "2 × serving" form. */
export function amountOf(qty, serving) {
  const text = String(serving || '').replace(/\s*\([^)]*\)/g, '').trim();
  const m = /^(\d+(?:\.\d+)?)?\s*([¼½¾⅓⅔])?\s+(\D+)$/.exec(text);
  const base = m ? (Number(m[1]) || 0) + (UNI[m[2]] || 0) : 0;
  if (!m || !base) { const q = fmtQty(qty); return q === '1' ? String(serving || '') : q + ' × ' + serving; }
  const total = Math.max(0.25, Math.round(base * (Number(qty) || 0) * 4) / 4);
  let unit = m[3].trim();
  const c = COUNTED.exec(unit);
  if (c) { const one = c[2] ? 'patty' : c[1], many = c[2] ? 'patties' : c[1] + 's'; unit = (total > 1 ? many : one) + unit.slice(c[0].length); }
  return fmtQty(total) + ' ' + unit;
}

/** W39: the food table says "Onion, raw" and "Oats, rolled, dry"; a shopping list says "Onion" and "Rolled oats". */
export function shopName(n) {
  const m = /^(.*?)( \(.*\))?$/.exec(String(n || '').replace(/, (raw|dry|drained|sliced|shelled)(?=,|$| \()/g, ''));
  const p = m[1].split(', ');
  if (p.length < 2 || !/^[\w%-]+( [\w%-]+)?$/.test(p[1])) return m[0];
  const h = /^(Greek|English)/.test(p[0]) ? p[0] : p[0][0].toLowerCase() + p[0].slice(1);
  return p[1][0].toUpperCase() + p[1].slice(1) + ' ' + h + p.slice(2).map((x) => ', ' + x).join('') + (m[2] || '');
}

/** One combined list for every planned meal: the same food in two meals is added up. Sorted by name. */
export function shoppingList(plan, ideas) {
  const byId = new Map((ideas || []).map((m) => [m.id, m]));
  const sum = new Map();
  const cook = plan && plan.cook >= 1 && plan.cook <= MAX_COOK ? Math.round(plan.cook) : 1;
  for (const [k] of PLAN_DAYS) for (const id of ((plan && plan.days && plan.days[k]) || [])) {
    const m = byId.get(id); if (!m) continue;
    for (const it of m.items || []) {
      const name = shopName(it.name), key = name + it.serving;
      const row = sum.get(key) || { name, serving: it.serving, qty: 0, meals: 0 };
      row.qty += (Number(it.qty) || 0) * cook; row.meals += 1; sum.set(key, row);
    }
  }
  return [...sum.values()].sort((a, b) => a.name.localeCompare(b.name)).map((r) => {
    return { ...r, amount: amountOf(r.qty, r.serving) };
  });
}

/** The list as plain text, for sharing or copying. */
export function shoppingText(list, meals, cook = 1) {
  const head = 'Shopping list for this week\'s meals' + (meals ? ' (' + meals + (meals === 1 ? ' meal' : ' meals') + (cook > 1 ? ', cooking for ' + cook : '') + ')' : '');
  return head + '\n\n' + (list || []).map((r) => '- ' + r.name + ': ' + r.amount).join('\n');
}
