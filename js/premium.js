// Unfold Premium on the phone: checkout, unlocking, status and AI scans (all through the Unfold server).
import { store } from './store.js';
import { PREMIUM_API } from './config.js';

export class PremiumError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
}

export const premiumConfigured = () => !!PREMIUM_API;
export const premium = (s = store.get()) => s.settings.premium || null;
export const isPremium = (s = store.get()) => !!premium(s)?.active;

async function call(path, body) {
  if (!PREMIUM_API) throw new PremiumError('setup', 'Unfold Premium isn’t available yet.');
  if (!navigator.onLine) throw new PremiumError('offline', 'You’re offline. Connect to the internet and try again.');
  let res;
  try {
    res = await fetch(PREMIUM_API.replace(/\/$/, '') + path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
  } catch {
    throw new PremiumError('offline', 'Couldn’t reach Unfold’s server. Check your connection and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new PremiumError(data.error || 'server', data.message || 'Something went wrong. Please try again.');
  return data;
}

function save(token, info) {
  store.update((s) => {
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
  const { url } = await call('/checkout', { plan, claimId });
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

/** Send a meal photo to the Unfold server for an AI estimate. */
export async function scanMeal(dataUrl, hint) {
  // Development-only hook for testing the review screen on localhost; never active on a real phone.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.__unfoldScanMock) return structuredClone(window.__unfoldScanMock);
  const p = premium();
  if (!p?.token) throw new PremiumError('premium_required', 'The AI scanner is part of Unfold Premium.');
  try {
    return await call('/scan', { token: p.token, image: dataUrl, hint });
  } catch (e) {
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
