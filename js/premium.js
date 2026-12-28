// Kindstart Premium on the phone: checkout, unlocking, status and AI scans (all through the Kindstart server).
import { store } from './store.js';
import { bump } from './premiumuse.js';
import { PREMIUM_API, NO_LIVE_CALLS } from './config.js';

export class PremiumError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
}

/** account.js registers this so a checkout started while signed in is tied to the account (no import cycle). */
let sessionFn = () => null;
export const setSessionProvider = (f) => { sessionFn = f; };
export const premiumConfigured = () => !!PREMIUM_API;
export const premium = (s = store.get()) => s.settings.premium || null;
export const isPremium = (s = store.get()) => !!premium(s)?.active;

async function call(path, body, { timeout = 30000 } = {}) {
  if (!PREMIUM_API) throw new PremiumError('setup', 'Kindstart Premium isn’t available yet.');
  if (!navigator.onLine) throw new PremiumError('offline', 'You’re offline. Connect to the internet and try again.');
  // E0.4: the server is told when the person is 13 to 17 so the AI never comments on body shape, weight-loss pace or cutting
  const pa = Number(store.get().profile?.age);
  if (pa >= 13 && pa < 18 && body && typeof body === 'object') body = { ...body, minor: true };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeout);
  let res;
  try {
    res = await fetch(PREMIUM_API.replace(/\/$/, '') + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal,
    });
  } catch (e) {
    if (e?.name === 'AbortError') throw new PremiumError('timeout', 'That took too long. Check your connection and try again.');
    throw new PremiumError('offline', 'Couldn’t reach Kindstart’s server. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fallback = res.status === 413 ? 'That photo is too large. Try a different one.'
      : res.status >= 500 ? 'Kindstart’s server had a hiccup. Please try again in a minute.'
      : 'That didn’t work this time. Please try again.';
    const err = new PremiumError(data.error || 'server', data.message || fallback); err.status = res.status; throw err;
  }
  if (USES[path]) bump(USES[path]);   // private on-phone count for "Your Premium"
  return data;
}

const USES = { '/scan': 'scan', '/describe': 'describe', '/label': 'label', '/ask': 'ask', '/week': 'week', '/fridge': 'fridge', '/fridgephoto': 'fridgephoto' };
function save(token, info) {
  store.update((s) => {
    if (info.active && !s.settings.premium?.active && !s.settings.premiumTourSeen) s.settings.premiumTourPending = true;   // a calm tour, once, only on a new unlock
    s.settings.premium = {
      token: token ?? s.settings.premium?.token,
      active: !!info.active, status: info.status, plan: info.plan || null,
      trialEnd: info.trialEnd || null, renews: info.renews || null, cancelAtPeriodEnd: !!info.cancelAtPeriodEnd,
      checkedAt: Date.now(),
    };
  });
}

const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

/** Open Stripe Checkout for the chosen plan ('month' | 'year'). */
export async function startCheckout(plan) {
  const claimId = randomId();
  store.update((s) => { s.settings.pendingClaim = { id: claimId, at: Date.now() }; });
  const code = store.get().settings.trialCode || undefined;   // a code the server already said is good; it checks again at checkout
  let url;
  try { ({ url } = await call('/checkout', { plan, claimId, session: sessionFn() || undefined, code })); }
  catch (e) {
    if (e.kind === 'bad_trial_code' || e.kind === 'trial_used') store.update((s) => { delete s.settings.trialCode; });   // she can still subscribe, without the trial
    throw e;
  }
  location.href = url;
}

/**
 * Pick up a finished checkout. Uses the claim id saved before leaving, so it also works when
 * an iPhone home-screen app finished paying in a separate Safari window.
 */
export async function checkPendingClaim() {
  const pending = store.get().settings.pendingClaim;
  if (!pending || !PREMIUM_API) return false;
  if (Date.now() - pending.at > 7 * 24 * 3600 * 1000) {
    store.update((s) => { delete s.settings.pendingClaim; });
    return false;
  }
  try {
    const r = await call('/claim', { claimId: pending.id });
    if (!r.ready) return false;
    save(r.token, r);
    store.update((s) => { delete s.settings.pendingClaim; });
    return true;
  } catch {
    return false;
  }
}

/** iPhone app: give the server what Apple signed for a purchase and keep the Premium it answers with. */
export async function linkAppStore(jws) {
  const r = await call('/appstore/verify', { transaction: jws, session: sessionFn() || undefined });
  save(r.token, r);
  return r;
}

/** Is this a trial code (8 days free)? Returns { valid, days } or null when the server is old or cannot be reached (then nothing about trials is shown). */
export async function checkTrialCode(code) {
  try { const r = await call('/trial/check', { code }); return r && typeof r.valid === 'boolean' ? r : null; }
  catch (e) { if (e.kind === 'slow_down') throw e; return null; }
}
/** Keep (or forget) a trial code that the server said is good. Plain words, no personal data. */
export function setTrialCode(code) {
  store.update((s) => { if (code) s.settings.trialCode = String(code).toUpperCase(); else delete s.settings.trialCode; });
}
/** A link like ?code=LAUNCH fills the code box (never applies it by itself) and is then removed from the address bar. */
export function takeCodeFromLink() {
  try {
    const u = new URL(location.href); const c = (u.searchParams.get('code') || '').trim().toUpperCase();
    if (!c) return null;
    u.searchParams.delete('code'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
    if (!/^[A-Z0-9]{3,20}$/.test(c)) return null;
    store.update((s) => { s.settings.trialCodeDraft = c; });
    return c;
  } catch { return null; }
}

export async function redeemCode(code) {
  const r = await call('/redeem', { code });
  save(r.token, r);
  return r;
}

/** Refresh status from the server (renewals, cancellations, trial end). */
export async function refreshStatus({ force = false } = {}) {
  const p = premium();
  if (!p?.token || !PREMIUM_API) return p;
  if (!force && Date.now() - (p.checkedAt || 0) < 6 * 3600 * 1000) return p;
  try { save(null, await call('/status', { token: p.token })); } catch {}
  return premium();
}

export async function openPortal() {
  const { url } = await call('/portal', { token: premium()?.token });
  location.href = url;
}

export function forgetPremium() {
  store.update((s) => { delete s.settings.premium; delete s.settings.pendingClaim; });
}

// ---- Try 3 scans free (Y1). Only active when the worker says so; an old worker (404) or any error means "off", exactly as before.
// The device id is random, lives only in this browser, and holds nothing about the person.
const FS_KEY = 'forma:freescans';
let fsInfo = null;   // { enabled, total, left } as last heard from the worker
const fsRead = () => { try { return JSON.parse(localStorage.getItem(FS_KEY) || '{}') || {}; } catch { return {}; } };
const fsWrite = (o) => { try { localStorage.setItem(FS_KEY, JSON.stringify(o)); } catch {} };
function fsDevice() {
  const o = fsRead();
  if (/^[a-f0-9]{32}$/.test(o.id || '')) return o.id;
  const id = randomId(); fsWrite({ ...o, id }); return id;
}
const fsListeners = new Set();
export const onFreeScans = (f) => { fsListeners.add(f); return () => fsListeners.delete(f); };
const fsSet = (info) => { fsInfo = info; fsListeners.forEach((f) => f(info)); };
/** What the app knows about free scans right now: null (off or unknown) or { total, left }. */
export const freeScansNow = () => (fsInfo?.enabled && !isPremium() ? { total: fsInfo.total, left: fsInfo.left ?? fsInfo.total } : null);
/** Ask the worker whether free scans are on. Never throws; never contacts the server for a member. */
export async function refreshFreeScans() {
  if (isPremium() || !PREMIUM_API || NO_LIVE_CALLS) { fsSet(null); return null; }
  try {
    const r = await call('/free-scans', { device: fsDevice() }, { timeout: 8000 });
    fsSet(r && r.enabled === true ? { enabled: true, total: Number(r.total) || 3, left: Math.max(0, Number(r.left ?? r.total) || 0) } : null);
  } catch { fsSet(null); }
  return freeScansNow();
}

/** Friend codes (Y3): a paying member asks for a one-time code to share. Returns the code, or null when the server has it off. */
export async function createFriendCode() {
  const p = premium();
  if (!p?.token) throw new PremiumError('premium_required', 'Friend codes are for members.');
  const r = await call('/referral/create', { token: p.token });
  return r && r.ok === true && r.code ? r.code : null;
}

/** Send a meal photo to the Kindstart server for an AI estimate. */
export async function scanMeal(dataUrl, hint) {
  // Development-only hook for testing the review screen on localhost; never active on a real phone.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.__unfoldScanMock) return structuredClone(window.__unfoldScanMock);
  const p = premium();
  if (!p?.token) {
    if (!freeScansNow()) throw new PremiumError('premium_required', 'The AI scanner is part of Kindstart Premium.');
    const r = await call('/scan', { freeDevice: fsDevice(), image: dataUrl, hint }, { timeout: 75000 }).catch((e) => { if (e.kind === 'free_scans_used') fsSet({ enabled: true, total: fsInfo.total, left: 0 }); throw e; });
    if (typeof r.freeScansLeft === 'number') fsSet({ enabled: true, total: fsInfo.total, left: r.freeScansLeft });
    return r;
  }
  try {
    // Scans can take a while; allow up to 75 seconds. A failed request that never reached the server
    // is retried once automatically (no charge is possible because nothing was received).
    const req = () => call('/scan', { token: p.token, image: dataUrl, hint }, { timeout: 75000 });
    try { return await req(); } catch (e) {
      if (e.kind === 'offline' && navigator.onLine) { await new Promise((r) => setTimeout(r, 1200)); return await req(); }
      throw e;
    }
  } catch (e) {
    if (e.kind === 'premium_required') refreshStatus({ force: true });
    throw e;
  }
}

/** Ask Kindstart: one question to the coach. A server that doesn't know /ask yet (404/405) means "coming soon", never an error. */
export async function askForma(question, context, catalog) {
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.__formaAskMock) return structuredClone(await window.__formaAskMock(question));
  const p = premium();
  if (!p?.token) throw new PremiumError('premium_required', 'Ask Kindstart is part of Kindstart Premium.');
  try { return await call('/ask', { token: p.token, question, context, catalog }, { timeout: 40000 }); } catch (e) {
    if (e.status === 404 || e.status === 405) throw new PremiumError('soon', 'Ask Kindstart is coming soon. We’ll let you know here when it’s ready.');
    if (e.kind === 'premium_required') refreshStatus({ force: true });
    throw e;
  }
}

/** Describe a meal in words. A server that doesn't know /describe yet (404/405) means "coming soon", never an error. */
export async function describeMeal(text, candidates) {
  const slim = (candidates || []).map(({ id, name, serving }) => ({ id, name, serving }));
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.__formaDescribeMock) return structuredClone(await window.__formaDescribeMock(text, slim));
  const p = premium();
  if (!p?.token) throw new PremiumError('premium_required', 'Describing a meal is part of Kindstart Premium.');
  try { return await call('/describe', { token: p.token, text, candidates: slim }, { timeout: 40000 }); } catch (e) {
    if (e.status === 404 || e.status === 405) throw new PremiumError('soon', 'Describing a meal is coming soon. For now, search for the food or scan a photo.');
    if (e.kind === 'premium_required') refreshStatus({ force: true });
    throw e;
  }
}

/** Read a Nutrition Facts label from a photo. A server that doesn't know /label yet (404/405) means "coming soon". */
export async function readLabel(dataUrl) {
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.__formaLabelMock) return structuredClone(await window.__formaLabelMock(dataUrl));
  const p = premium();
  if (!p?.token) throw new PremiumError('premium_required', 'Reading a label is part of Kindstart Premium.');
  try { return await call('/label', { token: p.token, image: dataUrl }, { timeout: 50000 }); } catch (e) {
    if (e.status === 404 || e.status === 405) throw new PremiumError('soon', 'Reading a label is coming soon. For now, type the numbers in by hand.');
    if (e.kind === 'premium_required') refreshStatus({ force: true });
    throw e;
  }
}

/** Fridge photo: which of the app's own tick-box ids can be seen in a photo. Only ids the app sent can come back. "Coming soon" on an old server. */
export async function fridgePhotoCall(dataUrl, ids) {
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.__formaFridgePhotoMock) return structuredClone(await window.__formaFridgePhotoMock(dataUrl, ids));
  const p = premium();
  if (!p?.token) throw new PremiumError('premium_required', 'Looking in your fridge is part of Kindstart Premium.');
  try { return await call('/fridgephoto', { token: p.token, image: dataUrl, ids }, { timeout: 50000 }); } catch (e) {
    if (e.status === 404 || e.status === 405) throw new PremiumError('soon', 'Looking at a photo is coming soon. For now, tick what you have.');
    if (e.kind === 'premium_required') refreshStatus({ force: true });
    throw e;
  }
}

/** Your week, written for you. Quiet failure on purpose: the free recap is complete without it. */
export async function weekNoteCall(week, tweaks) {
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.__formaWeekMock) return structuredClone(await window.__formaWeekMock(week, tweaks));
  const p = premium();
  if (!p?.token) throw new PremiumError('premium_required', 'Your week, written for you, is part of Kindstart Premium.');
  return call('/week', { token: p.token, week, tweaks }, { timeout: 40000 });
}

/** What can I make? One new simple idea from what she ticked (words only, from the app's own list). "Coming soon" on an old server. */
export async function fridgeCall(have) {
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.__formaFridgeMock) return structuredClone(await window.__formaFridgeMock(have));
  const p = premium();
  if (!p?.token) throw new PremiumError('premium_required', 'What can I make? is part of Kindstart Premium.');
  try { return await call('/fridge', { token: p.token, have }, { timeout: 40000 }); } catch (e) {
    if (e.status === 404 || e.status === 405) throw new PremiumError('soon', 'New ideas are coming soon. Your matching recipes are shown above.');
    if (e.kind === 'premium_required') refreshStatus({ force: true });
    throw e;
  }
}

// When the app opens or comes back into view, finish any checkout and refresh status.
function onWake() {
  checkPendingClaim().then((ok) => { if (ok) window.dispatchEvent(new CustomEvent('unfold:premium-unlocked')); });
  refreshStatus();
}
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && onWake());
window.addEventListener('focus', onWake);
setTimeout(onWake, 0);
takeCodeFromLink();
