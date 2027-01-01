# App Store purchases: the owner's setup (server side built early, 2026-12-06)

The App Store plan and the listing live in [IOS_PUBLISHING.md](IOS_PUBLISHING.md); the day-by-day plan is [JANUARY.md](JANUARY.md). This page is only about **paying inside the iPhone app** and how the server (`server/worker.js`) handles it. The app side (the StoreKit code, `js/iap.js`) is built too (Y5; plugin and what is not confirmed: `ios/README.md`); nothing here changes the web app or its Stripe checkout.

## How it works (plain words)
1. In the iPhone app she taps Subscribe. Apple's own purchase sheet appears and charges her Apple account. Kindstart never sees a card.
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
The rule is the same as on the web: **no free trial for everyone; 8 days free, then the plan price, only with a code.** On the iPhone Apple, not Kindstart, owns the code, so use Apple's **offer codes**.
Source: Apple, "Set up offer codes", https://developer.apple.com/help/app-store-connect/manage-subscriptions/set-up-offer-codes (read 2026-12-06). What it says, in short:
1. In App Store Connect, open each subscription (month and year) and create an **offer code** offer of type **Free**, with a duration of **1 week** or the closest option. **Not confirmed:** whether Apple offers exactly 8 days. Apple's free offers come in set durations (3 days, 1 week, 2 weeks and so on, from memory, not confirmed), so pick the nearest one in the menu. If it cannot be 8, the web and iPhone trials will differ by a day or two and the paywall wording for iPhone must say the real number. Tell the owner to decide.
2. Choose **Custom codes**: you name them (for example `LAUNCH`, or a creator's name), up to 64 characters, no special characters, for mass use. An optional redemption cap goes up to 25,000 per batch; the expiry is at most six months, or "No End Date" for custom codes. One redemption per offer per customer. Up to 10 active offers per subscription; offers cannot be edited once made (make a new one). Codes can take up to an hour to work after they are made.
3. Eligibility: pick **New subscribers** (and maybe Expired) so existing members cannot reuse it.
4. How a person redeems: in the app, tap "Have an offer code? Redeem it" under the paywall (iPhone app only, `js/iap.js` `redeemOfferCode`), which opens Apple's own sheet (StoreKit `AppStore.presentOfferCodeRedeemSheet(in:)`, iOS 14 and later). Or in the App Store: Account, Redeem Gift Card or Code. Or a link: `https://apps.apple.com/redeem?ctx=offercodes&id=<APP ID>&code=<CODE>` (form from memory, **not confirmed**; the offer's page in App Store Connect shows the exact URL to copy).
5. **Plugin: not confirmed.** The app calls `NativePurchases.presentCodeRedemptionSheet()` only if the plugin has it. If the plugin does not, the button never shows and people use the App Store route or the link above. Check on the Mac in January, and if needed add a tiny native call.
6. After a code is used, the new subscription arrives like a restore. The worker already treats Apple's `OFFER_REDEEMED` notice as keeping Premium. Sandbox: Apple's sandbox codes are one-time-use, in batches of 10 to 10,000, and need iOS 16.3 or later.
7. The app shows "Subscribe" and states the Apple charge today unless a code is redeemed. Prices do not change.

---

# The store listing kit (P2, written 2026-12-06)
Everything below is a draft for the owner to paste into App Store Connect. **Purchases stay paused and no price is typed here**: if the listing mentions Premium, read the numbers from `js/config.js` (`PRICES`) on the day. No health claims, no "best" or "#1", no numbers we cannot prove.
Sources (read 2026-12-06): Apple, "Platform version information" https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information : promotional text 170 characters, description 4,000 characters, keywords 100 **bytes**, each keyword longer than two characters, do not repeat the app or company name or use other apps' names. **Not confirmed on a page I could read:** the 30-character limit for name and subtitle (from memory; the checks below use 30). Screenshot sizes are in `IOS_PUBLISHING.md` (read 2026-12-06).

## Screenshots (made by `node tools/store-shots.mjs`, 1179 x 2556, made-up demo data "Anna", light mode, no real person's data)
They are in `launch/screenshots/` (about 2 MB). The images are plain app screens with no status bar; Apple's guideline is that screenshots show the app in use, so these are fine, but re-take them from the iPhone simulator on the Mac in January if a real status bar is wanted (**not confirmed** whether Apple asks for one). Re-run the tool after any design change.
Screenshots made on 2026-12-07 (the Progress shot now says "Weeks in a row"; the diary shot starts at the top of the diary). A second set with each caption drawn above the screen is in `launch/screenshots-captioned/` (`node tools/store-captions.mjs`). Each set is about 2 MB.

| File | Caption (short, plain) |
|---|---|
| `1-home.png` | Your day at a glance, with a streak that is easy to keep |
| `2-build-workout.png` | Tap the body to build a workout |
| `3-workout.png` | Every move shown step by step, at your pace |
| `4-food-diary.png` | A food diary that adds up for you |
| `5-recipe.png` | Easy meal ideas with clear steps |
| `6-progress.png` | Badges and progress, just for you |
Note for the owner: the diary shot shows the "AI estimate" tag on a scanned meal, which is the honest wording. The Premium scan itself is not shown as a feature claim.

## App name, subtitle, keywords
- **Name (max 30, not confirmed):** `Kindstart: Fitness & Meals` (24 characters). Check it is free in App Store Connect first (names are first come, first served: **not confirmed**).
- **Subtitle (max 30, not confirmed):** `Gentle workouts and easy meals` (30 characters). Alternative: `Workouts, meals, a daily streak` (31, too long: do not use).
- **Keywords (max 100 bytes):** `workout,meal planner,food diary,calorie,protein,recipes,streak,home workout,walking,habit` (89 bytes; no app or company names; Apple adds the category and app name itself, so they are not repeated).
- **Category:** Health & Fitness (primary), Food & Drink (secondary) (**not confirmed**: pick in App Store Connect).

## Promotional text (max 170; can change without a new version)
`Build a workout by tapping the body. Log meals in seconds. Keep a gentle daily streak. Free to start, with nothing hidden.` (123 characters)

## Description (max 4,000)
```
Kindstart is a calm fitness and nutrition app for people who want to feel better one small step at a time. No shouting, no shame, no fine print.

BUILD A WORKOUT BY TAPPING THE BODY
Tap the part of the body you want to work and pick from clear, simple exercises. Every move has a small animated demo, plain steps, a gentler version, and a short reason why it helps. Save your own workouts, plan your week, and see what you did.

A FOOD DIARY THAT ADDS UP FOR YOU
Search over 1,000 foods, scan a barcode, or save the meals you eat often. Your calories, protein, carbs and fat are tallied for the day. Water too.

EASY MEAL IDEAS
Simple recipes with the amounts, the steps one at a time, and a timer when a step needs one. Plan your week and get one shopping list.

A STREAK THAT IS KIND
Open Kindstart each day to keep your streak. Miss a day and it simply starts again; your best is always kept.

PROGRESS YOU CAN SEE
Badges, weight and measurement history, and progress photos that stay on your phone.

YOUR DATA IS YOURS
Everything is saved on your phone. An account is optional and only used to back your data up and use Kindstart on more than one device. No ads, and we never sell your information.

Kindstart PREMIUM (optional)
Premium adds AI helpers: scan, describe or read a label for a meal to get an estimate, Ask Kindstart a question, a short written note about your week with a plan that adjusts (and Undo), and meal ideas from what you have, even a photo of your fridge. AI numbers are estimates, not exact. Everything else in Kindstart stays free.

Kindstart gives general fitness and nutrition information, not medical advice. Talk to your doctor before starting a new exercise or eating plan.
```
(About 1,700 characters. Premium price and renewal wording is added from `PRICES` and Apple's required subscription text on the day; **not confirmed** which exact subscription disclosure lines Apple requires in the description: check Guideline 3.1.2 on the day.)

## Privacy: the answers for Apple's "App Privacy" questions (must match `privacy.html`, dated December 6, 2026)
Apple's privacy page asks what data is collected, whether it is linked to the person, and whether it is used to track. Source: https://developer.apple.com/app-store/app-privacy-details/ (**not read this run: confirm the category names on the day**). Draft answers, from `privacy.html` only:
| Data | Collected? | Why | Linked to the person? | Tracking? |
|---|---|---|---|---|
| Email address | Only if she makes an account | Sign-in codes (no marketing email) | Yes | No |
| Other user content (her backup: profile, diary, workouts, measurements, settings) | Only if she makes an account | Back up and use on more than one device | Yes | No |
| Photos | The meal photo is sent for an AI estimate (Premium) and **not stored**; progress photos never leave the phone | Estimate a meal | Not stored | No |
| Purchases (subscription status) | Yes, if she subscribes | Unlock Premium | Yes | No |
| Device list name ("iPhone") and last-used date | Only with an account | Let her sign devices out | Yes | No |
| Diagnostics (basic server logs kept briefly by Cloudflare) | Yes | Keep the service running | Not used to identify her | No |
| Health and fitness: steps, calories burned, workouts (Apple Health, read-only, built in H1, off until the January test) | Read on the phone; only daily totals and the imported workouts are kept, and sync only with an account | Show steps and activity in the app | Yes if synced | No, never used for ads or shared |
Not collected: ads data, tracking identifiers, location, contacts, browsing history. **No tracking** and no third-party advertising. The AI provider (Anthropic) processes meal photos and typed questions under its own policy: say this in the review notes. Update this table whenever `privacy.html` changes.

## Age rating (the questionnaire answers to give; not confirmed against Apple's current form)
Source: https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings (**not read this run**). Likely answers: no violence, no sexual content, no profanity, no gambling, no horror, no contests, no unrestricted web access, no user-generated content shared with others, no medical or treatment information (Kindstart gives general information, not advice), health and wellness topics: yes, in a general way (check the exact wording of that new question). Expected rating: 4+ (**not confirmed**; Apple computes it).

**Minimum age in the app (E0.5).** Setup refuses an age under 13 ("Kindstart is for people 13 and older. Ask a parent about apps made for kids your age.") and saves nothing; ages 13 to 17 get the under-18 guardrails. If the rating questionnaire or Apple's kids rules ask, say the app is not made for children under 13. Choosing the age band in App Store Connect is the owner's step (**not confirmed**).

## Notes for the reviewer (paste into "App Review Information")
```
Kindstart works without an account. Open the app and tap through the short sign-up questions; nothing needs a password.
To see Premium: Profile > Premium. In review, a free demo code is provided below. [OWNER: add a code here on the day. Never commit it.]
Where things are:
- Delete account: Profile > Account > Delete account (an email code confirms it is the owner; it erases the backup and the Premium link).
- Restore purchases: Profile > Premium > Restore purchases.
- AI food estimates (Premium): the photo is sent to an AI provider and not stored; the app labels every AI number "AI estimate" and says these are estimates, not exact values.
- Kindstart gives general fitness and nutrition information, not medical advice (stated in Profile and in the terms).
- Apple Health (when released): read only; steps, active energy and workouts; the app explains this before asking permission.
Contact: [OWNER: add email].
```

## Do not say (checked list)
"Best", "#1", "lose X pounds", "cure", "treat", "doctor-approved", "clinically proven", any health or weight-loss result, any star rating or user count we cannot prove, any comparison with a named app, and any price typed by hand.


## Apple Health (HealthKit) notes for review (H1, written 2026-12-06)
- **What the app reads (read-only):** step count, active energy burned, workouts. Nothing else; nothing is written to Health. Matches `privacy.html` ("Apple Health (iPhone app only)").
- **Apple's rules, to check on the day:** App Review Guidelines section on health data (clear purpose in the app and in the usage text, no use for advertising or data mining, privacy policy says what is read). Source: https://developer.apple.com/app-store/review/guidelines/ (**not re-read this run: confirm the exact section number and wording on the day**).
- **Reviewer note to paste:** "Kindstart reads steps, active calories and workouts from Apple Health only if the user taps Connect on Home or in Profile. It never writes to Health, never uses the data for advertising and never shares it. Disconnect in Profile erases what Kindstart kept."
- **Xcode:** turn on the HealthKit capability for the app target (Signing & Capabilities). The plugin is `@capgo/capacitor-health` (docs read 2026-12-06); add it with the other plugins on the Mac, then set `HEALTH_OPEN = true` in `js/config.js` only after the iPhone test in `launch/JANUARY.md`.


## Apple Health and notifications, E8.2 (written 2026-12-30)
- **What changes:** Health read now also covers body weight, and Kindstart can write finished workouts. Both are off until the person taps "Also use my weight, and save my workouts" in Profile > Apple Health, and saving workouts has its own switch (off by default). Weight is only copied in when she taps "Use my latest weight". Disconnect erases what Kindstart kept.
- **Reviewer note to paste (replaces the read-only note above once E8.2 ships):** "Kindstart reads steps, active calories, workouts and body weight from Apple Health, and can save a finished workout to Health, only after the user taps Connect and then turns on the extra options in Profile. Nothing is used for advertising or shared. Disconnect in Profile erases what Kindstart kept."
- **Xcode:** HealthKit capability must allow write for workouts; add `NSHealthUpdateUsageDescription` (see `ios/Info.plist.additions.txt`). The plugin's workout-save method name (`saveWorkout`) is **not confirmed**: check it against the installed `@capgo/capacitor-health` on the Mac. Until then the write quietly does nothing.
- **Notifications:** the app schedules one local reminder at her chosen hour with `@capacitor/local-notifications` (no server). Permission is asked only on the "Turn on reminders" tap. Switched by `PUSH_OPEN` in `js/config.js`; both stay false until the January test.

## Go-live steps for the one subscription, E8.4 (written 2026-12-30)
One Premium subscription covers every track (Gentle, Lock In, Lift, Prep). It unlocks the AI helpers only (scan, describe, read a label, Ask Kindstart, your week in words with the adjusting plan, what can I make). Nothing free today becomes paid. Prices are read only from `js/config.js` (`PRICES`); the paywall title changes with the track, the list and prices do not.
**[OWNER] steps, in order. Lane A never does these:**
1. Stripe (web): in live mode make the monthly and yearly products at the prices in `PRICES`; put the live keys and price ids in the Worker's secrets (Cloudflare dashboard, never in the repo); set `PURCHASES_ENABLED=true` on the Worker and redeploy it by hand.
2. App Store Connect: make the two auto-renewing subscriptions in one group, then replace the placeholder ids in `IAP_PRODUCTS` (`js/config.js`) with the real ones.
3. Test in sandbox first: web checkout with a Stripe test card, the iPhone buy, cancel and Restore purchases (steps above in "Testing on the Mac").
4. Only then set `PURCHASES_OPEN = true` and `IAP_OPEN = true` in `js/config.js`, bump `sw.js` VERSION, push.
5. Check the Premium page and the paywall once on a phone for each track.

## Listing text v2: four tracks (written 2026-12-31 on the owner's side; **use this instead of the Dec 6 text above**)
The Dec 6 text above was written before the four tracks (Gentle, Lock In, Lift, Prep), barbell programs, progress photos, demo videos, monthly recaps and big moments. Same rules as before: no medical or weight-loss promises, no "AI" claims beyond Premium's estimates, nothing that is switched off at launch. Reminders and Apple Health are **left out** on purpose: add one line for each only if the owner has switched it on (PUSH_OPEN, HEALTH_OPEN) before submitting. Character counts were checked with a script.

- **Name (max 30):** `Kindstart: Fitness & Meals` (26). Still **not confirmed** free in App Store Connect.
- **Subtitle (max 30):** `Workouts and meals that fit you` (31, too long) → use `Your workouts, meals and plan` (29).
- **Keywords (max 100 bytes):** `workout,gym,strength,meal planner,food diary,calorie,protein,macros,home workout,habit,streak` (93 bytes).
- **Promotional text (max 170):** `Four ways to train: Gentle, Lock In, Lift or Prep. A plan that fits you, a food diary that adds up, and a streak that never shames you.` (135)

```
Kindstart is a fitness and food app that fits the person using it. Pick how you want to train, and the whole app changes with you: the plan, the words, even the look. No shouting, no shame, no fine print.

FOUR WAYS TO TRAIN
Gentle: calm, short workouts at home, with an easier version of every move. Made for starting again.
Lock In: for when you keep starting and stopping. Small daily wins, a streak, weekly challenges and levels.
Lift: real barbell programs (full body, upper/lower, push/pull/legs and more), sets, reps and weights logged fast, personal bests and strength charts.
Prep: for people cutting or getting ready for a show. Targets by training or rest day, a weekly weight average, and tighter numbers.
Switch tracks any time. Nothing you logged is lost.

A PLAN THAT IS READY ON DAY ONE
Answer a few questions and your 4-week plan is waiting. Every move has a short demo video, plain steps and a gentler option. Miss a day and the plan simply waits for you.

A FOOD DIARY THAT ADDS UP FOR YOU
Search over 1,000 foods, scan a barcode, or save the meals you eat often. Calories, protein, carbs and fat are tallied for the day. Water too.

EASY MEALS
About 200 simple recipes with the amounts, one step at a time, and a timer when a step needs one. Plan your week and get one shopping list.

PROGRESS YOU CAN SEE
Your results on one screen, a monthly recap, a look back at four weeks ago, and a celebration for real milestones (never a scolding comparison). Weight and measurement history, and progress photos that stay on your phone.

YOUR DATA IS YOURS
Everything is saved on your phone. An account is optional and only used to back up your data and use Kindstart on more than one device. No ads, and we never sell your information.

KINDSTART PREMIUM (optional)
Premium adds helpers that estimate a meal from a photo, a description or a label, answer your questions, write a short note about your week, and suggest meals from what you have. Estimates are not exact. Everything else in Kindstart stays free.

Kindstart gives general fitness and nutrition information, not medical advice. Talk to your doctor before starting a new exercise or eating plan.
```
- **Screenshots:** the Dec 6 set (`tools/store-shots.mjs`, "Anna", Gentle) still works for Gentle. For the four tracks, use the shots in `marketing/tracks/` (375x812, **too small for the store**: Apple wants 1179x2556 or similar; re-run them at the store size before submitting, **[Lane A]**). Suggested order: Gentle Home, Lift player, Lock In Home, Prep Progress, the food diary, a recipe.
- **Check on the day:** each claim above against the live app (barbell programs, demo videos, monthly recap, barcode scan), and the subscription wording Apple requires (Guideline 3.1.2).
