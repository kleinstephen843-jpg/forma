// Address of the FORMA Premium server (Cloudflare Worker), e.g. 'https://forma-premium.yourname.workers.dev'.
// Leave empty until the server is deployed; the app then shows Premium as "coming soon".
const LIVE_API = 'https://forma-premium.kleinstephen843.workers.dev';

// On localhost only, a test server address can be set for development.
const devApi = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? (() => { try { return localStorage.getItem('unfold:devApi'); } catch { return null; } })() : null;
export const PREMIUM_API = devApi || LIVE_API;
/** True when testing on localhost with no test server set: the app must not call the live server then. */
export const NO_LIVE_CALLS = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !devApi;

// month and year are the prices. Yearly is the same every year (no first-year discount any more).
export const PRICES = { month: 8.28, year: 65.98 };
// Flip to true once Stripe is in live mode (and set PURCHASES_ENABLED=true on the server).
export const PURCHASES_OPEN = false;
// In-app purchase (iPhone app only, Y5). Stays false until the owner has made the subscriptions in App Store Connect.
// Product ids below are PLACEHOLDERS: replace them with the real ones (launch/APP_STORE.md); until then nothing shows.
export const IAP_OPEN = false;
export const IAP_PRODUCTS = { month: 'REPLACE.forma.premium.month', year: 'REPLACE.forma.premium.year' };
// Apple Health (iPhone app only, H1). Read-only steps, calories burned and workouts. Off until the real check on the Mac in January.
export const HEALTH_OPEN = false;
// A free trial exists only with a trial code (for example LAUNCH): 8 days free, then the plan price. Without a code she is charged at checkout.
export const TRIAL_DAYS = 8;

// Paywall copy and layout live here so a future A/B test only swaps the variant name.
// Each feature uses an icon name from ui.js. Prices always come from PRICES (never typed twice).
export const PAYWALL_VARIANT = 'a';
export const PAYWALL_VARIANTS = {
  a: {
    title: 'Scan meals with AI',
    defaultPlan: 'year',
    features: [
      { icon: 'camera', text: 'Snap a photo and get an estimate in seconds' },
      { icon: 'check', text: 'Edit portions before anything is saved' },
      { icon: 'chart', text: 'Up to 20 scans a day' },
      { icon: 'lock', text: 'Cancel anytime in two taps' },
    ],
  },
};
