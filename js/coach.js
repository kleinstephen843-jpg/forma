// Ask Kindstart (Premium): builds the small, private summary the server needs, and keeps the chat on this phone only.
import { EXERCISES } from './data/exercises.js';
import { RECIPE_TIME } from './data/recipes-tags.js';
import { PROGRAMS } from './library.js';
import { buildMealIdeas, loadIdeas } from './mealideas.js';
import { FOODS } from './data/foods.js';
import { dayTotals, addDays, ymd, r0, histDay } from './calc.js';

export const STARTERS = [
  'My knee hurts in squats. What can I do instead?',
  'What should I eat before a walk?',
  'I missed a week. How do I restart?',
];
export const DISCLAIMER = 'This is general guidance, not medical advice. For pain, injury, pregnancy or a health condition, please check with your doctor.';
export const MAX_Q = 400;

let ideas = null;
/** The meal ideas Ask Kindstart can point at. Empty until loadRecipeIdeas() has finished (the list loads on demand). */
export const recipeIdeas = () => ideas || [];
export const loadRecipeIdeas = () => loadIdeas().then(() => (ideas ||= buildMealIdeas(FOODS).filter((m) => RECIPE_TIME[m.id])));

const words = (q) => String(q).toLowerCase().match(/[a-z]{3,}/g) || [];
const STAPLE = ['squat', 'wall-pushup', 'glute-bridge', 'plank', 'bird-dog', 'dead-bug'];

/** Up to 40 of the app's own items, the ones that best match her words first, so a link can only point at a real item. */
export function pickCatalog(question) {
  const w = words(question);
  const score = (name, extra = '') => { const t = (name + ' ' + extra).toLowerCase(); return w.reduce((n, x) => n + (t.includes(x) ? 1 : 0), 0); };
  const top = (list, key, n) => list.map((x) => [score(x.name, key(x)), x]).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, x]) => x);
  const ex = top(EXERCISES.filter((e) => !e.lift), (e) => [e.kind, ...(e.primary || [])].join(' '), 30);
  for (const id of STAPLE) { const e = EXERCISES.find((x) => x.id === id); if (e && !ex.includes(e) && ex.length < 36) ex.push(e); }
  return {
    exercises: ex.map((e) => ({ id: e.id, name: e.name })),
    recipes: top(recipeIdeas(), (m) => m.slot, 20).map((m) => ({ id: m.id, name: m.name })),
    programs: PROGRAMS.map((p) => ({ id: p.id, name: p.name })),
  };
}

/** A compact summary of her own data. Nothing here leaves the phone except to the Kindstart server, for this one question. */
export function buildContext(s, now = new Date()) {
  const p = s.profile || {};
  const from = ymd(addDays(now, -14));
  const recent = (s.history || []).filter((h) => histDay(h) >= from).slice(-14).map((h) => `${histDay(h)} ${h.name || 'Workout'}`);
  let sum = 0, n = 0;
  for (let i = 1; i <= 7; i++) { const t = dayTotals(s.diary?.[ymd(addDays(now, -i))]); if (t.calories > 0) { sum += t.protein; n++; } }
  const ctx = { goal: p.focus || '', goEasy: p.trouble || [], equipment: p.equipment || [], recentWorkouts: recent, proteinG: n ? r0(sum / n) : 0 };
  if (s.settings?.hideNumbers) ctx.hideNumbers = true;   // she asked not to see calorie or weight figures: the coach is told not to say any
  return ctx;
}

// ---- the conversation: this phone only (never in the saved data, never backed up or synced) ----
const KEY = 'forma:ask';
export function loadChat() { try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a.slice(-30) : []; } catch { return []; } }
export function saveChat(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(-30))); } catch {} }
export function clearChat() { try { localStorage.removeItem(KEY); } catch {} }
