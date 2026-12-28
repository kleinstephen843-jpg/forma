// E2.3: reminders that arrive. Pure helpers plus a small Web Push client (everything injectable, so it is testable with a mock).
// Settings (all optional, missing = as before): reminderHour (0-23), nudgeOff (true = "No reminders"), pushOn, pushId.
// Behind PUSH_OPEN in config.js. While that is false the calendar file in Profile stays the only reminder.
// Config (flag and server address) is passed in by the caller, so this file has no browser-only imports and tests can run it in node.

export const NUDGE_TEXT = "Today's 10 minutes is ready.";
export const NUDGE_TRACKS = ['lockin', 'lift', 'prep'];
/** Hours offered for the nudge time. */
export const NUDGE_HOURS = [7, 8, 9, 12, 17, 18, 19, 20];

/** Does this track get the "When should we nudge you?" question? Gentle keeps its own calmer reminders. */
export const asksNudge = (track) => NUDGE_TRACKS.includes(track);

/** { off, hour } from settings. Off wins; default hour is 18. */
export function nudgePlan(settings = {}) {
  const h = Number(settings.reminderHour);
  return { off: !!settings.nudgeOff, hour: Number.isInteger(h) && h >= 0 && h <= 23 ? h : 18 };
}

/** Pure rule for the sending side (mirrored in server/worker.js): at most one a day, never after she trained today. */
export function shouldRemind({ off, hour, localHour, localDate, lastSent, trainedDate }) {
  if (off) return false;
  if (localHour !== hour) return false;
  if (lastSent === localDate) return false;
  if (trainedDate === localDate) return false;
  return true;
}

export function pushSupported(env = globalThis) {
  return !!(env.navigator && 'serviceWorker' in env.navigator && env.PushManager && env.Notification);
}

/** The button shows only when the flag is on and the browser can do it (the installed iPhone app counts). */
export const canOfferPush = (open, env = globalThis) => !!open && pushSupported(env);

export function b64ToBytes(s) {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

async function call(path, body, fetchFn, api) {
  if (!api) throw new Error('no server');
  const r = await fetchFn(api + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'failed');
  return j;
}

/**
 * Turn reminders on. Permission is asked here, and only here (called from a button tap).
 * Returns { ok, reason }. deps: { open (the PUSH_OPEN flag), api (server address, '' when none), reg, notification, fetchFn, tz, today }.
 */
export async function enablePush(settings, deps = {}) {
  if (!deps.open) return { ok: false, reason: 'closed' };
  const notification = deps.notification || globalThis.Notification;
  const fetchFn = deps.fetchFn || globalThis.fetch.bind(globalThis);
  try {
    const perm = await notification.requestPermission();
    if (perm !== 'granted') return { ok: false, reason: 'denied' };
    const reg = deps.reg || (await navigator.serviceWorker.ready);
    const cfg = await call('/push/config', {}, fetchFn, deps.api);
    if (!cfg.key) return { ok: false, reason: 'server' };
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(cfg.key) });
    const id = settings.pushId || newId();
    const { hour } = nudgePlan(settings);
    const tz = deps.tz || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    await call('/push/subscribe', { id, sub: sub.toJSON ? sub.toJSON() : sub, hour, tz, trained: deps.today || null }, fetchFn, deps.api);
    return { ok: true, id };
  } catch (e) { return { ok: false, reason: 'error', message: String(e && e.message || e) }; }
}

export async function disablePush(settings, deps = {}) {
  const fetchFn = deps.fetchFn || globalThis.fetch.bind(globalThis);
  try {
    const reg = deps.reg || (await navigator.serviceWorker.ready);
    const sub = await reg.pushManager.getSubscription();
    if (sub) await sub.unsubscribe();
  } catch { /* nothing to undo */ }
  if (settings.pushId) { try { await call('/push/unsubscribe', { id: settings.pushId }, fetchFn, deps.api); } catch { /* the server forgets it on the next failed send */ } }
  return { ok: true };
}

/** Tell the server her chosen hour changed or that she trained today (so no reminder comes). Quiet on failure. */
export async function syncPush(settings, { hour, trained, tz, open, api } = {}, fetchFn = globalThis.fetch?.bind(globalThis)) {
  if (!open || !settings.pushOn || !settings.pushId || !fetchFn) return false;
  try {
    await call('/push/state', { id: settings.pushId, ...(hour != null ? { hour } : {}), ...(trained ? { trained } : {}), ...(tz ? { tz } : {}) }, fetchFn, api);
    return true;
  } catch { return false; }
}
