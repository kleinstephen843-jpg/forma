// Apple Health (H1), read-only: steps, calories burned, workouts. iPhone app only; on the web nothing here shows.
// Plugin @capgo/capacitor-health (docs read 2026-12-06), reached as window.Capacitor.Plugins.Health. Off while HEALTH_OPEN is false.
import { HEALTH_OPEN } from './config.js';
import { isNativeApp } from './iap.js';
import { store } from './store.js';
import { ymd, addDays } from './calc.js';
import { stepGoal as goalOf, healthDay, kindOf, STEP_GOALS, DEFAULT_STEP_GOAL, importedActivities, workoutLine } from './healthcalc.js';
export { healthDay, kindOf, STEP_GOALS, DEFAULT_STEP_GOAL, importedActivities, workoutLine };
export const stepGoal = (s = store.get()) => goalOf(s);

const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const devOn = () => { try { return local && localStorage.getItem('unfold:devHealth') === '1'; } catch { return false; } };
const plugin = () => window.Capacitor?.Plugins?.Health || null;
/** Apple Health can be used: in the iPhone app, switched on, plugin present. */
export const healthAvailable = () => isNativeApp() && (HEALTH_OPEN || devOn()) && !!plugin();
/** She has connected it. */
export const healthConnected = (s = store.get()) => healthAvailable() && !!s.health?.on;
const iso = (d) => d.toISOString();
const dayOf = (d) => ymd(d);

/** Pure: turn plugin answers into the small record we keep. Daily totals and workouts only. */
export function cleanHealth(steps, energy, workouts) {
  const days = {};
  const add = (list, key) => { for (const x of Array.isArray(list?.samples) ? list.samples : []) { const t = new Date(x?.startDate); const v = Math.round(+x?.value); if (isNaN(t) || !(v >= 0) || v > 1e6) continue; const k = dayOf(t); days[k] = days[k] || { steps: 0, kcal: 0 }; days[k][key] += v; } };
  add(steps, 'steps'); add(energy, 'kcal');
  const ws = [];
  for (const w of Array.isArray(workouts?.workouts) ? workouts.workouts : []) {
    const t = new Date(w?.startDate); const minutes = Math.round((+w?.duration || 0) / 60);
    if (isNaN(t) || minutes < 1) continue;
    const k = kindOf(w.workoutType);
    const meters = +w.totalDistance > 0 ? Math.round(+w.totalDistance) : 0;
    const kcal = +w.totalEnergyBurned > 0 ? Math.round(+w.totalEnergyBurned) : 0;
    ws.push({ id: 'h' + t.getTime().toString(36), date: dayOf(t), kind: k.id, minutes: Math.min(minutes, 600), startedAt: t.getTime(), ...(meters ? { meters } : {}), ...(kcal ? { kcal } : {}) });
  }
  return { days, workouts: ws.slice(0, 200) };
}

let busy = null;
/** Read today and the last 7 days from Apple Health and keep the totals. Safe to call often; quietly does nothing if off. */
export function refreshHealth(now = new Date()) {
  const s = store.get();
  if (!healthConnected(s)) return Promise.resolve(false);
  if (busy) return busy;
  const start = new Date(now); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - 7);
  const p = plugin();
  const q = (dataType) => p.queryAggregated({ dataType, startDate: iso(start), endDate: iso(now), bucket: 'day', aggregation: 'sum' });
  busy = (async () => {
    try {
      const [steps, energy, workouts] = await Promise.all([q('steps'), q('calories'), p.queryWorkouts({ startDate: iso(start), endDate: iso(now), limit: 100 })]);
      const got = cleanHealth(steps, energy, workouts);
      store.update((st) => {
        const h = st.health = st.health && typeof st.health === 'object' ? st.health : {};
        h.days = { ...(h.days || {}), ...got.days };
        // keep only the last 60 days of totals so the saved data never grows without limit
        const keep = ymd(addDays(now, -60)); for (const k of Object.keys(h.days)) if (k < keep) delete h.days[k];
        const have = new Map((h.workouts || []).map((w) => [w.id, w])); for (const w of got.workouts) have.set(w.id, w);
        h.workouts = [...have.values()].filter((w) => w.date >= keep).sort((a, b) => a.startedAt - b.startedAt);
        h.at = Date.now();
      });
      return true;
    } catch { return false; } finally { busy = null; }
  })();
  return busy;
}

/** Ask Apple's permission sheet (read only). Resolves 'connected', 'denied' or 'error'. */
export async function connectHealth() {
  if (!healthAvailable()) return 'error';
  try {
    const r = await plugin().requestAuthorization({ read: ['steps', 'calories', 'workouts'], write: [] });
    // Apple does not tell an app which reads were refused (that is by design); nothing readable at all means denied.
    if (r && Array.isArray(r.readDenied) && r.readDenied.length >= 3 && !(r.readAuthorized || []).length) return 'denied';
  } catch { return 'error'; }
  store.update((st) => { st.health = { ...(st.health || {}), on: true, hidden: true }; });
  refreshHealth();
  return 'connected';
}
// E8.2: two extras, each behind its own tap. (1) read her latest body weight, (2) write finished workouts. Both need HEALTH_OPEN and the iPhone app.
/** Pure: the newest sample as { date, kg }, or null. */
export function latestWeight(res) {
  let best = null;
  for (const x of Array.isArray(res?.samples) ? res.samples : []) {
    const t = new Date(x?.startDate); let kg = +x?.value;
    if (isNaN(t) || !(kg > 0)) continue;
    if (/lb|pound/i.test(x?.unit || '')) kg = kg * 0.45359237;
    if (kg < 20 || kg > 400) continue;
    if (!best || t > best.t) best = { t, kg };
  }
  return best ? { date: dayOf(best.t), kg: Math.round(best.kg * 10) / 10 } : null;
}
/** Ask for weight (read) and workouts (write). Only from a tap. Resolves 'connected', 'denied' or 'error'. */
export async function connectHealthExtras() {
  if (!healthAvailable()) return 'error';
  try {
    const r = await plugin().requestAuthorization({ read: ['steps', 'calories', 'workouts', 'weight'], write: ['workouts'] });
    if (r && Array.isArray(r.readDenied) && r.readDenied.length >= 4 && !(r.readAuthorized || []).length && !(r.writeAuthorized || []).length) return 'denied';
  } catch { return 'error'; }
  store.update((st) => { st.health = { ...(st.health || {}), on: true, hidden: true, extras: true }; });
  return 'connected';
}
/** Read her newest weight from Health and add it to her weights if that day has none. Tap only. Returns { date, kg } or null. */
export async function importHealthWeight(now = new Date()) {
  if (!healthConnected() || !store.get().health?.extras) return null;
  try {
    const start = new Date(now); start.setDate(start.getDate() - 30);
    const w = latestWeight(await plugin().readSamples({ dataType: 'weight', startDate: iso(start), endDate: iso(now), limit: 30 }));
    if (!w) return null;
    store.update((st) => { if (!st.weights.some((x) => x.date === w.date)) st.weights.push({ date: w.date, kg: w.kg }); });
    return w;
  } catch { return null; }
}
/** Write a finished workout to Health. Only when she turned it on. Quiet on any failure. */
export async function writeHealthWorkout(h) {
  const s = store.get();
  if (!healthConnected(s) || !s.health?.extras || !s.health?.writeOn || !h || !(h.startedAt > 0) || !(h.endedAt > h.startedAt)) return false;
  try {
    const p = plugin();
    // Method name to confirm on the Mac with the real plugin (see launch/JANUARY.md).
    if (typeof p.saveWorkout !== 'function') return false;
    await p.saveWorkout({ workoutType: 'traditionalStrengthTraining', startDate: iso(new Date(h.startedAt)), endDate: iso(new Date(h.endedAt)) });
    return true;
  } catch { return false; }
}
export const setHealthWrite = (on) => store.update((st) => { st.health = { ...(st.health || {}), writeOn: !!on }; });

/** "Not now": hide the card. */
export const hideHealthCard = () => store.update((st) => { st.health = { ...(st.health || {}), hidden: true }; });
/** Disconnect: stop reading and forget what was kept from Apple Health. (Apple's own permission is changed in Settings > Health.) */
export const disconnectHealth = () => store.update((st) => { st.health = { goal: st.health?.goal, hidden: true }; });
export const setStepGoal = (n) => store.update((st) => { st.health = { ...(st.health || {}), goal: Math.min(12000, Math.max(3000, Math.round(+n) || DEFAULT_STEP_GOAL)) }; });
/** Show the "Connect Apple Health" card on Home. */
export const showHealthCard = (s = store.get()) => healthAvailable() && !s.health?.on && !s.health?.hidden;

