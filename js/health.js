// Apple Health (H1), read-only: steps, calories burned, workouts. iPhone app only; on the web nothing here shows.
// Plugin @capgo/capacitor-health (docs read 2026-12-06), reached as window.Capacitor.Plugins.Health. Off while HEALTH_OPEN is false.
import { HEALTH_OPEN } from './config.js';
import { isNativeApp } from './iap.js';
import { store } from './store.js';
import { ymd, addDays } from './calc.js';

const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const devOn = () => { try { return local && localStorage.getItem('unfold:devHealth') === '1'; } catch { return false; } };
const plugin = () => window.Capacitor?.Plugins?.Health || null;
/** Apple Health can be used: in the iPhone app, switched on, plugin present. */
export const healthAvailable = () => isNativeApp() && (HEALTH_OPEN || devOn()) && !!plugin();
/** She has connected it. */
export const healthConnected = (s = store.get()) => healthAvailable() && !!s.health?.on;
export const STEP_GOALS = [3000, 4000, 5000, 6000, 7000, 8000, 10000, 12000];
export const DEFAULT_STEP_GOAL = 5000;
export const stepGoal = (s = store.get()) => { const g = +s.health?.goal; return g >= 3000 && g <= 12000 ? Math.round(g) : DEFAULT_STEP_GOAL; };
export const healthDay = (s, date) => { const d = s.health?.days?.[date]; return { steps: Math.max(0, Math.round(+d?.steps || 0)), kcal: Math.max(0, Math.round(+d?.kcal || 0)) }; };

const KINDS = [[/run|jog/i, 'run', 'Run'], [/walk|hik/i, 'walk', 'Walk'], [/cycl|bik/i, 'bike', 'Bike'], [/swim/i, 'swim', 'Swim'],
  [/yoga|pilates|stretch|flexib|mind/i, 'yoga', 'Yoga or stretch class'], [/danc/i, 'dance', 'Dance']];
/** Apple's workout name to one of our kinds. Anything unknown becomes "other" (never dropped). */
export const kindOf = (name) => { const k = KINDS.find((x) => x[0].test(String(name || ''))); return k ? { id: k[1], label: k[2] } : { id: 'other', label: 'Workout' }; };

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
/** "Not now": hide the card. */
export const hideHealthCard = () => store.update((st) => { st.health = { ...(st.health || {}), hidden: true }; });
/** Disconnect: stop reading and forget what was kept from Apple Health. (Apple's own permission is changed in Settings > Health.) */
export const disconnectHealth = () => store.update((st) => { st.health = { goal: st.health?.goal, hidden: true }; });
export const setStepGoal = (n) => store.update((st) => { st.health = { ...(st.health || {}), goal: Math.min(12000, Math.max(3000, Math.round(+n) || DEFAULT_STEP_GOAL)) }; });
/** Show the "Connect Apple Health" card on Home. */
export const showHealthCard = (s = store.get()) => healthAvailable() && !s.health?.on && !s.health?.hidden;

/** Imported workouts that she has not already logged by hand (same day, same kind, within 30 minutes of when she logged it). */
export function importedActivities(s) {
  const mine = s.activities || [];
  return (s.health?.workouts || []).filter((w) => !mine.some((a) => a.date === w.date && (a.type === w.kind) && Math.abs((a.startedAt || 0) - w.startedAt) <= 30 * 60 * 1000));
}
/** "Run · 3.1 miles · 32 min · 290 cal" in her units. */
export function workoutLine(w, units) {
  const parts = [(KINDS.find((x) => x[1] === w.kind) || [0, 0, 'Workout'])[2]];
  if (w.meters) parts.push(units === 'metric' ? (w.meters / 1000).toFixed(1) + ' km' : (w.meters / 1609.344).toFixed(1) + ' miles');
  parts.push(w.minutes + ' min'); if (w.kcal) parts.push(w.kcal + ' cal');
  return parts.join(' · ');
}
