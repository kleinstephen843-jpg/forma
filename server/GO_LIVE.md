# Kindstart go-live checklist (Premium)

Do this **only** when you have a bank account, Stripe is fully set up, and you've decided to launch.
Until then the app says "Coming soon" and nobody can be charged. Tick each box in order.

## A. Before you touch anything
- [ ] Stripe account verified, bank account linked, business details filled in (Stripe dashboard → Settings → Business).
- [ ] Prices confirmed: **$8.28/month, $65.98/year, 8 days free only with a trial code, no free trial without one** (set in `server/worker.js` `PLANS`; the app shows them from `js/config.js` `PRICES`). They must match.
- [ ] Anthropic monthly spend limit set (suggested $50) at console.anthropic.com → Limits.
- [ ] `privacy.html` and `terms.html` reviewed by you. Refund and cancellation wording matches what you'll really do.
- [ ] The test-mode run in `server/SETUP.md` step 5 passed end to end (trial, scan, cancel, Mom's code).

## B. Stripe (live mode)
- [ ] Switch the dashboard toggle from Test to **Live**.
- [ ] Developers → API keys → copy the **live secret key** (`sk_live_…`).
- [ ] Settings → Billing → **Customer portal**: click Save again **in live mode** (test and live are separate).
- [ ] Settings → Billing → Subscriptions and emails: turn on **"Send emails about upcoming trial endings"** (and renewal reminders, which many places require). Stripe sends these for you.
- [ ] Consider turning on **Stripe Tax** if you must collect sales tax.

## C. Cloudflare Worker (forma-premium) → Settings → Variables and Secrets
- [ ] `STRIPE_SECRET_KEY` = the `sk_live_…` key (replace the `sk_test_…` one).
- [ ] `PURCHASES_ENABLED` (Text) = `true`.
- [ ] Paste the latest `server/worker.js` into the editor and **Deploy**.
- [ ] `APP_URL` is the address people actually use (with trailing slash). If you've moved to a new domain, update it here.
- [ ] Check `DAILY_SCANS_TOTAL` is a number you can afford (about 1-3 cents per scan).

## D. The app (one code change, then push)
- [ ] In `js/config.js` set `PURCHASES_OPEN = true`. This replaces "Coming soon" with the real Start free trial buttons.
- [ ] Bump `VERSION` in `sw.js` so phones pick the update up.
- [ ] Run `node tests/smoke.mjs` and look at the paywall on a phone-size screen.
- [ ] Commit and push to `main`.

## E. Prove it with a real card (do this yourself, before anyone else)
- [ ] On your own iPhone, start a trial with your own trial code (for example `LAUNCH`) on the **yearly** plan with a real card. Check it shows $65.98/year and 8 days free. Then try once with no code: it must charge $65.98 at checkout with no trial. **Redeploy the worker before turning `PURCHASES_OPEN` on**: an old worker would still give the old, longer trial to everyone.
- [ ] Come back to the app: Premium should unlock by itself (or tap "I've finished checkout").
- [ ] Scan one meal. It works.
- [ ] Profile → Premium → **Manage subscription**: it opens the portal.
- [ ] **Cancel and refund**: cancel the subscription in the portal, then in Stripe dashboard → Payments → open the payment → **Refund**. Confirm the app goes back to free when the period ends.
- [ ] Check the Stripe dashboard shows the test purchase and the refund.

## F. Rolling back in a hurry
If anything looks wrong, set `PURCHASES_ENABLED` to `false` in Cloudflare (instant, no deploy needed). No new checkouts can start. Existing members keep Premium. You can also set `PURCHASES_OPEN = false` in `js/config.js` to hide the buttons again.

## G. Launch-day wiring (the growth pages; do after section E passes)
Order matters. Do these in this order and test between steps.
1. **Worker first.** Redeploy the Cloudflare Worker with any pending [REDEPLOY] items (free-scan allowance, `/event`, `/remind`), then check `/status` answers. The app tolerates an older worker, so the worker always goes before the app.
2. **Nothing to do for offline.** (Changed 2026-12-10.) Do NOT add `welcome.html` or `guides/` to `SHELL`: the service worker already saves any page of this site a person visits, ten more files would break the 110-file limit, and everyone would download about 70 KB of pages most never open.
3. **Link them.** Link `welcome.html` from the place you send new visitors (your ads, bio links, creator kit). Inside the app, add at most one quiet "Learn more" link in Profile pointing to `guides/index.html`. No sales prompts inside the app.
4. **Open purchases** (section D), then run `tests/run-all.sh`. Everything must say ALL PASS.
5. **Look on a phone.** Open the live site on your iPhone: welcome page, one guide, install to home screen, offline once.
6. **Tell people.** Only now post links or start the creator test (`marketing/CREATOR_KIT.md`).
Rolling back: section F. To unlink, remove step 3's links and bump `VERSION`.

## Never
- Never put keys, codes or tokens in GitHub. They live only in Cloudflare and `forma-private\premium-secrets.txt`.
- Never change prices after launch without telling members first.
