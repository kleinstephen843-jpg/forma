# App Store purchases: the owner's setup (server side built early, 2026-12-06)

The App Store plan and the listing live in [IOS_PUBLISHING.md](IOS_PUBLISHING.md); the day-by-day plan is [JANUARY.md](JANUARY.md). This page is only about **paying inside the iPhone app** and how the server (`server/worker.js`) handles it. The app side (the StoreKit code, `js/iap.js`) is built too (Y5; plugin and what is not confirmed: `ios/README.md`); nothing here changes the web app or its Stripe checkout.

## How it works (plain words)
1. In the iPhone app she taps Subscribe. Apple's own purchase sheet appears and charges her Apple account. FORMA never sees a card.
2. Apple gives the app a **signed transaction** (a short text signed by Apple). The app sends it to our worker at `/appstore/verify`.
3. The worker checks Apple's signature (no secret key needed: Apple's signatures are public), checks it is for **our app** and **our subscription products**, and keeps "this subscription ends on this date" in the same KV store as everything else. It hands back the same kind of Premium key Stripe members get, so **Premium follows the account**: sign in on any device and it works.
4. Later, Apple tells the worker about renewals, expiry and refunds by calling `/appstore/notify` itself. Premium turns off the day Apple says it ended, or the day the paid-through date passes, whichever comes first.
5. The worker never calls Apple. So there is **no App Store key to add** for this, nothing to leak, nothing to rotate. (Apple's separate "App Store Server API", which looks up a customer's history, is not needed and is not used.)

If she already has working Premium (for example from Stripe) the worker does **not** replace it, so nobody pays twice by accident. Cancelling an App Store subscription happens in her iPhone Settings (the app says so); the worker's "Manage subscription" answer for these members points there.

## The switch (off by default)
In Cloudflare, Worker, Settings, Variables:
| Name | Type | Value |
|---|---|---|
| `APPSTORE_ENABLED` | text | `true` (remove it to turn everything off again) |
| `APPSTORE_BUNDLE_ID` | text | your bundle id, e.g. `com.yourname.forma` (must match Xcode exactly) |
| `APPSTORE_PRODUCT_IDS` | text, optional | comma list, e.g. `forma.premium.month,forma.premium.year` (only these count; recommended) |
| `APPLE_ROOT_SHA256` | text, optional | only if you want to override the pinned Apple root; leave empty normally |

Until both `APPSTORE_ENABLED` is `true` **and** a bundle id is set, `/appstore/verify` and `/appstore/notify` answer "not found" and the app behaves exactly as today. After pasting `server/worker.js`, run `node server/smoke.mjs <worker URL>` as usual. (NEEDS MANUAL WORKER REDEPLOY.)

## Tell Apple where to send notices (App Store Connect)
1. App Store Connect, your app, App Information, **App Store Server Notifications**.
2. Production Server URL and Sandbox Server URL: both `https://<your worker>.workers.dev/appstore/notify`.
3. Choose **Version 2**.
4. Send a test notice from the same page; the worker answers OK for the "TEST" type.
(Menu names are from memory of the page; **not confirmed**, Apple moves things. If the label differs, search that page for "Server Notifications".)

## Check the pinned Apple root once
The worker only trusts signatures that chain up to **Apple Root CA - G3**, identified by its SHA-256 fingerprint, pinned in `server/worker.js` as `APPLE_ROOT_G3_SHA256`. That value is from memory and is **not confirmed**. To confirm: download "Apple Root CA - G3" from Apple's Certificate Authority page (`https://www.apple.com/certificateauthority/`), look at its SHA-256 fingerprint (Keychain Access, double-click the certificate, Get Info; or `openssl x509 -inform der -in AppleRootCA-G3.cer -noout -fingerprint -sha256`), and compare with the 64 characters in the worker. If they differ, set `APPLE_ROOT_SHA256` to the real one, or tell Claude. A wrong value is safe: every purchase is simply refused, never accepted.
The worker also checks the two Apple marker extensions on the signing and intermediate certificates (taken from Apple's open-source server library as I recall them; **not confirmed**). A real Sandbox purchase on the Mac is the proof: if it is refused with "We could not confirm that purchase", tell Claude.

## What I could and could not confirm (2026-12-06)
- Apple's developer pages (`developer.apple.com/documentation/appstoreserverapi/jwstransaction` and `.../appstoreservernotifications/responsebodyv2decodedpayload`) load only a title for an automated reader, so **none of the field names below were read from them**. They are the names I know from Apple's server library and the pages' usual contents; the worker only reads: `bundleId`, `productId`, `originalTransactionId`, `type`, `environment` (`Sandbox` or `Production`), `expiresDate` (milliseconds), `revocationDate`, `signedDate`; and in notices `notificationType`, `subtype`, `notificationUUID`, `signedDate`, `data.bundleId`, `data.signedTransactionInfo`, `data.signedRenewalInfo` (`autoRenewStatus`). Everything is decoded defensively: a missing field means "refuse", never "accept".
- The signature format (ES256 JWS with the certificate chain in the `x5c` header, leaf then intermediate then root) is **not confirmed** on a page I could read; the Sandbox test on the Mac is the proof.
- Notice types handled: SUBSCRIBED, DID_RENEW, OFFER_REDEEMED, RENEWAL_EXTENDED, DID_CHANGE_RENEWAL_STATUS, DID_CHANGE_RENEWAL_PREF, PRICE_INCREASE (all keep Premium; renewal info sets "will not renew"), DID_FAIL_TO_RENEW (keeps Premium up to 16 days only when the subtype is GRACE_PERIOD), EXPIRED and GRACE_PERIOD_EXPIRED (ends it), REFUND and REVOKE (ends it), REFUND_REVERSED (brings it back), TEST. Everything else is acknowledged and ignored.
- Each notice is used once (its id is kept 30 days) and an older notice never overrides a newer one.
- Family Sharing, promotional/offer codes beyond OFFER_REDEEMED, and "price increase consent" are **not handled specially** yet.

## Testing on the Mac (January days 10-14)
1. Create the subscription in App Store Connect with the product ids you put in `APPSTORE_PRODUCT_IDS`. Price: $8.28/month and $65.98/year match the web prices (pick the nearest Apple price points); do not change prices without deciding it.
2. Create a Sandbox tester (App Store Connect, Users and Access, Sandbox).
3. Buy in the app with the tester; the app calls `/appstore/verify`; Profile shows Premium. Check `/appstore/notify` in the Worker's live logs.
4. Purchases in the app stay paused until you flip the switch (`js/config.js`; see `server/GO_LIVE.md`).

## The 8-day free trial on the iPhone: Apple offer codes (Y5b)
The rule is the same as on the web: **no free trial for everyone; 8 days free, then the plan price, only with a code.** On the iPhone Apple, not FORMA, owns the code, so use Apple's **offer codes**.
Source: Apple, "Set up offer codes", https://developer.apple.com/help/app-store-connect/manage-subscriptions/set-up-offer-codes (read 2026-12-06). What it says, in short:
1. In App Store Connect, open each subscription (month and year) and create an **offer code** offer of type **Free**, with a duration of **1 week** or the closest option. **Not confirmed:** whether Apple offers exactly 8 days. Apple's free offers come in set durations (3 days, 1 week, 2 weeks and so on, from memory, not confirmed), so pick the nearest one in the menu. If it cannot be 8, the web and iPhone trials will differ by a day or two and the paywall wording for iPhone must say the real number. Tell the owner to decide.
2. Choose **Custom codes**: you name them (for example `LAUNCH`, or a creator's name), up to 64 characters, no special characters, for mass use. An optional redemption cap goes up to 25,000 per batch; the expiry is at most six months, or "No End Date" for custom codes. One redemption per offer per customer. Up to 10 active offers per subscription; offers cannot be edited once made (make a new one). Codes can take up to an hour to work after they are made.
3. Eligibility: pick **New subscribers** (and maybe Expired) so existing members cannot reuse it.
4. How a person redeems: in the app, tap "Have an offer code? Redeem it" under the paywall (iPhone app only, `js/iap.js` `redeemOfferCode`), which opens Apple's own sheet (StoreKit `AppStore.presentOfferCodeRedeemSheet(in:)`, iOS 14 and later). Or in the App Store: Account, Redeem Gift Card or Code. Or a link: `https://apps.apple.com/redeem?ctx=offercodes&id=<APP ID>&code=<CODE>` (form from memory, **not confirmed**; the offer's page in App Store Connect shows the exact URL to copy).
5. **Plugin: not confirmed.** The app calls `NativePurchases.presentCodeRedemptionSheet()` only if the plugin has it. If the plugin does not, the button never shows and people use the App Store route or the link above. Check on the Mac in January, and if needed add a tiny native call.
6. After a code is used, the new subscription arrives like a restore. The worker already treats Apple's `OFFER_REDEEMED` notice as keeping Premium. Sandbox: Apple's sandbox codes are one-time-use, in batches of 10 to 10,000, and need iOS 16.3 or later.
7. The app shows "Subscribe" and states the Apple charge today unless a code is redeemed. Prices do not change.
