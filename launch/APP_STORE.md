# FORMA on the iPhone App Store: a plain-English plan

*Written 2026-12-02. Research only: nothing here has been submitted, signed up for or paid for. Apple's rules and the US court situation change often, so re-check the linked pages before you act. Anything I could not confirm is marked **(check)**.*

## The short version
1. FORMA can be wrapped as a real iPhone app with very little code change, using a free tool called Capacitor. It needs a Mac with Xcode.
2. The biggest trap is **Mom's data**. An app wrapper stores data in a different "home" than the web app, so her workouts and photos do not carry over by themselves. We move them with the backup file or an account (section 7).
3. Apple wants **its own In-App Purchase** for Premium inside the app. In the US you may also link to your web checkout (section 3).
4. Because the AI food scanner sends her photo to an AI company, Apple's rules need a clear "this goes to an AI service" notice and her OK first (section 4).
5. Cost: **$99 per year** Apple Developer account **(check current price)**, plus a Mac. Nothing else is required.

## 1. Wrapping the web app as an iOS app (Capacitor)
**What it is.** Capacitor puts the web app inside a native iPhone shell (it uses the system web view, WKWebView). Same HTML, CSS and JS; Apple sees a normal app. FORMA has no build step, so the "web folder" is simply this repo's files. [Capacitor iOS docs](https://capacitorjs.com/docs/ios)

**Steps (for whoever builds it, on a Mac):**
1. `npm install @capacitor/core @capacitor/cli @capacitor/ios`
2. `npx cap init` (app name FORMA, a bundle id such as `com.yourdomain.forma`), set the web folder to a copy of the repo files (index.html, css, js, icons, manifest).
3. `npx cap add ios`, then `npx cap open ios` and run it in the Xcode simulator.
4. Requirements today: iOS 16+ and a recent Xcode (the docs list Xcode 27 or later; **check** the version when you start).

**What changes in the code (small):**
- **Safe areas and status bar:** already handled for the home-screen app; re-test in the shell.
- **Service worker:** the shell loads files from inside the app, so the offline cache is not needed there. Keep sw.js for the web version.
- **Backup "Save to Files":** the Web Share API works in the shell; test it.
- **Camera / photo scan and barcode:** the app needs a camera permission text (`NSCameraUsageDescription`, e.g. "FORMA uses the camera to scan food and barcodes"). Test the file-input photo picker too.
- **Premium:** see section 3. The Stripe checkout page cannot be the only way to buy.
- **The AI scanner:** goes through the worker, not a key typed on the phone (section 4).
- **App icon and launch screen:** needs a 1024×1024 icon without transparency, made in the house style.

**Apple may reject a plain website in a box.** Rule 4.2 says an app must be more than a repackaged website, "useful, unique or app-like". FORMA's strengths (offline workouts, camera, share sheet, backup, notifications later) help, so add at least one real native feature before submitting, such as local reminders. [App Review Guidelines 4.2](https://developer.apple.com/app-store/review/guidelines/#minimum-functionality)

## 2. Apple Developer account
- Enroll as an individual (an organization needs a D-U-N-S business number). Apple's list price has been **$99/year** **(check)**. Required for TestFlight and the store. [Apple memberships](https://developer.apple.com/support/compare-memberships/)
- **TestFlight** lets Mom install the real app on her own phone for testing before anything is public.
- An individual account shows your legal name as the seller. An organization shows a company name.

## 3. Subscriptions: In-App Purchase vs web checkout
- **Rule 3.1.1:** to unlock features or subscriptions inside an iOS app you must use Apple's In-App Purchase (IAP). Apple takes a commission (15% for small businesses under their program **(check)**, 30% otherwise). Restoring purchases must work. [Guidelines 3.1.1](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase)
- **US storefront:** Apple's guideline 3.1.1(a) now says apps on the US storefront may include buttons or links to outside purchase methods without a special entitlement. This follows the April 2025 court order in Epic v. Apple. In December 2025 an appeals court allowed Apple to charge *some* commission on linked-out purchases, but only once a court approves a fee, and Apple may still stop links being more prominent than IAP. **The fee situation was still open in the sources I found, so check the latest news before launch.** [MacRumors, Dec 2025](https://www.macrumors.com/2025/12/11/APPLE-APP-STORE-FEES-EXTERNAL-PAYMENT-LINKS/) · [9to5Mac](https://9to5mac.com/2025/12/11/apple-defeats-ban-on-charging-commission-on-linked-out-purchases-from-ios-apps/)
- **Other countries:** no outside links without Apple's per-region entitlement.
- **Recommendation:** offer IAP for Premium in the iOS app (simplest and safest to get approved), keep Stripe on the web version, and make Premium follow her account so someone who buys on either side is unlocked everywhere. The price lines in the app must match what the App Store shows. Don't mention cheaper web prices inside the app until the US link rules are settled.
- Product setup (later): one auto-renewing subscription group, a monthly and a yearly plan, and the 7-day free trial set as an introductory offer. Apple requires the price, renewal terms and a "cancel anytime in Settings" note on the paywall.

## 4. Review guidelines that matter for a health/fitness app with AI
| Topic | What Apple says (paraphrased) | What it means for FORMA |
|---|---|---|
| Medical accuracy (1.4.1) | Health apps get extra scrutiny; don't present diagnosis or treatment; tell users to consult a doctor. | FORMA already uses wellness wording and a "talk to your doctor" note. Keep it that way; no calorie or health claims as medical fact. |
| Privacy policy (5.1.1) | A privacy policy link in App Store Connect **and** inside the app, covering what is collected, retention, and how to ask for deletion. | `privacy.html` exists; update it for the iOS app and link it in Profile → About. |
| Account deletion (5.1.1(v)) | If people can create an account in the app, they must be able to delete it in the app. | Accounts are hidden today. Before launch, add "Delete my account and data". |
| AI and third parties (5.1.2(i)) | You must clearly say when personal data goes to a third-party AI and get explicit permission first. | The food photo scan sends her photo to an AI service. Add a one-time "Your photo is sent to an AI service to read the food, and isn't kept" screen with an OK button before the first scan. |
| Health data (5.1.3) | Health and fitness data can't be used for ads or marketing or data mining. | FORMA does none of that. Say so in the privacy policy. |
| Completeness (2.1) | No placeholder content or dead links; reviewers need a working way to use paid features. | Remove "TODO-OWNER" placeholders (e.g. the contact line in About) and give the reviewer a way to try Premium (sandbox purchase). |
| Sign-in (5.1.1(v)) | Don't force an account if the app doesn't need one. | FORMA works with no account. Keep it that way. |
[All from Apple's App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)

## 5. Privacy "nutrition label" (App Privacy answers)
Apple counts data as "collected" only if it leaves the phone and is kept longer than needed to answer the request. Data that stays on the phone is not declared. [Apple: App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/)

Based on how FORMA works **today**, with accounts off:
- **Workouts, food, weight, goals, photos:** stored only on the phone, so **not collected**.
- **AI food scan:** the photo goes through our worker to the AI service and is not stored. If that holds true, nothing to declare, but be careful: Apple says data sent to a server and immediately discarded generally does not count. **Confirm the worker keeps no copy or log of the photo (check server/worker.js).** Also disclose the AI service as a third party in the policy and consent screen.
- **Purchases:** Apple handles IAP payment data. Declare "Purchases" only if we store purchase history ourselves.

When **accounts and sync** are switched on, also declare:
- Contact Info → Email Address (linked to the user, used for app functionality).
- User Content → the backed-up data (workouts, food, weight) and Photos or Videos only if photo backup is on.
- Health & Fitness → Fitness (workouts, body measurements) linked to the user, **not** used for tracking.
- Identifiers → User ID.
- "Used for tracking": **No**. FORMA has no ads and no data brokers. Keep it that way, and avoid analytics tools that would change this. The funnel stats in Phase 7 must stay anonymous counts.

## 6. Screenshots and store listing
Apple's current requirement (verify at upload time): [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
- **iPhone:** at least 1, up to 10. Use the 6.9-inch size (the page lists **1206×2622** and **1179×2556** portrait; 1320×2868 is also commonly used, **check**). Apple scales down for smaller phones if the design is the same. `.png` or `.jpg`, no transparency.
- **iPad:** only needed if the app supports iPad. Turn iPad support off in Xcode to skip this (FORMA is phone-first), or supply 2064×2752 shots.
- **Plan:** capture from the Xcode simulator at the iPhone 6.9" size: Home, Workouts (body map), a workout in progress, Nutrition with the scan, Progress with photos and badges, the Plan reveal. Dark and light versions are both good.
- **Copy needed:** name, subtitle (30 characters), description, keywords (100 characters), support URL, privacy URL, age rating questionnaire, category (Health & Fitness), and "What's new". Write in the `COPY.md` voice. No fake ratings or "as seen on".
- **Age rating:** answer honestly; there is no user content and no medical feature.

## 7. Moving to a custom domain and the app *without losing Mom's data*
**Why it needs care.** Browsers and app shells store data per "origin" (the address). Today Mom's data is stored under `kleinstephen843-jpg.github.io`. A new domain, or the app shell (which uses `capacitor://localhost` by default **(check)**), is a **different origin**, so it starts empty. Her `unfold:v1` data and `unfold-photos` do not move on their own. Also, iOS can clear a website's storage if the web app goes unused for a long time **(check Apple's current rule)**. So a real backup before any move is a must, not a nice-to-have.

**The plan, in order (nothing is deleted at any step):**
1. **Before launch, on the current web app:** she taps **Save my backup** (Profile → Backup, includes photos) and sends the file to her Files or Notes. This is the safety copy. (`js/backup.js` already does this.)
2. **Keep the old web address working** (don't turn GitHub Pages off). Add a banner there later: "FORMA has a new home" with the steps below. The old copy keeps all her data as a second safety net.
3. **Install the new app** (TestFlight first, then the App Store).
4. **Bring her data across**, either way:
   - **Backup file:** in the new app, Profile → Restore, pick the file. She sees the 3-step restore walkthrough. Her workouts, food, photos and settings return.
   - **Account (best once accounts are live):** *in the old app* sign in with email and tap **Back up now**; *in the new app* sign in with the same email and her data downloads. This keeps working for future phones too.
5. **Check before telling her to delete anything:** open the new app and confirm her recent workout, weight and a photo are there.
6. **Do the handover together, in person if possible.** Do not remove the old home-screen icon until step 5 is checked.

**Rules for the build:** never rename `unfold:v1` or `unfold-photos` in the new app (restore expects them); restore must only add data, never wipe; test the whole move end-to-end with a copy of a real backup before she tries it.

## 8. Launch checklist for the owner (when ready)
- [ ] Mac with Xcode, and an Apple Developer account ($99/yr, check)
- [ ] Custom domain bought; privacy page and a real support email on it
- [ ] Contact line in About changed from the placeholder to the real email
- [ ] AI-photo consent screen and account-deletion button added (code prep, can be done earlier)
- [ ] IAP products created in App Store Connect; Stripe kept for web
- [ ] Capacitor wrapper built; one real native feature (camera, local reminders) tested
- [ ] TestFlight round with Mom, using the move plan in section 7
- [ ] Screenshots, description, keywords and privacy answers filled in
- [ ] Re-read the current guidelines and the US external-link ruling the week you submit

## Sources
- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/)
- [Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
- [Apple Developer Program memberships](https://developer.apple.com/support/compare-memberships/)
- [Capacitor: iOS](https://capacitorjs.com/docs/ios)
- [MacRumors: appeals court and external payment links (Dec 2025)](https://www.macrumors.com/2025/12/11/APPLE-APP-STORE-FEES-EXTERNAL-PAYMENT-LINKS/)
- [9to5Mac: same ruling](https://9to5mac.com/2025/12/11/apple-defeats-ban-on-charging-commission-on-linked-out-purchases-from-ios-apps/)
