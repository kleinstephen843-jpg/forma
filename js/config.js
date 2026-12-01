// Address of the FORMA Premium server (Cloudflare Worker), e.g. 'https://forma-premium.yourname.workers.dev'.
// Leave empty until the server is deployed; the app then shows Premium as "coming soon".
const LIVE_API = 'https://forma-premium.kleinstephen843.workers.dev';

// On localhost only, a test server address can be set for development.
const devApi = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? (() => { try { return localStorage.getItem('unfold:devApi'); } catch { return null; } })() : null;
export const PREMIUM_API = devApi || LIVE_API;

// month and year are the regular prices; yearIntro is what the first year costs (renews at `year`).
export const PRICES = { month: 19.99, year: 109.99, yearIntro: 64.99 };
// Flip to true once Stripe is in live mode (and set PURCHASES_ENABLED=true on the server).
export const PURCHASES_OPEN = false;
export const TRIAL_DAYS = 7;
