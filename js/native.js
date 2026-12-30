// E8.2: reminders that live on the iPhone itself (Capacitor Local Notifications). No server needed.
// Off while PUSH_OPEN is false. Permission is asked only from a button tap. Everything is injectable so tests use a mock.
// One reminder is scheduled at a time, for the next time her chosen hour comes round. If she trained today it starts tomorrow,
// so a reminder never arrives on a day she already trained. It is re-planned each time the app opens and after a workout is saved.
import { NUDGE_TEXT, nudgePlan } from './push.js';

export const NATIVE_NOTE_ID = 4801;
const plugin = (deps) => deps?.plugin || globalThis.window?.Capacitor?.Plugins?.LocalNotifications || null;
const isNative = (deps) => deps && 'native' in deps ? !!deps.native : !!(globalThis.window?.Capacitor?.isNativePlatform?.());

/** Can the iPhone app schedule reminders on its own? Native app, flag on, plugin present. */
export const nativeRemindersAvailable = (open, deps = {}) => !!open && isNative(deps) && !!plugin(deps);

/** Pure: the next time to show it. Today at `hour` if that is still ahead and she has not trained today, otherwise tomorrow. */
export function nextNudgeAt(now, hour, trainedToday) {
  const d = new Date(now); d.setHours(hour, 0, 0, 0);
  if (trainedToday || d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1);
  return d;
}

/** Plan (or re-plan) the one reminder. Does not ask permission. Returns true when something is scheduled. */
export async function planNativeReminder(settings, { open, now = new Date(), trainedToday = false, ...deps } = {}) {
  if (!nativeRemindersAvailable(open, deps)) return false;
  const p = plugin(deps); const { off, hour } = nudgePlan(settings);
  try {
    await p.cancel({ notifications: [{ id: NATIVE_NOTE_ID }] });
    if (off || !settings.nativeNudgeOn) return false;
    await p.schedule({ notifications: [{ id: NATIVE_NOTE_ID, title: 'Kindstart', body: NUDGE_TEXT, schedule: { at: nextNudgeAt(now, hour, trainedToday), allowWhileIdle: true } }] });
    return true;
  } catch { return false; }
}

/** Turn it on. Called from a tap. Returns { ok, reason }. */
export async function enableNativeReminders(settings, { open, ...deps } = {}) {
  if (!open) return { ok: false, reason: 'closed' };
  if (!nativeRemindersAvailable(open, deps)) return { ok: false, reason: 'unavailable' };
  try {
    const r = await plugin(deps).requestPermissions();
    if (r?.display !== 'granted') return { ok: false, reason: 'denied' };
    return { ok: true };
  } catch (e) { return { ok: false, reason: 'error' }; }
}

export async function disableNativeReminders({ open, ...deps } = {}) {
  if (!nativeRemindersAvailable(open, deps)) return false;
  try { await plugin(deps).cancel({ notifications: [{ id: NATIVE_NOTE_ID }] }); return true; } catch { return false; }
}
