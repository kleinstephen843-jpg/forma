# Kindstart on Android (ready, not built)

*Nothing here has been built, signed, submitted or paid for. Written 2026-12-30 so an Android build is a known path when the owner wants it. Facts about Google's current rules were **not confirmed** here: re-read each linked page at that step.*

The Android app is the same wrapper as the iPhone one: Capacitor shows the files in `ios/www` (the folder is named `ios` for history; it is shared). The web code already works on both, because it asks `Capacitor.isNativePlatform()`, not "is this an iPhone".

## What is already prepared
- `ios/capacitor.config.json` has an `android` block (cream background, no mixed content).
- `ios/package.json` lists `@capacitor/android` and has `npm run sync:android`.
- Health: the same plugin (`@capgo/capacitor-health`) is used. On Android it reads **Health Connect**. It stays off behind `HEALTH_OPEN` in `js/config.js` (false today), exactly like Apple Health. No code change is needed to turn it on later.
- Reminders use the same Local Notifications plugin; purchases use the same plan as iPhone (see `launch/APP_STORE.md`); on Android, Google Play Billing replaces Apple's In-App Purchase (**not built; not confirmed which plugin**).

## Owner steps (**[OWNER]**, in order)
1. Make a Google Play Developer account (one-time fee; amount **not confirmed**, check https://play.google.com/console/signup).
2. Install Android Studio on any computer (Windows, Mac or Linux all work; no Mac needed).
3. In `ios/`: `npm install`, `npm run prepare-www`, `npx cap add android` (first time only), then `npm run sync:android`.
4. Pick the real application ID once (permanent). Use the same one as the iPhone bundle ID. Change `appId` in `capacitor.config.json` from `com.example.forma`.
5. Add the Health Connect permissions and the privacy-policy rationale activity to `android/app/src/main/AndroidManifest.xml` as the plugin's README says (**check its current README**: names not confirmed). Ask only for what Kindstart reads: steps, active calories, weight, exercise sessions; write: exercise sessions.
6. Camera and photos: declare the camera permission for meal and progress photos only.
7. Make an upload key and sign a release bundle (`.aab`) in Android Studio (Build, Generate Signed Bundle). Keep the key file and passwords **out of the repo**; back them up. Never paste them anywhere.
8. App icon and splash: start from `icons/icon-512.png`; Android also wants an adaptive icon (foreground on a cream `#FAF6F0` background).
9. Test on your own phone, then an Internal testing track in Play Console with Mom and the testers.
10. Fill in the Play listing: short and full description from `launch/APP_STORE.md`, the screenshots in `launch/screenshots/`, the privacy policy URL (`privacy.html`), the Data safety form (the app keeps data on the phone; accounts are optional), content rating, target audience (13 and older; Kindstart is not for kids, see E0.5), and the Health Connect declaration form if Google asks for it (**not confirmed**).
11. New personal Play accounts may have to run a closed test with a minimum number of testers for a minimum number of days before production (rule **not confirmed**, check Play Console help).
12. Submit to production when the above passes. Keep purchases paused (`PURCHASES_OPEN`) until the owner decides.

## Worker origin
The Cloudflare worker allows only the website origin. Capacitor on Android serves the app from `https://localhost` by default (**not confirmed**), so the worker's allowed origins need the app's origin added, with a test, and a manual worker redeploy, before sign-in and sync work inside the Android app. Same job as the iPhone one in `ios/README.md`.

## Not done on purpose
No Android build, no signing keys, no Play account, no billing plugin, no Health Connect permission wiring, no flag flipped.
