// Paying with the App Store inside the iPhone app (Y5). Runs ONLY inside the Capacitor app; on the web nothing here does anything.
// The plugin is @capgo/native-purchases (StoreKit 2; see ios/README.md for why and what is not confirmed). It is reached as
// window.Capacitor.Plugins.NativePurchases, so the website bundle has no import of it. Purchases stay paused: IAP_OPEN is false.
import { IAP_OPEN, IAP_PRODUCTS } from './config.js';
import { linkAppStore, PremiumError } from './premium.js';

const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const devOn = () => { try { return local && localStorage.getItem('unfold:devIap') === '1'; } catch { return false; } };
/** True only inside the iPhone app. */
export const isNativeApp = () => !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
const plugin = () => window.Capacitor?.Plugins?.NativePurchases || null;
const productFor = (plan) => (devOn() ? { month: 'test.month', year: 'test.year' } : IAP_PRODUCTS)[plan] || '';
/** In-app purchase is available: in the app, switched on, real product ids set, plugin present. */
export function iapOn() {
  if (!isNativeApp() || !(IAP_OPEN || devOn()) || !plugin()) return false;
  return ['month', 'year'].every((p) => productFor(p) && !/^REPLACE/.test(productFor(p)));
}
const jwsOf = (x) => (x && (x.jwsRepresentation || x.jws || x.signedTransaction)) || '';
const cancelled = (e) => /cancel/i.test(String(e?.code || '') + ' ' + String(e?.message || ''));

/** Buy a plan. Resolves { cancelled: true } when she backs out (that is not an error). */
export async function buyInApp(plan) {
  if (!iapOn()) throw new PremiumError('setup', 'Buying in the app isn’t open yet.');
  let res;
  try { res = await plugin().purchaseProduct({ productIdentifier: productFor(plan), productType: 'subs', quantity: 1 }); }
  catch (e) {
    if (cancelled(e)) return { cancelled: true };
    throw new PremiumError('store', 'The App Store couldn’t finish that. You haven’t been charged for anything that didn’t go through. Please try again.');
  }
  const jws = jwsOf(res);
  if (!jws) throw new PremiumError('store', 'The App Store didn’t send back the purchase. If you were charged, tap “Restore purchases”.');
  const r = await linkAppStore(jws);
  return { cancelled: false, active: !!r.active };
}

/** "Restore purchases": ask the App Store what she already owns and let the server confirm it. */
export async function restoreInApp() {
  if (!iapOn()) throw new PremiumError('setup', 'Restoring in the app isn’t open yet.');
  const p = plugin();
  let list;
  try { await p.restorePurchases?.(); const r = await p.getPurchases({ productType: 'subs' }); list = Array.isArray(r) ? r : r?.purchases || r?.transactions || []; }
  catch (e) {
    if (cancelled(e)) return { cancelled: true };
    throw new PremiumError('store', 'The App Store couldn’t be reached. Please try again in a moment.');
  }
  const jwsList = list.map(jwsOf).filter(Boolean).slice(0, 5);
  for (const jws of jwsList) {
    try { const r = await linkAppStore(jws); if (r.active) return { restored: true }; } catch (e) { if (e.kind === 'offline' || e.kind === 'timeout') throw e; }
  }
  return { restored: false };
}

/** Apple offer codes (for example LAUNCH: 8 days free). Redeemed through Apple's own sheet, so the code never passes through Kindstart.
 *  Needs a plugin method that opens the sheet (StoreKit's presentOfferCodeRedeemSheet). Which plugin method does this is NOT confirmed; see launch/APP_STORE.md. */
export const offerCodeOn = () => iapOn() && typeof plugin()?.presentCodeRedemptionSheet === 'function';
export async function redeemOfferCode() {
  if (!offerCodeOn()) throw new PremiumError('setup', 'Redeeming a code in the app isn’t open yet.');
  try { await plugin().presentCodeRedemptionSheet(); }
  catch (e) { if (cancelled(e)) return { cancelled: true }; throw new PremiumError('store', 'The App Store couldn’t open the code sheet. Please try again.'); }
  // After Apple's sheet the new subscription arrives like a restore; look for it.
  try { const r = await restoreInApp(); return { cancelled: false, restored: !!r.restored }; } catch { return { cancelled: false, restored: false }; }
}
