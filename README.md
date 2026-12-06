# FORMA: Fitness & Nutrition

FORMA is a mobile-first fitness app (an installable PWA) with no build step: plain HTML/CSS/JS, using Preact and htm from a CDN.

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
- Uses **Claude** (`claude-opus-5-5`) through the official Anthropic JS SDK, with vision and structured JSON output.
- **Needs an Anthropic API key:** console.anthropic.com → API keys. Add a little credit; each scan costs a few cents.
- Paste the key in **Profile → AI food scanner**. It's stored only on that phone, and photos go straight from the phone to `api.anthropic.com`.
- Results are always shown as **estimates** with confidence levels. She can change portions, numbers or items, add missing ones, and nothing is saved until she taps "Add to diary".
- Without a key, the scanner explains how to set it up. Search (100+ foods), Recent and Manual entry all work without it.

## What it does
- Home: today's nutrition, next workout (or a 5-minute stretch on rest days), the week strip, streaks, a gentle recap.
- Workouts: body-map builder, a 4-week plan, programs library, swap a move, rest chime and screen-awake, a note after each workout, log a walk or other activity, fix or delete past workouts.
- Nutrition: photo scan (needs a key), search, barcode, recent, saved meals, My foods (edit, delete), protein help.
- Meal ideas (inside Nutrition): 94 meals built from foods in the food list, so the calories and protein on each card are real. Each has a beginner recipe (exact amounts, before you start, one action per step, safe cooking temperatures, swaps, common mistakes, how to keep it), a chosen YouTube video, Cook mode (one big step at a time with timers), a shopping list button, and filters (10 minutes, No cooking, Vegetarian, One pan, Budget, Dairy-free, Cook once eat twice). "This week's meals" plans a few of them by day with one combined shopping list.
- Progress: weight with an optional goal line and kind 4-week note, measurements, photos, personal bests, badges, share My week.
- Profile: units, Gentle mode, sounds, text size, reminders, back up and restore.

## Where data lives
- Everything is stored on the phone: `localStorage` for the data and IndexedDB for photos. Without an account there is no server.
- **Optional account** (hidden until the server has email sending switched on, see `server/SETUP.md` section 6): sign in with a 6-digit emailed code; data is backed up and merged record by record across phones, Premium and the daily streak follow the account, photos stay on the phone until the owner turns photo backup on (`server/PHOTOS_SYNC.md`). `tests/journey.mjs` proves "delete the app, sign back in, everything is there" against the real worker code.
- **Daily streak** (`js/streak.js`): every calendar day FORMA is opened adds 1; a missed day restarts it at 1 (best is kept). The worker keeps its own record so it survives deleting the app and cannot be grown by moving the phone clock forward.
- **Profile → Back up & restore** downloads a JSON backup. Photos can be included (optional); Premium access and the API key never are.

## Tests
Run `node tests/smoke.mjs` (needs Playwright with Chromium; it serves the repo itself on port 5199). It finishes onboarding at 390x844, visits all tabs, opens an exercise demo, logs a food, runs a workout, checks old-format data survives, and fails on any console error. Set `SMOKE_SHOTS=/some/dir` to save screenshots.

## Code map
| File | What it does |
|---|---|
| `js/app.js`, `js/nav.js` | App shell, 5 tabs, navigation |
| `js/store.js` | Saved data model and persistence |
| `js/calc.js` | Calorie/macro targets (Mifflin-St Jeor), units, dates, PRs |
| `js/anatomy.js` | Interactive front/back SVG body with tappable muscles |
| `js/data/exercises.js` | 55 exercises: steps, tips, easier/harder, sets × reps per level |
| `js/data/foods.js` | Common foods database |
| `js/data/recipes*.js`, `js/mealideas.js` | Meal ideas and their recipes. `tests/recipecheck.mjs` checks every recipe; `tools/check-videos.mjs` re-checks every video id (needs to reach YouTube) |
| `js/ai.js` | Claude food-photo analysis |
| `js/screens/*` | Onboarding, Home, Nutrition, Workouts, Planner, Player, Progress, Profile |

## Honest limits
- Exercise demos are a highlighted muscle map plus step-by-step instructions, with a "Watch a video demo" button that opens a YouTube search. There are no built-in videos.
- Food database values are typical averages, not brand-specific.
- Targets are a starting point, not medical advice.

Program generator tests: `node tests/programs.mjs` (pure Node, no browser).
