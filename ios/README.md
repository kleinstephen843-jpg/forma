# FORMA iPhone wrapper (prepared, not built)

Nothing here has been built, signed or submitted. Read `launch/IOS_PUBLISHING.md` first. This folder holds the config the owner (or a cloud Mac / build service) uses.

## What you need
A Mac with Xcode (see the plan for options), Node 20+, and an Apple Developer account for TestFlight. No secrets go in this folder.

## Commands (run on the Mac, inside `ios/`)
```
npm install
npm run prepare-www          # copies the app files into ios/www (no tests, guides or server code)
npx cap add ios              # first time only; creates ios/App
npm run sync                 # every time the web files change
npx cap open ios             # opens Xcode; pick a simulator, press Run
```
Then in Xcode: set your Team under Signing, change the bundle ID, add the Info.plist keys from `Info.plist.additions.txt`, and run on your own phone before TestFlight.

## Placeholders to change
- `appId` in `capacitor.config.json` is `com.example.forma`. Pick the real bundle ID once (it is permanent) and use the same one in App Store Connect.
- Plugin versions in `package.json` are the Capacitor 7 line; check the current major at https://capacitorjs.com/docs/ios and update. Plugin names were not confirmed against the registry.

## Icons and launch screen
- App icon: Xcode needs one square PNG with no transparency. Start from `icons/icon-512.png` (the master art is `icons/icon.svg`); export the size Apple's current icon page asks for (not confirmed in the plan; read it at that step).
- Launch screen: use the `#FAF6F0` cream background with the FORMA mark. The web splash images in `icons/splash/` are for the home-screen web app only.

## Code changes still needed (each is its own later task)
1. **Worker origin.** `server/worker.js` allows only the website's origin. The app's page origin (Capacitor 7 uses `capacitor://localhost`, not confirmed) must be added, with a test, then the worker redeployed by hand. Until then sign-in, sync and the AI scan will fail inside the app.
2. **Native reminders** through the Local Notifications plugin, wired to `js/reminders.js`.
3. **Haptics** on set complete, timer end, streak milestones.
4. **Share sheet** for backup export (test the web share path first).
5. **Copy of her data** into native storage or her account, because web-view storage can be cleared (see plan 1.3). Do not change the shape of `unfold:v1` or `unfold-photos`.
6. **In-App Purchase** for Premium (plan 2.1, Option A).
7. **Links** to privacy, terms and help open in the system browser.

Already done in the web app: the service worker is not registered when `window.Capacitor` exists (the files are inside the app); `tests/ioswrap.mjs` proves the app boots from a bundle that has no sw.js and from another origin.
