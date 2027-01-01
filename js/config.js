// Address of the Kindstart Premium server (Cloudflare Worker), e.g. 'https://forma-premium.yourname.workers.dev'.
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
// E2.3: real push reminders. Switched on by the owner 2026-12-31 after making VAPID keys (Cloudflare secrets), redeploying the
// worker and adding the 15-minute cron trigger (server/PUSH_NOTES.md). Set back to false to hide the reminder switch again.
export const PUSH_OPEN = true;
// Apple Health (iPhone app only, H1). Read-only steps, calories burned and workouts. Off until the real check on the Mac in January.
export const HEALTH_OPEN = false;
// A free trial exists only with a trial code (for example LAUNCH): 8 days free, then the plan price. Without a code she is charged at checkout.
export const TRIAL_DAYS = 8;

// What Premium includes: ONE list, shown on the paywall, the offer after "your plan" and the member's "Your Premium" page,
// so they can never disagree. Every line must already work (tests/premiumsame.mjs and tests/premiumdoc.mjs).
export const PREMIUM_INCLUDED = [
  { icon: 'camera', title: 'Scan a meal, describe it, or read a label', text: 'Calories and protein without typing it all in. You can edit before anything is saved.' },
  { icon: 'sparkle', title: 'Ask Kindstart', text: 'Kind answers about workouts, food and starting again' },
  { icon: 'calendar', title: 'Your week, in words', text: 'A short note each Monday, and a plan that adjusts itself with Undo' },
  { icon: 'search', title: 'What can I make?', text: 'Tick what you have, or take a photo of your fridge, and get a meal' },
];
// The billing promises that sit under the list (also the same everywhere).
export const PREMIUM_BILLING = [
  { icon: 'lock', text: 'Cancel anytime in two taps' },
  { icon: 'check', text: 'A reminder before you are charged, if you start with a code' },
];

// Paywall copy and layout live here so a future A/B test only swaps the variant name.
// Each feature uses an icon name from ui.js. Prices always come from PRICES (never typed twice).
export const PAYWALL_VARIANT = 'a';
export const PAYWALL_VARIANTS = {
  a: {
    title: 'What Premium adds',
    defaultPlan: 'year',
    features: [...PREMIUM_INCLUDED.map((f) => ({ icon: f.icon, text: f.title })), ...PREMIUM_BILLING],
  },
};
