# Kindstart on the iPhone App Store: research and plan

*Research only. Nothing here was submitted, signed up for or paid for. All pages were read on **2026-12-05**. Every claim has a link; anything I could not confirm from a primary source says **not confirmed**. Apple's rules and the US court case move often, so re-check before you act.*

## Summary and recommendation (read this first)

- **Yes, Kindstart can be approved**, if it is more than a website in a box (Guideline 4.2). Plan: wrap it with **Capacitor** and add native touches (real reminders, haptics, fully offline, camera, share sheet).
- **Biggest risks:** (1) Mom's data does not move into the wrapper by itself and iOS can clear web-view storage, so **accounts and sync (Phase 22 B) come first**; (2) the Cloudflare worker only accepts the website's origin, so it needs a redeploy before the app can sign in; (3) money: sell Premium with Apple's In-App Purchase inside the app (Option A in 2.1) and keep Stripe on the web.
- **Cost, year one:** $99 Apple Developer Program plus a Mac (own one, or about $25 to $150 a month to rent for the 1-2 months you need it). Roughly **$125 to $400**.
- **Order of work:** accounts on and trusted, then wrapper, then TestFlight with Mom, then submit. About 6 to 10 weeks of calendar time, most of it waiting on you and Apple.

---

---

## Part 1: Can this app be approved, and how is it built?

### 1.1 Ways to ship Kindstart to the App Store

| Route | What it is | Pros | Cons | Effort | Needs |
|---|---|---|---|---|---|
| **Capacitor** (recommended) | A native iPhone shell that shows Kindstart's files inside the system web view, with plugins for native features | Keeps the one codebase; no build step in Kindstart, so the repo's files are the web folder; real plugins for push, haptics, camera, local notifications; large community | Needs a Mac with Xcode; storage lives in a different place than the home-screen web app (see 1.4); must add native features to pass 4.2 | Small to medium: about 1 to 2 focused weeks of work spread over the loop runs, plus Apple review time | Mac or cloud Mac, Xcode, Apple Developer Program |
| **SwiftUI shell around WKWebView** | You write a tiny Swift app that loads the site | Fewest dependencies | You hand-write every bridge (camera, notifications, haptics); easiest to get a "repackaged website" rejection | Medium; more Swift than we want to maintain | Same as above |
| **PWABuilder** | Microsoft's tool that packages a PWA for stores | Quick start | **Not confirmed** for iOS: the official page I could read ([pwabuilder.com](https://www.pwabuilder.com/), read 2026-12-05) gave no usable text. Do not rely on it | Unknown | Unknown |
| **Full native rewrite (SwiftUI)** | Rebuild every screen natively | Best feel; passes 4.2 trivially | Months of work, a second codebase, Android would need a third | Very large | Same as above |

**Recommendation: Capacitor.** Kindstart has no build step, so wrapping is cheap, and Capacitor's plugins give us the native touches Apple wants. Capacitor's iOS docs say it needs **Xcode 27.0 or later and iOS 16 or later**, managed with Xcode and CocoaPods ([capacitorjs.com/docs/ios](https://capacitorjs.com/docs/ios), read 2026-12-05).

### 1.2 Guideline 4.2 "minimum functionality"

What Apple says: *"Your app should include features, content, and UI that elevate it beyond a repackaged website. If your app is not particularly useful, unique, or 'app-like,' it doesn't belong on the App Store."* ([App Review Guidelines 4.2](https://developer.apple.com/app-store/review/guidelines/), read 2026-12-05). Related: 4.2.2 rejects apps that are mainly "web clippings, content aggregators, or a collection of links", and 4.2.6 rejects apps made from a commercial template or app generator unless submitted by the content provider.

**What reviewers reject in web wrappers** (my reading of 4.2 plus the wording above; Apple publishes no further checklist that I could confirm): an app that is just a browser pointed at a site, needs the internet to show anything, has no features beyond the website, or is mostly links.

**Native touches Kindstart should add before submitting** (each is a Capacitor plugin or a plain iOS feature; plugin names are for the owner's developer to confirm at build time, **not confirmed** here):
1. **Local reminder notifications** for workouts and meals (Kindstart already has `js/reminders.js`; on the web these are weak, in the shell they can be real). Needs the notifications permission string.
2. **Haptics** on set complete, timer end and streak milestones.
3. **Works fully offline**: Kindstart's files are bundled inside the app, so the workout player and diary open with no signal. This is the strongest argument against "repackaged website".
4. **Camera** for barcode and food photo scan, with the correct permission text.
5. **Share sheet / Files** for backup export (works in the shell; test it).
6. **Apple Health (HealthKit)**, optional second wave: writing a finished workout and reading weight. HealthKit also adds Apple's rule 5.1.3(i): health data may not be used for advertising or data mining ([guidelines](https://developer.apple.com/app-store/review/guidelines/)). Kindstart does neither.
7. **Home-screen widget** (streak or today's plan), optional and later; it needs native Swift code.

Minimum to submit with: items 1 to 5. Items 6 and 7 are upgrades.

### 1.3 What must change in this codebase

- **Service worker.** The shell serves files from inside the app, so the offline cache is not needed there and `sw.js` should be skipped inside the wrapper. Keep it for the web version. Detect the shell (`window.Capacitor`) and do not register it there.
- **Allowed origin on the Cloudflare worker (this will break otherwise).** `server/worker.js` allows exactly one origin: it sets `Access-Control-Allow-Origin` to the origin of `APP_URL` and returns `403 forbidden` for any request whose `Origin` header differs (`server/worker.js` lines 53 to 67). A Capacitor iOS app's page origin is not the GitHub Pages address, so every sign-in, sync and AI scan call from the app would be refused. Fix later, with tests and a manual worker redeploy: allow a short list of origins (the web address plus the app's own origin). The exact origin string the iOS shell uses is **not confirmed** here; the developer must read it from the running app (task A4 adds a test for it).
- **Storage and updates.** Capacitor's own docs warn: *"the OS will reclaim local storage from Web Views if a device is running low on space"*, and IndexedDB is affected "at least on iOS", so treat both as transient. They recommend the native Preferences API for small data and SQLite for large data ([capacitorjs.com/docs/guides/storage](https://capacitorjs.com/docs/guides/storage), read 2026-12-05). Consequences for Kindstart: data in the wrapper is **not the same place** as the home-screen web app's data (Mom's current data does not move by itself); data can be lost if the phone is low on space and always when the app is deleted. **This is the strongest reason the account sync (Phase 22 B) must exist before the App Store**, and why the shell should copy the `unfold:v1` data and photos to native storage or the account. Do not change the shape of `unfold:v1` or `unfold-photos`; add a copy layer only.
- **Camera and barcode.** Add `NSCameraUsageDescription` (and photo-library text if the picker is used) to the app's Info.plist; the barcode scanner in `js/barcode.js` must be re-tested in the shell.
- **Safe areas.** Already handled for the home-screen app; re-test notch, Dynamic Island and home bar in the shell.
- **Links.** Links to other sites (privacy, terms, help) should open in the system browser, not replace the app. In-app navigation stays inside.
- **Deep links back from checkout.** Only needed if checkout stays on the web (see Part 2). A custom URL scheme or universal link would bring her back to the app after paying; **not confirmed** which Capacitor setting is current, so it is left to the build step.
- **Account deletion and demo account**: see Part 2.

### 1.4 What the owner needs

| Need | Facts | Source (read 2026-12-05) |
|---|---|---|
| Apple Developer Program | **$99 USD per membership year**, or local currency. Fee waivers exist only for nonprofits, schools and government entities. | [What's included](https://developer.apple.com/programs/whats-included/) |
| Individual vs company | You can enroll as an individual or an organization. Both pay the same fee. **Individual: D-U-N-S number not required**; the seller name shown on the App Store is your personal legal name. **Organization: D-U-N-S required** and the listing shows the legal entity name. Individuals can buy at enrollment; organizations wait for Apple to verify. Both need an Apple Account with two-factor authentication. | [Enrollment](https://developer.apple.com/support/enrollment/) |
| Age | The enrolling person must be "the legal age of majority in your region". The owner turned 18 in 2026; whether 18 counts as majority in his state is **not confirmed** (it is 18 in most US states, 19 in Alabama and Nebraska, 21 in Mississippi). Check at enrollment. | [Enrollment](https://developer.apple.com/support/enrollment/) |
| Do I need to pay just to test? | No. Xcode lets you install on your own phone without enrolling, with limits: 10 App IDs, 3 devices, installs expire after 7 days. Enrollment is needed to distribute (TestFlight, store). | [Memberships](https://developer.apple.com/support/compare-memberships/) |
| A Mac | Xcode runs only on a Mac. Options: (a) own a Mac; (b) rent a cloud Mac: a third-party comparison page (competitor of MacinCloud, so treat as indicative) lists MacinCloud dedicated Mac mini plans at about $99/month (M2) to $124.99/month (M4), shared managed plans about $25 to $29/month, pay-as-you-go about $1/hour (as of June 2026); other providers list M4 rentals about $99 to $149/month, **not confirmed against the providers' own pages**; (c) a build service such as Codemagic: a third-party calculator reports about $0.095 per minute on an M2 Mac mini and a free tier of 500 macOS minutes a month, **not confirmed on codemagic.io/pricing**; (d) Xcode Cloud, included with membership at 25 compute hours a month ([Apple](https://developer.apple.com/programs/whats-included/)); whether it can work without ever opening Xcode on a Mac is **not confirmed**, assume you still need a Mac for the first setup. | Links above; [rentamac.io comparison](https://rentamac.io/macincloud-alternatives/) |
| Xcode | Capacitor needs Xcode 27.0+ today. | [Capacitor](https://capacitorjs.com/docs/ios) |

---

## Part 2: Money and accounts on iOS

### 2.1 Subscriptions for digital features

**Rule 3.1.1:** to unlock features or subscriptions inside an app you must use In-App Purchase (IAP); apps "may not use their own mechanisms to unlock content or functionality, such as license keys". **3.1.2:** auto-renewing subscriptions are allowed in any category; the period must be at least seven days, and the subscription must be "available across all of the user's devices" ([guidelines](https://developer.apple.com/app-store/review/guidelines/), read 2026-12-05). That last point matches Phase 22 B7 (Premium follows the account).

**Commission.** The Small Business Program gives **15%** on paid apps and IAP for developers with up to **$1 million USD** in proceeds in the prior calendar year (or new to the App Store), and **10% on subscriptions after their first year**; above the threshold the standard rate applies. You must be the Account Holder, accept the Paid Apps agreement, and enroll in the program ([Small Business Program](https://developer.apple.com/app-store/small-business-program/)). The standard rate is **not stated on that page**, so I am not quoting one.

**Linking out to web checkout (US).** Guideline 3.1.1(a) says outside the US storefront apps may not include buttons, links or calls to action to other purchase methods, "except the United States storefront, where this prohibition does not apply" ([guidelines](https://developer.apple.com/app-store/review/guidelines/)). On the fee: in December 2025 an appeals court said Apple may charge *some* fee on linked-out purchases, but not a prohibitive one, and may require links to be no more prominent than IAP ([MacRumors, 2025-12-11](https://www.macrumors.com/2025/12/11/APPLE-APP-STORE-FEES-EXTERNAL-PAYMENT-LINKS/)). Rehearing was denied in March 2026, and in April 2026 the appeals court lifted a stay, sending the fee question to the district judge; Apple has asked the Supreme Court to intervene ([MacRumors, 2026-04-29](https://www.macrumors.com/2026/04/29/epic-games-wins-reversal-app-store-fee-battle/)). **Current status after May 2026: not confirmed.** The owner or I must re-check the court dockets right before launch.

**Options for Kindstart's Stripe subscription (prices stay as in `js/config.js`; they are not restated here):**

| Option | How it works | Trade-offs |
|---|---|---|
| **A. IAP in the iOS app, Stripe stays on the web** (recommended) | Premium is sold with Apple's IAP inside the app; the website keeps Stripe. Premium follows the account, so either purchase unlocks everywhere. | Simplest to get approved. Apple's cut (15% under the Small Business Program, 10% on year-two-plus subscriptions) applies to app sales. Needs StoreKit work, a server check of Apple receipts, and "restore purchases". The in-app price should match what Apple shows; don't advertise cheaper web prices inside the app until the US rules are settled. |
| **B. US-only link to web checkout** | In the US storefront only, a button opens the Stripe page. | Keeps Stripe's lower cost, but the fee Apple may charge is undecided (see above), other countries cannot have it, and the link may not be more prominent than IAP. Risky as the only route. |
| **C. Free app, Premium bought only on the web** | The app has no purchase button; a signed-in Premium account unlocks it. | Cleanest on money, but Apple's rules against steering and the 3.1.1 wording make this the likeliest to be rejected outside the US; **not confirmed** that a "reader-style" exception applies to fitness features. Don't rely on it. |

**One recommendation: Option A**, adding B only if the court case clearly settles.

### 2.2 Account rules

- **Account deletion in the app: required.** 5.1.1(v): *"If your app supports account creation, you must also offer account deletion within the app."* Kindstart already has "delete account" (`js/screens/accountui.js`, worker `/account/delete`). It must stay easy to find and delete the server copy, and any IAP subscription must be explained (deleting does not cancel an Apple subscription; **not confirmed** whether Apple requires more; tell her to cancel in Settings).
- **Sign in with Apple: not required for email-code sign-in.** 4.8 applies only to apps that use "a third-party or social login service (such as Facebook Login, Google Sign-In...)" for the primary account. Kindstart's own email-code sign-in is not a third-party login, so **4.8 does not apply as long as we never add Google or Facebook login**. If we add one later, we must also offer an equivalent privacy-friendly option such as Sign in with Apple ([guidelines 4.8](https://developer.apple.com/app-store/review/guidelines/)).
- **Demo account for the reviewer.** 2.1(a): include demo account info "(and turn on your back-end service!)" if the app has a login. Plan: a permanent test email that always accepts a fixed code (a reviewer-only path in the worker, protected by an allow-list, never a free Premium code in the public app), or rely on the fact that Kindstart works with no account at all and say so in the review notes. The owner decides; this needs a worker change and a redeploy.
- **Subscription terms and restore.** The paywall must state what she gets, the price and renewal terms, and how to cancel; "Restore purchases" must work (3.1.2(c) wording: describe "what the user will get for the price"). The exact required list of paywall text items is **not confirmed** beyond that wording; read 3.1.2 again at build time.

### 2.3 Health and privacy

- **Health claims.** 1.4.1: apps that could provide inaccurate health data may get "greater scrutiny" and "must clearly disclose data and methodology to support accuracy claims", otherwise "we will reject your app". Kindstart must keep calories and macro numbers described as estimates and use no diagnostic language (already the house rule).
- **AI-generated estimates.** 5.1.2(i): "You must clearly disclose where personal data will be shared with third parties, including with third-party AI, and obtain explicit permission before doing so." The photo food scan sends a photo to an AI service through the worker, so a one-time "your photo is sent to an AI service to read the food" screen with an OK button is required before the first scan (the earlier note in `APP_STORE.md` said the same).
- **Health data use.** 5.1.3(i): health and fitness data may not be used for advertising, marketing or data mining. Kindstart does none; say so in the privacy policy.
- **Privacy policy.** A link in App Store Connect and in the app; `privacy.html` exists and must be updated for accounts, sync and the app. The full list of required policy contents is **not confirmed** here; Apple's guideline 5.1.1(i) governs it.

**App Privacy "nutrition label" answers for Kindstart as it will work with accounts on.** Apple's definition: data is **collected** only if it leaves the device and stays accessible to you or partners longer than needed to serve the request; data processed only on the device is not collected. **Tracking** means linking data with third-party data for targeted advertising or sharing with a data broker. Data is **linked to the user** unless de-identified before collection ([App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/), read 2026-12-05). My proposed answers (the owner confirms; Kindstart's actual server storage must match them):

| Data | Collected? | Linked to identity? | Tracking? | Why |
|---|---|---|---|---|
| Email address (Contact Info) | Yes, only if she signs in | Yes | No | Account sign-in and recovery |
| User ID (Identifiers) | Yes, only if she signs in | Yes | No | The account's id |
| Health & Fitness: Health and Fitness (workouts, food, weight, goals) | Yes, only if she signs in (synced to the account); not collected if she never signs in | Yes | No | Backup and sync (App Functionality) |
| Photos (User Content) | Progress photos: yes only if photo sync (task B4) is built and she turns it on. Food-scan photos are sent to the AI service for the request; whether the worker keeps them is **not confirmed**, check `server/worker.js` and the AI provider's retention terms before answering | Yes if synced | No | App Functionality |
| Purchases | Yes via Apple/Stripe if she subscribes | Yes | No | Premium status |
| Diagnostics / crash data | Only if we add a crash reporter; today none | n/a | No | Declare if added |
| Advertising data, device ID, location | No | n/a | No | Kindstart has no ads or trackers |

Answer "No" to "Do you or your partners use data for tracking": Kindstart has no advertising or third-party analytics.

**Age rating.** The questionnaire answers must reflect the real content. Kindstart has no violence, gambling, user-generated public content or web browsing. It has health and fitness and nutrition content, and an AI-based feature. The exact current questionnaire wording and resulting rating are **not confirmed** (the page was not read); fill it in honestly in App Store Connect when you reach that step, and review the "medical or treatment information" question in particular, answering from Kindstart's wellness-only wording.

---

---

## Part 3: The step-by-step

Times are my estimates, not Apple's. "Wait" means waiting on a person or Apple, not work.

| # | Step | Who | Time |
|---|---|---|---|
| 1 | **Switch accounts on** (domain, email service, worker redeploy: `server/SETUP.md`, task B8). Do this first so Mom's data has a safe home. | You | 1-2 evenings |
| 2 | **Enroll in the Apple Developer Program** as an individual at developer.apple.com/programs (Apple Account with two-factor sign-in, legal name, card). $99 per year. | You | 30 min, then 1-2 days wait ([enrollment](https://developer.apple.com/support/enrollment/), read 2026-12-05) |
| 3 | **Get a Mac** (borrow, buy, or rent a cloud Mac by the month; prices in 1.4, not confirmed against providers). Install Xcode from the Mac App Store. | You | 1-3 hours |
| 4 | **Create the bundle ID** in the Developer portal (for example `com.yourname.forma`; the name is permanent, pick it once) and the app record in App Store Connect. | You (Claude writes the exact fields) | 30 min |
| 5 | **Build the wrapper project** (task A4 prepares `ios/` and the commands). Add the camera and notification permission texts. | Claude prepares, you run it on the Mac | 1-3 hours on the Mac |
| 6 | **Add the native touches** from 1.2 (reminders, haptics, offline bundle, camera, share) and the worker origin change; re-test every screen in the simulator and on your own phone. | Claude writes, you test | 1-2 weeks of runs |
| 7 | **In-App Purchase** for Premium (Option A in 2.1): create the subscription in App Store Connect, build the StoreKit purchase and the worker's receipt check, "Restore purchases". | Claude writes, you set up the product | 1-2 weeks |
| 8 | **Icon and launch screen.** Icon: Apple's rule is a square image with no transparency; the exact required size is **not confirmed** (the icon page was not read), so read [Add an app icon](https://developer.apple.com/help/app-store-connect/manage-app-information/add-an-app-icon) when you reach this step. The 512 and 180 pixel icons in `icons/` are the starting art. | Claude | 1-2 hours |
| 9 | **Screenshots.** Required: at least one set for the **Dynamic Island (medium)** class: **1179 × 2556 or 1206 × 2622** pixels (portrait); optional larger and smaller classes exist; up to 10 per size; JPEG or PNG; no transparency. Large-class sizes (1260 × 2736, 1290 × 2796, 1320 × 2868) are optional. An iPhone Duo set becomes required from April 2027 for apps built with iOS 27.1 SDK or later (not confirmed to apply to Kindstart). Source: [screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications), read 2026-12-05. Plan 6 to 8 screens: Home, today's workout, meal ideas, scan, progress, streak. | Claude makes them from the app | 2-3 hours |
| 10 | **Listing text** (draft below), privacy policy link, App Privacy answers (2.3), age rating questionnaire, support link, review notes, reviewer demo path (2.2). | You paste, Claude drafts | 1-2 hours |
| 11 | **TestFlight with Mom.** Upload the build from Xcode, add her as a tester. Up to 100 internal testers (people on your App Store Connect team) and up to 10,000 external; builds last 90 days; the first build for external testers goes to a short Beta App Review ([TestFlight](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview), read 2026-12-05). Mom can be invited as an external tester by email. | You | 1-3 days wait, 1-2 weeks of her using it |
| 12 | **Submit for review.** Apple publishes no fixed time; **not confirmed**, plan for a few days and for one round of fixes. | You | 1-7 days wait |
| 13 | **Release** (manual release is safest) and tell Mom's friends. | You | 10 min |

**Total calendar time: about 6 to 10 weeks** if you do one step a week; about 3 weeks if you push.

### Listing text draft (Kindstart's voice, wellness wording only)

- **Name:** Kindstart
- **Subtitle (30 characters):** Walk, lift and eat well
- **Description:** Kindstart is a gentle fitness and food companion made for women 45 and up. Pick a simple plan, follow short workouts with video help, log what you eat in a few taps, and see your progress at your own pace. No shame, no hype, no counting every crumb. Everything works without a signal. Make a free account if you want your information safe on any phone. Premium adds the meal photo scan. Kindstart gives general wellness guidance and is not medical advice; check with your doctor before starting an exercise or eating plan.
- **Keywords (100 characters):** walking,strength,workout,meal ideas,protein,over 50,menopause-friendly,habit,streak,gentle fitness
- **Privacy answers:** see the table in 2.3.

### Common rejection reasons and what to reply

| Reason | Reply or fix |
|---|---|
| 4.2 Minimum functionality ("just a website") | Point to the native features: offline use, reminders, haptics, camera and barcode scan, share sheet. Add one more native touch if still refused. |
| 3.1.1 Digital purchase outside IAP | Premium is sold with In-App Purchase in the app; no outside links. |
| 5.1.1(v) Account deletion | Show where it is (Profile, Account, Delete) in the review notes. |
| 2.1 Needs a working login | Say the app works with no account; give the demo path (2.2). |
| 5.1.2(i) AI data | The one-time notice before the first scan. |
| 1.4.1 Health accuracy | Estimates are labelled as estimates; no diagnosis. |
| Crash or blank screen | Test on a real phone with airplane mode on before submitting. |

### Year-one cost

| Item | Cost |
|---|---|
| Apple Developer Program | $99 |
| Mac | $0 if borrowed; a cloud Mac is about $25 to $150 a month for 1 to 3 months (third-party prices, **not confirmed**) |
| Domain and email for accounts | See `server/SETUP.md` (task B8 will price it) |
| Apple's commission | 15% of app sales (Small Business Program), 10% on subscriptions after their first year ([2.1](#21-subscriptions-for-digital-features)) |
| **Year one, excluding the domain** | **about $125 to $550** |

### What Claude can do for you, and what only you can do

| Claude can | Only you can |
|---|---|
| Write and test all the code, the `ios/` folder and its commands | Enroll, pay and accept Apple's agreements (your legal name, your card) |
| Draft listing text, screenshots, review notes, privacy and terms pages | Sign in to App Store Connect and Xcode on a Mac |
| Check the app at phone size in light, dark and large text | Install on a real phone and TestFlight it with Mom |
| Prepare the worker changes and tests | Deploy the worker and set its secrets; buy the domain |
| Re-read Apple's pages and flag changes | Answer Apple's questionnaires truthfully and press Submit |

