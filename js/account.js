// Kindstart accounts on the phone: sign in with an emailed code, then keep this phone's data
// backed up to the account and synced between devices.
//
// Account details live in their own small localStorage key, so the main data ('unfold:v1')
// keeps its exact shape. Progress photos stay on the phone (they're too big to sync).
import { store } from './store.js';
import { PREMIUM_API } from './config.js';
import { premium, redeemCode, PremiumError, setSessionProvider } from './premium.js';
import { mergeData } from './merge.js';
import { mergeStreak } from './streak.js';
import { syncPhotos, clearPhotoQueue } from './photosync.js';

const KEY = 'forma:account';
const BACKUP_KEY = 'forma:backup-before-sync';
const BASE_KEY = 'forma:syncbase';       // the copy this phone and the account last agreed on (for merging)
const EXPIRED_KEY = 'forma:expired';
const PUSH_DELAY = 15000;

let acct = readAcct();         // { email, session, base, dirty, lastSync } | null
let enabled = null;            // server says accounts are on?
let photosOn = null;           // ...and photo backup too?
const listeners = new Set();
let applying = false;          // true while we replace local data with the account's copy
let pushTimer = null;
let busy = false;

function readAcct() {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; }
}
function writeAcct(next) {
  acct = next;
  try { next ? localStorage.setItem(KEY, JSON.stringify(next)) : localStorage.removeItem(KEY); } catch {}
  listeners.forEach((l) => l(acct));
}
const patch = (p) => writeAcct({ ...acct, ...p });

export const account = () => acct;
/** If a sign-in ended by itself (not by her choice), who it was. Cleared when she signs in again or out on purpose. */
export function expiredSignIn() { try { return JSON.parse(localStorage.getItem(EXPIRED_KEY) || 'null'); } catch { return null; } }
const clearExpired = () => { try { localStorage.removeItem(EXPIRED_KEY); } catch {} };
/** A short device name for the "Signed-in devices" list. */
function deviceName() {
  const ua = navigator.userAgent || '';
  const d = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android phone' : /Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows PC' : 'A phone';
  const b = /CriOS|Chrome/.test(ua) ? 'Chrome' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : 'app';
  return `${d} · ${b}`;
}
export const signedIn = () => !!acct?.session;
setSessionProvider(() => acct?.session || null);
export function onAccount(fn) { listeners.add(fn); return () => listeners.delete(fn); }

async function call(path, body, { timeout = 30000 } = {}) {
  if (!PREMIUM_API) throw new PremiumError('setup', 'Accounts aren’t available yet.');
  if (!navigator.onLine) throw new PremiumError('offline', 'You’re offline. Connect to the internet and try again.');
  if (path === '/sync/pull' || path === '/sync/push') body = { ...body, streak: store.get().streak, tz: timeZone() };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeout);
  let res;
  try {
    res = await fetch(PREMIUM_API.replace(/\/$/, '') + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal,
    });
  } catch (e) {
    throw new PremiumError(e?.name === 'AbortError' ? 'timeout' : 'offline', 'Couldn’t reach Kindstart. Check your connection and try again.');
  } finally { clearTimeout(timer); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && acct) {            // her sign-in really ended: keep her data and base copy, remember who she was
      try { localStorage.setItem(EXPIRED_KEY, JSON.stringify({ email: acct.email, at: Date.now() })); } catch {}
      writeAcct(null);
    }
    throw new PremiumError(data.error || 'server', data.message || (res.status === 404 ? 'Accounts aren’t switched on yet.' : 'That didn’t work this time. Please try again.'));
  }
  if ((path === '/sync/pull' || path === '/sync/push') && data.streak) { serverStreak = data.streak; adoptStreak(); }
  return data;
}

let serverStreak = null;       // the streak the account last told us (checked against the server's own clock)
const timeZone = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } };
/** Fold the account's streak into this phone's, so deleting the app or using two phones never loses a day. */
function adoptStreak() {
  const cur = store.get().streak;
  const m = mergeStreak(cur, serverStreak);
  if (!m || JSON.stringify(m) === JSON.stringify(cur || null)) return;
  const was = applying; applying = true;
  try { store.update((d) => { d.streak = m; }); } finally { applying = was; }
}

/** Are accounts switched on at the server? (cached for this session) */
export async function accountsEnabled() {
  if (enabled !== null) return enabled;
  // On localhost the live server blocks our origin (CORS); skip unless a dev server is set.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && PREMIUM_API.includes('workers.dev')) return (enabled = false);
  try { const c = await call('/auth/config', {}, { timeout: 8000 }); enabled = !!c.enabled; photosOn = !!(c.enabled && c.photos); } catch { enabled = false; photosOn = false; }
  return enabled;
}

/** Is photo backup switched on at the server? (asks once per session) */
export async function photosEnabled() { await accountsEnabled(); return !!photosOn; }

let photoBusy = false;
/** Move progress photos to/from the account when it's switched on. Quiet; safe to call often. */
export async function syncPhotosNow() {
  if (!signedIn() || photoBusy || !(await photosEnabled())) return;
  photoBusy = true;
  try {
    const r = await syncPhotos((path, body) => call(path, body, { timeout: 60000 }), acct.session);
    if (r.down) store.update(() => {});            // let the Photos grid show what arrived
    patch({ photos: true, photosLeft: r.left });
  } catch { /* try again at the next sync */ }
  finally { photoBusy = false; }
}

export function sendCode(email) {
  return call('/auth/start', { email: String(email).trim() });
}

/** What to sync: everything except this-device-only bits. */
function syncable(s) {
  const { premium: _p, pendingClaim: _c, ...settings } = s.settings || {};
  return { ...s, settings };
}
const hasData = (s) => !!s?.profile;
function readBase() { try { return JSON.parse(localStorage.getItem(BASE_KEY) || 'null'); } catch { return null; } }
function writeBase(doc) { try { doc ? localStorage.setItem(BASE_KEY, JSON.stringify(doc)) : localStorage.removeItem(BASE_KEY); } catch { try { localStorage.removeItem(BASE_KEY); } catch {} } }
/** Server clock minus this phone's clock, learned at each pull; keeps "which edit is newer" honest if a phone's clock is off. */
const learnSkew = (r) => { if (r && typeof r.now === 'number' && Math.abs(r.now - Date.now()) < 400 * 864e5) patch({ skew: r.now - Date.now() }); };
const localEditedAt = () => (acct?.changedAt || Date.now()) + (acct?.skew || 0);

/**
 * Combine this phone's data with the account's, record by record, without losing either side.
 * A safety copy of this phone's data is kept first. Returns the merged document (already saved on the phone).
 */
export function combine(remote, remoteAt) {
  const localDoc = syncable(store.get());
  const merged = mergeData(readBase(), localDoc, remote, localEditedAt() >= (remoteAt || 0));
  applyRemote(merged);
  return merged;
}

function applyRemote(data) {
  const myStreak = store.get().streak;
  try { localStorage.setItem(BACKUP_KEY, JSON.stringify({ at: Date.now(), data: store.get() })); } catch {}
  const local = store.get().settings || {};
  applying = true;
  try {
    // Keep this phone's Premium and any unfinished checkout; take everything else from the account.
    store.replace({ ...data, settings: { ...(data.settings || {}), ...(local.premium ? { premium: local.premium } : {}), ...(local.pendingClaim ? { pendingClaim: local.pendingClaim } : {}) } });
  } finally { applying = false; }
  const keep = mergeStreak(myStreak, store.get().streak);
  if (keep) { applying = true; try { store.update((d) => { d.streak = keep; }); } finally { applying = false; } }
  adoptStreak();
}

/**
 * Finish signing in. Returns { choice: true } when both this phone and the account have data
 * and the person needs to pick which one to keep (call resolveConflict).
 */
export async function verifyCode(email, code) {
  const r = await call('/auth/verify', { email: String(email).trim(), code, device: deviceName() });
  clearExpired();
  writeAcct({ email: r.email, session: r.session, base: 0, dirty: false, lastSync: 0 });
  await bringPremium(r.premiumToken);
  const pulled = await call('/sync/pull', { session: r.session });
  learnSkew(pulled);
  const local = store.get();
  if (!pulled.data) {                       // empty account: back up this phone
    if (hasData(local)) await push({ force: true });
    else patch({ base: pulled.updatedAt });
    syncPhotosNow();
    return { choice: false, isNew: r.isNew };
  }
  if (!hasData(local)) {                    // fresh phone: load the account
    applyRemote(pulled.data);
    writeBase(pulled.data);
    patch({ base: pulled.updatedAt, dirty: false, lastSync: Date.now() });
    syncPhotosNow();
    return { choice: false, restored: true };
  }
  if (!pulled.data.profile || same(syncable(local).profile, pulled.data.profile)) {
    // Same person on both sides (or the account has no profile yet): nothing to ask, combine them.
    combine(pulled.data, pulled.updatedAt);
    await pushMerged(pulled.updatedAt);
    syncPhotosNow();
    return { choice: false, merged: true };
  }
  pendingRemote = pulled;                   // two different profiles: ask
  return { choice: true };
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let pendingRemote = null;
/** keep: 'account' (use the account's copy) or 'phone' (replace the account with this phone's data). */
export async function resolveConflict(keep) {
  if (!pendingRemote) pendingRemote = await call('/sync/pull', { session: acct.session });
  if (keep === 'merge' && pendingRemote.data) {
    combine(pendingRemote.data, pendingRemote.updatedAt);
    await pushMerged(pendingRemote.updatedAt);
    patch({ conflict: false });
  } else if (keep === 'account' && pendingRemote.data) {
    applyRemote(pendingRemote.data);
    writeBase(pendingRemote.data);
    patch({ base: pendingRemote.updatedAt, dirty: false, lastSync: Date.now(), conflict: false });
  } else {
    await push({ force: true });
    patch({ conflict: false });
  }
  pendingRemote = null;
}

async function bringPremium(token) {
  const mine = premium();
  if (token && !mine?.active) {
    try { await redeemCode(token); } catch {}
  } else if (mine?.token && token !== mine.token && signedIn()) {
    try { await call('/account/premium', { session: acct.session, token: mine.token }); } catch {}
  }
}

async function push({ force = false } = {}) {
  if (!signedIn()) return;
  const data = syncable(store.get());
  const r = await call('/sync/push', { session: acct.session, data, base: acct.base || 0, force });
  if (r.conflict) { await mergeAndPush(); return; }
  writeBase(data);
  patch({ base: r.updatedAt, dirty: false, lastSync: Date.now() });
}

/** After combining, save the merged copy to the account on top of what we just pulled. */
async function pushMerged(remoteAt) {
  patch({ base: remoteAt });
  const data = syncable(store.get());
  const r = await call('/sync/push', { session: acct.session, data, base: remoteAt, force: false });
  if (r.conflict) { patch({ conflict: false }); return mergeAndPush(); }   // someone saved in between: combine once more
  writeBase(data);
  patch({ base: r.updatedAt, dirty: false, lastSync: Date.now(), conflict: false });
}

/** Both sides changed since they last agreed: combine them instead of asking. */
let merging = 0;
async function mergeAndPush() {
  if (merging >= 3) { patch({ dirty: true }); return; }     // give up quietly; the next sync tries again
  merging++;
  try {
    const r = await call('/sync/pull', { session: acct.session });
    learnSkew(r);
    if (r.data) combine(r.data, r.updatedAt); else patch({ base: r.updatedAt });
    await pushMerged(r.updatedAt);
  } finally { merging--; }
}

/** Pull newer data from the account, or push this phone's changes. Safe to call often. */
export async function syncNow({ quiet = true } = {}) {
  if (!signedIn() || busy) return;
  busy = true;
  try {
    const r = await call('/sync/pull', { session: acct.session, since: acct.base || 0 });
    if (r.session) patch({ session: r.session });      // quiet refresh: she is never signed out while using the app
    if (r.premiumToken) await bringPremium(r.premiumToken);
    if (!r.same && r.updatedAt !== (acct.base || 0)) {
      learnSkew(r);
      if (acct.dirty) { if (r.data) { combine(r.data, r.updatedAt); await pushMerged(r.updatedAt); } }
      else {
        if (r.data) { applyRemote(r.data); writeBase(r.data); }
        patch({ base: r.updatedAt, lastSync: Date.now() });
      }
    } else if (acct.dirty) {
      await push();
    } else {
      patch({ lastSync: Date.now() });
    }
    syncPhotosNow();
  } catch (e) {
    if (!quiet) throw e;
  } finally { busy = false; }
}

export function signOut() {
  clearExpired();
  clearTimeout(pushTimer);
  writeAcct(null);
  writeBase(null);
  clearPhotoQueue();
}

/** Sends a fresh code to her own email: asked before deleting the account. Returns false on an older server that doesn't ask. */
/** Sends the confirm code. Returns { sent, subscription } (subscription is set when a paid plan is still active), or false on an old server. */
export async function startReauth() {
  try { const r = await call('/account/reauth', { session: acct.session }); return { sent: true, subscription: r.subscription || null }; }
  catch (e) { if (e.kind === 'not_found') return false; throw e; }
}
export async function deleteAccount(code, { ackSubscription = false } = {}) {
  await call('/account/delete', { session: acct.session, code, ...(ackSubscription ? { ackSubscription: true } : {}) });
  signOut();
}
/** Signed-in devices, and signing them all out (this phone stays signed in). */
export async function listDevices() { return (await call('/account/devices', { session: acct.session })).devices; }
export async function signOutEverywhere() {
  const r = await call('/account/signout-all', { session: acct.session });
  patch({ session: r.session });
  return r.devices;
}
/** Change the email: a code goes to the new address, then she types it. */
/** E2.6: friend-code calls (signed in only). */
export const friendsApi = (path, body = {}) => { if (!acct?.session) throw new PremiumError('signed_out', 'Sign in to use friends.'); return call('/friends/' + path, { ...body, session: acct.session }); };
export const startEmailChange = (email) => call('/account/email/start', { session: acct.session, email: String(email).trim() });
export async function finishEmailChange(code) {
  const r = await call('/account/email/verify', { session: acct.session, code });
  patch({ email: r.email });
  return r.email;
}

// Any change on this phone marks the account copy out of date, then pushes after a short pause.
let lastPremiumToken = premium()?.token || null;
store.subscribe((s) => {
  if (!signedIn() || applying) return;
  const tok = s.settings?.premium?.token || null;
  if (tok && tok !== lastPremiumToken) { lastPremiumToken = tok; call('/account/premium', { session: acct.session, token: tok }).catch(() => {}); }
  patch({ dirty: true, changedAt: Date.now() });
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { syncNow().catch(() => {}); }, PUSH_DELAY);
});

// Sync when the app opens or comes back into view, and try to save before it's hidden.
document.addEventListener('visibilitychange', () => {
  if (!signedIn()) return;
  if (document.visibilityState === 'visible') syncNow();
  else if (acct.dirty) { clearTimeout(pushTimer); push().catch(() => {}); }
});
setTimeout(() => syncNow(), 1500);
