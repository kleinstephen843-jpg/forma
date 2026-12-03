// FORMA data store: one JSON document saved in this phone's localStorage.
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
    settings: {},             // premium: { token, active, status, plan, … } once unlocked
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const data = JSON.parse(raw);
    return { ...defaults(), ...data, settings: { ...defaults().settings, ...(data.settings || {}) } };
  } catch {
    return defaults();
  }
}

let state = load();
const listeners = new Set();
let saveError = null;

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveError = null;
  } catch (e) {
    saveError = e;
    console.error('Save failed', e);
  }
}

export const store = {
  get: () => state,
  saveError: () => saveError,
  /** Mutate a copy of the state, then save and notify. */
  update(fn) {
    const draft = structuredClone(state);
    const out = fn(draft);
    state = out || draft;
    persist();
    listeners.forEach((l) => l(state));
  },
  replace(next) {
    state = { ...defaults(), ...next };
    persist();
    listeners.forEach((l) => l(state));
  },
  reset() {
    state = defaults();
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
