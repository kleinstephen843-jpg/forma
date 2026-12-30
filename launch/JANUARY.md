# January plan: from "Mac arrives" to "Kindstart on the App Store"

Written 2026-12-06 from `launch/IOS_PUBLISHING.md`, `ios/README.md` and `server/SETUP.md`. Apple's own pages change: re-read the linked ones in IOS_PUBLISHING.md at each step (sizes, fees and review rules marked "not confirmed" there are still not confirmed).
Times are estimates. "You" = the owner. "Claude" = a cloud session you start by saying what day you are on.

## The day the Mac arrives: the short checklist (written 2026-12-06)
Everything below is already built in the web app and tested with pretend plugins. On the Mac you only switch things on and test them on a real iPhone. In this order:
1. `launch/IOS_PUBLISHING.md` part 3 and `ios/README.md`: install the tools, `npx cap add ios`, add the plugins in `ios/package.json` (purchases, Apple Health), the Info.plist text in `ios/Info.plist.additions.txt`, and the HealthKit capability in Xcode.
2. **Three decisions for you:** (a) the bundle id (permanent), (b) when to set `IAP_OPEN = true` in `js/config.js` (after the real product ids replace the `REPLACE.` ones, and after a sandbox purchase works), (c) when to set `HEALTH_OPEN = true` (after the Apple Health step below passes on your own iPhone). Purchases on the website (`PURCHASES_OPEN`) stay paused until you decide.
3. Run the tests that use pretend plugins in Safari's engine too: `bash tests/run-webkit.sh tests/health.mjs tests/planoffer.mjs tests/statspage.mjs tests/iap.mjs` (WebKit was not installed in the cloud box, so none of these have run in WebKit yet).
4. Then follow days 3 to 26 below. Tell Claude which day you are on.

## Copy-paste checklist: "open the box" to "Kindstart on Mom's phone through TestFlight" (added 2026-12-30, E8.1)
Do these in order. Every command is run in a Terminal on the Mac. Nothing here turns on purchases, Health or reminders: those stay off until you decide (the flags in `js/config.js`).
1. Open the box, plug in the Mac, update macOS (System Settings, General, Software Update). Sign in with your Apple Account.
2. Install Xcode from the Mac App Store (large download). Open it once, accept the licence, let it install extra components.
3. In Terminal: `xcode-select --install` (skip if it says already installed).
4. Install Node 20 or newer from nodejs.org. Check: `node -v`.
5. Get the project: `git clone https://github.com/kleinstephen843-jpg/forma.git` then `cd forma/ios`.
6. `npm install`
7. `npm run prepare-www` (copies the app's own files into `ios/www`; it leaves out tests, server, guides and sw.js on purpose).
8. `npx cap add ios`
9. Bundle id: decide it once (permanent), for example `com.yourname.kindstart`. Put it in `ios/capacitor.config.json` as `appId` (replacing `com.example.forma`), then `npx cap sync ios`. Tell Claude the id so the listing matches.
10. `npx cap open ios` (opens Xcode).
11. Xcode, left list, App, tab Signing & Capabilities: tick Automatically manage signing, pick your Team (your Apple Developer account), and check the Bundle Identifier is the one from step 9.
12. Xcode, App target, Info tab: add the keys and words from `ios/Info.plist.additions.txt` (camera for meal and progress photos, photo library, Health read). Add nothing else: no location, contacts, microphone or tracking.
13. Icons: in Xcode open `App/App/Assets.xcassets/AppIcon` and drag in `icons/icon-512.png` (Xcode 15+ takes one 1024 image; make it from `icons/icon.svg` with any image editor if Xcode asks for 1024). Keep the gold K mark; do not redraw it.
14. Splash: in `App/App/Assets.xcassets/Splash` use the images in `icons/splash/` (background `#FAF6F0`, as in `capacitor.config.json`).
15. Choose a simulator at the top of Xcode (iPhone 15 or newer) and press Run. Check: Kindstart opens, setup works, tabs draw, no blank screen.
16. Plug in your own iPhone, turn on Developer Mode on it (Settings, Privacy & Security), pick it at the top of Xcode and press Run. Allow the trust prompt. Check the same things, then turn on airplane mode and reopen: no crash.
17. Tell Claude what broke. It fixes the web side; you run `npm run sync` in `ios/` and press Run again.
18. In App Store Connect (appstoreconnect.apple.com): My Apps, plus, New App. Name Kindstart, the bundle id from step 9, any SKU you like.
19. In Xcode choose Any iOS Device (arm64) at the top, then Product, Archive.
20. In the Organizer window that opens: Distribute App, App Store Connect, Upload. Wait for the email saying the build was processed.
21. App Store Connect, your app, TestFlight: answer the export-compliance question (the app only uses Apple's built-in encryption: HTTPS) and add the test notes from `launch/IOS_PUBLISHING.md`.
22. TestFlight, Internal Testing: add yourself and test the build from the TestFlight app on your phone.
23. TestFlight, External Testing: add Mom by email; the first external build goes through a short Beta review (1 to 3 days).
24. Tell Mom to make a backup or sign in on the web version first (Profile, Back up), then install from the TestFlight link.
25. A week later: read her feedback (Profile, Tell us what to improve), tell Claude, upload a new build (repeat steps 7, 19, 20 with a higher build number) if needed.

## Before the Mac arrives (do now, any evening)
1. **Redeploy the worker** (`server/SETUP.md`), then `node server/smoke.mjs <worker URL>` and `FORMA_FREE_CODE=... node server/check-ai.mjs <worker URL>`; read the answers. (You)
2. **Enroll in the Apple Developer Program** as an individual ($99/year; 1-2 days wait). Enroll early: the wait is Apple's. (You)
3. **Pick the bundle ID** once, for example `com.yourname.forma`. It is permanent. Tell Claude so the config and listing use it. (You)
4. **Give Mom the current web app for a full week** and write down what confuses her. (You, with the Profile "Tell us what to improve" box)

## Day 1: set up the Mac (1-2 hours)
- Install Xcode from the Mac App Store, open it once, accept the licence. Install Node 20+.
- Sign in to Xcode with your Apple Account (Settings, Accounts). (You)

## Day 2: build the wrapper (1-3 hours)
- In the repo, inside `ios/`: `npm install`, `npm run prepare-www`, `npx cap add ios`, `npm run sync`, `npx cap open ios`.
- In Xcode: set Team under Signing, set the bundle ID, add the keys from `ios/Info.plist.additions.txt`. Run in a simulator, then on your own iPhone. (You)
- Tell Claude what broke; it fixes the web side and you run `npm run sync` again.

## Days 3-9: the native touches and sign-in (about one week of runs)
Claude writes, you test on the phone, in this order:
1. Worker origin allow-list for the app's origin (needs a manual worker redeploy; then re-run `server/smoke.mjs`).
2. Reminders (Local Notifications), haptics, share sheet for backup, links open in the system browser.
3. Copy of her data into her account or the backup file (never change `unfold:v1` / `unfold-photos`).
4. Airplane-mode test on the real phone: no crash, no blank screen.
5. **Test Apple Health on your own iPhone** (H1): set `HEALTH_OPEN = true` for the test build only. Open Kindstart, tap Connect on Home, allow steps, active energy and workouts in Apple's sheet. Check: today's steps match the Health app; "Burned today" shows; walk or log a short workout on the Watch or iPhone and see it in Plan under the right day with the right miles; log the same walk by hand and see it appears once; Disconnect in Profile and see the numbers go; turn off a permission in Settings, Health and check nothing breaks. Then set it back to false until the owner decides to ship it.

## Days 10-14: In-App Purchase (Premium)
- You: create the subscription product in App Store Connect (name, price: $8.28/month and $65.98/year match the web prices; do not change prices without deciding it).
- Already built early (Y4, Y5, tests pass with fake Apple and a fake plugin): the worker's purchase check and notices (`launch/APP_STORE.md`), the app's buy and "Restore purchases" code (`js/iap.js`, `ios/README.md`). Premium stays paused until you flip it. Do these on the Mac:
  1. Set the worker switches (`APPSTORE_ENABLED`, `APPSTORE_BUNDLE_ID`, `APPSTORE_PRODUCT_IDS`) and paste the Apple notice URLs (APP_STORE.md).
  2. Check the pinned Apple root fingerprint once (APP_STORE.md).
  3. Put the real product ids in `js/config.js`, `npm run sync`, run on the phone.
  4. Make the free-trial offer code (8 days free, for example `LAUNCH`) in App Store Connect: steps in `launch/APP_STORE.md`, section "The 8-day free trial on the iPhone". Check whether Apple lets it be exactly 8 days.
  5. Test with a Sandbox tester account: buy, redeem the code, cancel, restore, airplane mode. Tell Claude what broke; the plugin name and the field names are the likeliest things to need a small fix.

## Days 15-17: store listing
- Claude makes 6-8 screenshots at 1179 x 2556 (and 1290 x 2796 if wanted), the icon export, listing text (draft in IOS_PUBLISHING.md), review notes with the no-account demo path, and the privacy answers. You paste them into App Store Connect.
- Check each Apple page linked in IOS_PUBLISHING.md for changes first.

## Days 18-25: TestFlight with Mom
- Upload the build from Xcode (Product, Archive, Distribute). Add Mom as an external tester by email; first external build goes through a short Beta review (1-3 days).
- She uses it a week. Collect feedback; fix; upload a new build if needed.

## Day 26+: submit
- Submit with manual release. Expect a few days of review and maybe one round of fixes (see "Common rejection reasons" in IOS_PUBLISHING.md).
- After approval, release by hand, then decide when to turn purchases on (`server/GO_LIVE.md`).

## What can go wrong
- Worker not redeployed: sign-in, sync and AI will fail inside the app. Always run the smoke script after any redeploy.
- Rejection for "just a website" (4.2): add one more native touch, point to offline use, reminders, haptics, camera.
- Her data lives in the web version: tell Mom to make a backup or sign in before moving to the app. The web app stays live as a safety net.
