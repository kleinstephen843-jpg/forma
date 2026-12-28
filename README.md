# Kindstart: Fitness & Nutrition

Kindstart is a mobile-first fitness app (an installable PWA) with no build step: plain HTML/CSS/JS, using Preact and htm from a CDN.

## Run it on this PC
```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```
Then open http://localhost:5173. For a phone-sized view, use the browser dev tools' device mode.

## Put it on a phone
Phones need the app served over **HTTPS**. Any static host works, for example:
- **Netlify Drop**: drag the `forma` folder onto app.netlify.com/drop.
- **GitHub Pages**: push the folder to a repo and turn on Pages.
- **Cloudflare Pages**: same idea as GitHub Pages.

On the phone, open the URL, then:
- **iPhone (Safari):** tap Share, then **Add to Home Screen**.
- **Android (Chrome):** tap ⋮, then **Install app**.

It then opens full-screen like a normal app and works offline (except the AI scanner).

## AI food photo scanner
- Part of **Kindstart Premium**. The photo goes from the phone to Kindstart's own server (`server/worker.js`), which asks Claude for an estimate and saves nothing. No key is typed into the app or stored on the phone.
- Results are always shown as **estimates**. She can change portions, numbers or items, add missing ones, and nothing is saved until she adds it to the diary.
- Without Premium, the scanner shows what Premium adds and a "Search or type food instead" button. Search (over 1,000 foods), barcode, Recent, saved meals and Manual entry are all free.
- Purchases are paused; the app says "Subscriptions open soon."

## What it does
**The full list, feature by feature, with where to find each one and the app's own words, is in [`FEATURES.md`](FEATURES.md).** That file is the source for the App Store listing and is kept honest by `tests/featuresdoc.mjs`. In short:
- Home: today's nutrition, today's workout (or a 5-minute stretch on rest days), the week strip, the daily streak, a gentle recap.
- Workouts: tap-the-body builder, 152 exercises with cartoon demos and easier versions, 12 programs, a 4-week plan made for her, a plan calendar, swap a move, rest chime and screen-awake, a note after each workout, log a walk or other activity, fix or delete past workouts.
- Nutrition: search over 1,000 foods, barcode, recent, saved meals, My foods (edit, delete), water, protein help. Photo scan, "describe it" and label reading are Premium.
- Meal ideas (inside Nutrition): 201 meals built from foods in the food list, so the calories and protein on each card are real. Each has a beginner recipe (exact amounts, before you start, one action per step, safe cooking temperatures, swaps, common mistakes, how to keep it), a chosen YouTube video, Cook mode (one big step at a time with timers), a shopping list button, and filters (10 minutes, No cooking, Vegetarian, One pan, Budget, Dairy-free, Cook once eat twice). "This week's meals" plans a few of them by day with one combined shopping list.
- Progress: weight with an optional goal line and kind 4-week note, measurements, photos, personal bests, badges, share My week.
- Profile: units, Gentle mode, warm-up and cool-down, sounds, calendar reminders, back up and restore, privacy.
- Premium (purchases paused): scan a meal, describe it or read a label; Ask Kindstart; your week in words and a plan that adjusts with Undo; What can I make?

## Where data lives
- Everything is stored on the phone: `localStorage` for the data and IndexedDB for photos. Without an account there is no server.
- **Optional account** (hidden until the server has email sending switched on, see `server/SETUP.md` section 6): sign in with a 6-digit emailed code; data is backed up and merged record by record across phones, Premium and the daily streak follow the account, photos stay on the phone until the owner turns photo backup on (`server/PHOTOS_SYNC.md`). `tests/journey.mjs` proves "delete the app, sign back in, everything is there" against the real worker code.
- **Daily streak** (`js/streak.js`): every calendar day Kindstart is opened adds 1; a missed day restarts it at 1 (best is kept). The worker keeps its own record so it survives deleting the app and cannot be grown by moving the phone clock forward.
- **Profile → Back up & restore** downloads a JSON backup. Photos can be included (optional); Premium access never is.

## Tests
- **Quick check before every push:** `bash tests/run-fast.sh [tests/extra.mjs ...]`. It syntax-checks every script, runs every test that needs no browser, then the smoke test and any tests you name. It must print `FAST PASS`.
- **Everything:** `bash tests/run-all.sh` (slow), or in pieces with `bash tests/run-parts.sh 4`. iPhone Safari's engine: `bash tests/run-webkit.sh`.
- Browser tests need Playwright with Chromium and Python (`python3`, or `python` on Windows) to serve the folder.

The smoke test alone: `node tests/smoke.mjs` (needs Playwright with Chromium; it serves the repo itself on port 5199). It finishes onboarding at 390x844, visits all tabs, opens an exercise demo, logs a food, runs a workout, checks old-format data survives, and fails on any console error. Set `SMOKE_SHOTS=/some/dir` to save screenshots.

## Code map
| File | What it does |
|---|---|
| `js/app.js`, `js/nav.js` | App shell, 5 tabs, navigation |
| `js/store.js` | Saved data model and persistence |
| `js/calc.js` | Calorie/macro targets (Mifflin-St Jeor), units, dates, PRs |
| `js/anatomy.js` | Interactive front/back SVG body with tappable muscles |
| `js/data/exercises.js`, `gentle.js`, `why.js` | 152 exercises: steps, tips, easier/harder, gentle version, sets × reps per level |
| `js/demos.js`, `js/demo_poses.js` | The cartoon exercise demos, drawn and animated in code |
| `js/library.js`, `js/programs.js` | The 12 programs and the 4-week plan builder |
| `js/data/foods*.js` | 1,032 foods. `tests/foodcheck.mjs` checks every one |
| `js/data/recipes*.js`, `js/mealideas.js` | Meal ideas and their recipes. `tests/recipecheck.mjs` checks every recipe; `tools/check-videos.mjs` re-checks every video id (needs to reach YouTube) |
| `js/ai.js`, `js/describe.js`, `js/fridge.js`, `js/coach.js` | The Premium helpers (photo scan, describe, label, What can I make?, Ask Kindstart); all go through `server/worker.js` |
| `js/mealplan.js`, `js/screens/mealplanui.js` | This week's meals and its shopping list |
| `js/streak.js` | The daily streak |
| `sw.js` | Offline shell. Bump `VERSION` with every app change |
| `js/screens/*` | Onboarding, Home, Nutrition, Workouts, Planner, Player, Progress, Profile |

## Honest limits
- Exercise demos are cartoons drawn in code plus step-by-step instructions, with a "Watch a real-person video" button that opens a YouTube search. There are no built-in exercise videos.
- Recipe videos are other people's YouTube videos, picked by hand; they need a connection.
- Food database values are typical averages, not brand-specific.
- Targets are a starting point, not medical advice.

Program generator tests: `node tests/programs.mjs` (pure Node, no browser).
