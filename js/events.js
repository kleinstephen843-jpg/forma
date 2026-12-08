// Anonymous step counts (Y3). The app tells the Kindstart server only "someone reached step X": no id, no name, no cookie, no token.
// It sends nothing unless the server's /event answers ok:true (the owner turns that on with EVENTS_ENABLED); if the server says
// no, or is an old version, the app stays silent for a day. Each step is sent at most once per phone.
import { PREMIUM_API, NO_LIVE_CALLS } from './config.js';

export const STEPS = ['quiz_start', 'quiz_done', 'plan_seen', 'paywall_seen', 'trial_start', 'first_workout', 'day7_return'];
const KEY = 'forma:events';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const write = (o) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };

/** Which steps are true right now for this state? Pure, so it can be tested. */
export function stepsNow(s, now = Date.now()) {
  const out = [];
  if (!s?.profile) { out.push('quiz_start'); return out; }
  out.push('quiz_start', 'quiz_done');
  if (s.plan) out.push('plan_seen');
  if (Array.isArray(s.history) && s.history.length >= 1) out.push('first_workout');
  if (s.settings?.premium?.status === 'trialing') out.push('trial_start');
  if (s.profile.createdAt && now - s.profile.createdAt >= 7 * 86400000) out.push('day7_return');
  return out;
}

let busy = false;
/** Send one step if it has not been sent and the server wants events. Never throws. */
export async function track(step, now = Date.now()) {
  try {
    if (!STEPS.includes(step) || !PREMIUM_API || NO_LIVE_CALLS || typeof fetch !== 'function') return;
    const st = read();
    if (st.sent?.[step] || (st.off && now - st.off < 86400000) || busy) return;
    busy = true;
    const res = await fetch(PREMIUM_API.replace(/\/$/, '') + '/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ step }), keepalive: true });
    const data = res.ok ? await res.json().catch(() => ({})) : null;
    const cur = read();
    if (data && data.ok === true) write({ ...cur, off: 0, sent: { ...(cur.sent || {}), [step]: 1 } });
    else if (data) write({ ...cur, off: now });       // the server answered "not collecting": stay quiet for a day
    else if (res.status === 404 || res.status === 405) write({ ...cur, off: now });   // an old server
  } catch {} finally { busy = false; }
}

/** Watch the app's own data and send the steps she reaches, one at a time. */
export function installEvents(store) {
  let timer = null;
  const run = async () => { for (const step of stepsNow(store.get())) await track(step); };
  const later = () => { clearTimeout(timer); timer = setTimeout(run, 1500); };
  store.subscribe(later); later();
}
