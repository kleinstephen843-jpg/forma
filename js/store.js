// Kindstart data store: one JSON document saved in this phone's localStorage.
// Nothing leaves the device except food photos she chooses to scan (sent to the AI service).
import { useState, useEffect } from './lib.js';

const KEY = 'unfold:v1';

export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export function emptyDay() {
  return { breakfast: [], lunch: [], dinner: [], snacks: [] };
}

function defaults() {
  return {
    version: 1,
    profile: null,            // set by onboarding
    targets: { auto: true, calories: 2000, protein: 100, carbs: 225, fat: 67 },
    diary: {},                // 'YYYY-MM-DD' -> { breakfast:[], lunch:[], dinner:[], snacks:[] }
    recentFoods: [],          // last foods used, for quick add
    myFoods: [],              // packaged foods she scanned: { name, serving, calories, protein, carbs, fat, barcode }
    savedMeals: [],           // { id, name, items:[{ name, serving, qty, base }] }
    water: {},                // 'YYYY-MM-DD' -> glasses
    routines: [],             // saved workouts
    schedule: { weekly: {}, dates: {} }, // weekly: dow(0-6) -> routineId ; dates: ymd -> routineId | 'rest'
    history: [],              // completed workouts
    activities: [],           // walks and other activity: { id, date, type, minutes, felt?, startedAt }
    weights: [],              // { date, kg }
    measurements: [],         // { id, date, waist, hips, chest, arm, thigh } in cm
    photos: [],               // { id, date, note } (image blob kept in IndexedDB)
    recovery: {},             // E3.6: 'YYYY-MM-DD' -> { sleep?, sore? }
    cardio: [],               // E4.5: { id, date, type, minutes }
    steps: {},                // E4.5: 'YYYY-MM-DD' -> typed-in steps
    checklist: [],            // E4.6: her own { id, name, amount }
    checklog: {},             // E4.6: 'YYYY-MM-DD' -> [ticked ids]
    posing: {},               // E4.8: { poses?, hold?, rest?, rounds?, log? }
    settings: {},             // premium: { token, active, status, plan, … } once unlocked
  };
}

// "Last good copy": once a day, the main data is copied to one extra key just before the first
// save of that day. It is only read if the main key cannot be read at all.
const LG_KEY = 'unfold:v1:lastgood';
const RESTORED_KEY = 'unfold:v1:restored';
let lgDay = null; // the day we last checked, so the check costs nothing on later saves
const localDay = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

function readLastGood() {
  try {
    const lg = JSON.parse(localStorage.getItem(LG_KEY));
    const data = lg && typeof lg.raw === 'string' ? JSON.parse(lg.raw) : null;
    return isObj(data) ? { day: lg.day, data, raw: lg.raw } : null;
  } catch { return null; }
}

function rotateLastGood() {
  const day = localDay();
  if (lgDay === day) return;
  lgDay = day;
  try {
    const lg = JSON.parse(localStorage.getItem(LG_KEY) || 'null');
    if (lg && lg.day === day) return;
    const prev = localStorage.getItem(KEY);
    if (!prev || !isObj(JSON.parse(prev))) return;
    localStorage.setItem(LG_KEY, JSON.stringify({ day, raw: prev }));
  } catch { /* no room or unreadable: skip, the main data is what matters */ }
}

// A brand-new store never needs the one-time "new name" card (nameSeen); only data saved before the rename does.
function fresh() { const d = defaults(); d.settings.nameSeen = 'Kindstart'; return d; }

// Old or damaged data may hold the wrong kind of value in a field (a number where a list belongs).
// Every field gets the kind of value its default has, so later code can always read and push to it.
// Values of the right kind are never touched; nothing is written until she next saves something.
function shape(data) {
  const d = defaults();
  const out = { ...d, ...data };
  for (const k of Object.keys(d)) {
    const want = d[k];
    const have = out[k];
    if (Array.isArray(want) ? !Array.isArray(have) : isObj(want) ? !isObj(have) : false) out[k] = want;
  }
  if (out.profile !== null && !isObj(out.profile)) out.profile = null;
  out.settings = { ...d.settings, ...out.settings };
  if (!isObj(out.targets)) out.targets = d.targets;
  if (!isObj(out.schedule)) out.schedule = d.schedule;
  if (!isObj(out.schedule.weekly)) out.schedule = { ...out.schedule, weekly: {} };
  if (!isObj(out.schedule.dates)) out.schedule = { ...out.schedule, dates: {} };
  return out;
}

let restoredFrom = null;
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const data = JSON.parse(raw);
    if (!isObj(data)) throw new Error('unreadable');
    return shape(data);
  } catch {
    const lg = raw ? readLastGood() : null;
    if (lg) {
      restoredFrom = lg.day || true;
      try { localStorage.setItem(KEY, lg.raw); localStorage.setItem(RESTORED_KEY, String(lg.day || '1')); } catch {}
      return shape(lg.data);
    }
    return fresh();
  }
}

let state = load();
try { if (!restoredFrom && localStorage.getItem(RESTORED_KEY)) restoredFrom = true; } catch {}
const listeners = new Set();
let saveError = null;

function persist() {
  rotateLastGood();
  const json = JSON.stringify(state);
  try {
    localStorage.setItem(KEY, json);
    saveError = null;
  } catch (e) {
    // Storage is full: the spare copy is the first thing to give up its room.
    try { localStorage.removeItem(LG_KEY); lgDay = null; localStorage.setItem(KEY, json); saveError = null; return; } catch {}
    saveError = e;
    console.error('Save failed', e);
  }
}

export const store = {
  get: () => state,
  saveError: () => saveError,
  /** True after the main data was unreadable and yesterday's copy was put back. */
  restored: () => !!restoredFrom,
  dismissRestored() { restoredFrom = null; try { localStorage.removeItem(RESTORED_KEY); } catch {} listeners.forEach((l) => l(state)); },
  /** Mutate a copy of the state, then save and notify. */
  update(fn) {
    const draft = structuredClone(state);
    let out;
    try { out = fn(draft); } catch (e) { console.error('Update failed', e); return; } // a failed change leaves her data as it was
    state = shape(out || draft);
    persist();
    listeners.forEach((l) => l(state));
  },
  replace(next) {
    state = shape(isObj(next) ? next : {});
    persist();
    listeners.forEach((l) => l(state));
  },
  reset() {
    // Erasing means erasing: the spare copy goes too, and today's rotation is skipped.
    try { localStorage.removeItem(LG_KEY); localStorage.removeItem(RESTORED_KEY); } catch {}
    lgDay = localDay(); restoredFrom = null;
    state = fresh();
    persist();
    listeners.forEach((l) => l(state));
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

/** React-style hook: re-render when the store changes. */
export function useStore() {
  const [, force] = useState(0);
  useEffect(() => store.subscribe(() => force((n) => n + 1)), []);
  return store.get();
}

// Ask the browser to keep our storage even when the phone is low on space.
try { navigator.storage?.persist?.(); } catch {}
