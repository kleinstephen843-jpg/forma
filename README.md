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
- Progress: weight with an optional goal line and kind 4-week note, measurements, photos, personal bests, badges, share My week.
- Profile: units, Gentle mode, sounds, text size, reminders, back up and restore.

## Where data lives
- Everything is stored on the phone: `localStorage` for the data and IndexedDB for photos. There's no account and no server.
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
| `js/ai.js` | Claude food-photo analysis |
| `js/screens/*` | Onboarding, Home, Nutrition, Workouts, Planner, Player, Progress, Profile |

## Honest limits
- Exercise demos are a highlighted muscle map plus step-by-step instructions, with a "Watch a video demo" button that opens a YouTube search. There are no built-in videos.
- Food database values are typical averages, not brand-specific.
- Targets are a starting point, not medical advice.

Program generator tests: `node tests/programs.mjs` (pure Node, no browser).
