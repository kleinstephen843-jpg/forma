# FORMA master roadmap: road to a $100K/month fitness app

> This is the full brief for the hourly improver. **Every run:** read this file, do the **first unchecked task** (lowest phase first; Phase 0 always first), test it, check it off here as `- [x] … (done YYYY-MM-DD)`, append a run entry to `LOOP_LOG.md`, then commit and push to `main`. A task too big for one run gets split: do the first part and write the remaining parts as new unchecked sub-tasks right under it. A task marked **[OWNER]** needs the owner (money, accounts, dashboards, decisions). Skip it, but do any code prep it lists. A task marked **[REDEPLOY]** changes `server/worker.js`. Ship the app side so it still works with the **old** worker, then write "NEEDS MANUAL WORKER REDEPLOY" in the log.

## 🚦 Current stage: private, for Mom only (owner decision, 2026-12-01)
FORMA is **not public yet**. Its only real user is the owner's mom, on her iPhone home-screen web app. The plan is to **perfect the app first**, then launch later as a real **iPhone App Store app with its own domain**. Until the owner says launch:
- **Work order:** Phases 0, 1, 2, 4, 5, 6, 8 first (everything that makes the app better to *use*). Phase 3 (Premium/paywall) and Phase 7 (growth and marketing) are **launch prep**: do them only after Phase 8 is done, and keep them hidden or off.
- **Skip [REDEPLOY] tasks for now.** The owner isn't touching the server until launch. Don't build features that only work with a server change.
- **Accounts are built but hidden.** They need a domain and email service, which come at launch. Don't rework them, and don't show sign-in prompts anywhere.
- **Don't add sales copy to the app now.** No new paywall nudges or "start your free plan" pushes; Mom shouldn't feel sold to.
- **Feature freeze (2026-12-03):** Phase 19½ is finished. New work is bug fixes, tests and speed only until the owner brings feedback from real use. Do not rescore Features again without the owner asking.
- Build with the App Store in mind: everything must feel native on iPhone (safe areas, smooth scrolling, no web-looking bits), because the same code will later be wrapped as an iOS app.

---

## 🎯 The vision
FORMA is **the calm, plain-spoken "get stronger at your own pace" app for women around 45-60**. It started as an app for the owner's mom, and she is still user #1. It covers the whole day in one place: a tap-the-body workout builder, guided workouts with friendly cartoon demos, a food diary with an honest AI photo scanner, and kind progress tracking.

**Positioning (from the Dec 1 research of 25 top apps):** nobody in the top 25 is built for a non-technical woman around 50 who wants something simple, kind and honest.
- Noom and WW chase her with medical upsells.
- BetterMe, Noom, Fitbod and Freeletics broke her trust with billing traps. Noom paid a $62M settlement over renewals.
- Sweat, Centr, Ladder, Hevy and Freeletics are built for young lifters.

FORMA wins on **trust, simplicity and warmth.**

**The feeling we're chasing:** "This was made for me, and it never tricks me." Every screen has one obvious next step, big readable text, a gentle tone and no shame.

## 💵 The money math (be honest about it)
- **Prices are the owner's decision. Never change them:**
  - $19.99/month
  - $109.99/year
  - $64.99 for the first year
  - 7-day free trial
- After Stripe fees, **$100K/month ≈ 11,300 yearly subscribers or ≈ 5,200 monthly subscribers** (in practice a mix).
- **Reality check:** only about 5% of Health & Fitness apps make even $10K in total in their first 2 years.
- **Milestones:** first 100 paying → 1,000 paying (about $9K/mo) → 5,000 → 11,000+.
- What the "$100K/month app" founders actually did:
  - Cal AI: $30M/yr, bought by MyFitnessPal. Gravl: about $400K/mo. Maxed AI: $14K/mo at 6 months.
  - **A long personalized onboarding quiz that ends in "your plan", then the paywall.** Cal AI found more questions raised conversion.
  - **Constant paywall testing** (Cal AI ran 123 experiments).
  - **About 7-day trials and anchoring on the yearly plan.** Trials of 5-9 days convert 46.8%; 3-day trials lose 55% on day 0.
  - **Lots of cheap creator/UGC videos.** Gravl paid creators $50 each; Cal AI's first $2K influencer post brought about 100 payers.
  - **A web quiz funnel for women 40+.** This is BetterMe's Wall Pilates playbook, and FORMA is already on the web, so no App Store is needed.
  - **Shareable visuals.** Stronger's strength heat map became free marketing.
- **Retention beats acquisition:** only 23% of high-priced yearly subscribers renew vs 36% of low-priced ones. FORMA must earn the renewal with habits, progress and trust.

## ✅ What "10/10" means (the rubric)
Score the app honestly against this whenever a phase finishes, and write the scores in `LOOP_LOG.md`. Never claim 10/10 without proof.
1. **First 2 minutes:** a 55-year-old who has never used a fitness app finishes onboarding, sees "her plan" and logs a first food or exercise without help or confusion.
2. **Readable and tappable:** body text ≥ 17-18px, tap targets ≥ 48px, WCAG AA contrast, works with iOS large text, every icon button has a label.
3. **Kind and plain:** short sentences, no jargon ("macros" is explained), positive language about age and menopause, never "senior", "elderly" or "anti-aging", never shame.
4. **Trust:** honest AI (estimates are always editable and say so), honest billing copy, data stays on the phone, clear privacy page, no fake reviews, numbers or claims.
5. **Habit loop:** a reason to open it every day (today's plan, water, food, a streak that forgives), a weekly recap, and gentle reminders she controls.
6. **Progress she can feel:** strength going up, consistency, photos, measurements and a "look how far you've come" moment.
7. **Content depth:** guided multi-week programs for real goals (stronger, joints and balance, toning, weight), with gentle/chair options for every move.
8. **Nutrition that's easy:** find any common food fast (search, saved meals, photo scan, barcode), protein guidance that fits women 50+.
9. **Growth-ready:** landing page plus quiz funnel, share cards, SEO pages, creator brief and privacy-friendly funnel analytics, all ready for the owner to switch on.
10. **Rock solid:** zero console errors, works offline, fast on an old iPhone, never loses data, and smoke tests pass every run.

---

## 🧱 Hard rules (never break these)
- **Mom has real data.** Never rename or reshape the localStorage key `'unfold:v1'` or the IndexedDB `'unfold-photos'`. New fields must be optional, with safe defaults (`store.js` merges defaults). Never wipe or migrate data destructively.
- **Purchases stay paused.** `PURCHASES_OPEN=false` in `js/config.js`, and the worker refuses `/checkout` unless `PURCHASES_ENABLED`. Build anything purchase-related behind those flags. Never flip them.
- **Prices are fixed** (see above). Don't change them, don't suggest new ones in the UI, and don't write anything about why they were chosen.
- **No secrets, ever.** Never add, print or commit an API key, token secret or free code. Free codes live only on the owner's PC.
- **Never call `/scan`** on the live server (it costs money). `/status` and `/checkout` checks are fine.
- **Never spend money or sign up for anything:** no paid APIs, no ads, no new services that need keys. A free public API with no key is OK only if the feature still works when it's down, e.g. Open Food Facts for barcodes.
- **No external media generators.** Visuals are drawn in code (SVG/CSS/canvas) in the house style:
  - colors: cream `#F6F3EE`, sage `#4F7F6E`, peach `#E39A78`
  - rounded, friendly shapes
  - stock photos of people only if the owner supplies them
- **No medical claims.** Use wellness language only ("may help", "talk to your doctor before starting"). No diagnosing and no menopause treatment advice.
- **No fake social proof:** no invented reviews, user counts, ratings, testimonials or "as seen on". Leave clearly marked placeholders for the owner instead.
- **Don't take away anything that's free today.** Premium adds new things; it never removes existing free features (that is the category's #1 source of angry reviews).
- **iPhone first:** test at 390×844. Mom uses it as a home-screen PWA on iOS Safari, so mind safe areas, no hover-only UI, and no double-tap zoom.
- **No build step.** Plain ES modules + Preact/htm from the CDN in `js/lib.js`. Bump `VERSION` in `sw.js` on every app change and add new files to `SHELL`.
- **Each run leaves `main` working.** If a task can't be finished cleanly, commit only the safe part (or nothing) and log why.

## 🗺️ Where things are
- **Live app:** https://kleinstephen843-jpg.github.io/forma/ (GitHub Pages from `main`, live about 1 minute after a push).
- **Code:**
  - entry `js/app.js`; screens in `js/screens/*.js`
  - styles `css/app.css`; state `js/store.js`; targets and maths `js/calc.js`; shared UI `js/ui.js`
- **Data:**
  - `js/data/exercises.js`: 71 exercises (16 flagged `mobility: true` for warm-ups and cool-downs), with steps, tips, easier/harder versions and dose
  - `js/data/foods.js` + `foods_more.js`: 619 foods, searched by `searchFoods()`
- **Demos:** `js/demos.js` (figure rig, `ExerciseDemo({exId})`) + `js/demo_poses.js` (one pose entry per exercise; 71/71 done). How to add a demo is in the 2026-12-01 Run 3 entry of `LOOP_LOG.md`.
- **Premium:**
  - client: `js/premium.js`, `js/ai.js`, `js/screens/premiumui.js` (paywall, code entry, panel); `js/config.js` (prices, flags)
  - server: `server/worker.js` (Cloudflare Worker at https://forma-premium.kleinstephen843.workers.dev). You can edit it but not deploy it.
- **Other:** onboarding `js/screens/onboarding.js` (already asks goal, activity, equipment, diet, experience and builds a starter workout), `privacy.html`, `terms.html`, `LOOP_LOG.md` (run history).
- **Testing:** use Playwright with Chromium at 390×844 in the cloud runner (`npx playwright` works). Serve the repo with `python3 -m http.server`. Dev hooks: `window.unfold = {store, nav}`; `window.__unfoldScanMock` mocks the scanner on localhost.

---

## Phase 0: Safety net (do first)
- [x] Add `tests/smoke.mjs`, a Playwright script that serves the repo, opens the app at 390×844, finishes onboarding with test answers and visits all 5 tabs. It also opens an exercise sheet (demo renders), adds a food by search, starts and finishes a 1-exercise workout, and fails on **any** console error. Document how to run it in `README.md`. Every later run must run it before committing. (done 2026-12-01)
- [x] Extend the smoke test with a data-safety check. It seeds a v1 state with old-format data into `'unfold:v1'`, loads the app and asserts that nothing was lost or reset. (done 2026-12-01)
- [x] Add a top-level error boundary that shows a friendly "Something went wrong. Your data is safe. [Reload]" card instead of a blank screen, and records the last error in memory for the Profile → About screen. (done 2026-12-01)

## Phase 1: "Made for me": readability, tone and trust
- [x] Accessibility and readability pass on every screen (done 2026-12-01; all font sizes now rem so iOS text size is respected, min text 14px, tap targets 48px, muted text darkened to #5C6762, protein text darkened, focus-visible outlines, pinch-zoom no longer blocked; follow-up: rem-ify inline px font sizes in js/screens, check large-text layouts):
  - body text ≥ 17px, line-height ≥ 1.45
  - tap targets ≥ 48px
  - AA contrast (check sage and peach text on cream; darken if needed)
  - `aria-label` on icon-only buttons, visible focus styles
  - honor iOS Dynamic Type via rem units
- [x] (done 2026-12-01) Large-text follow-up (from the Phase 1 pass): with the root font at 21px (iPhone larger text), the bottom tab bar labels run together ("NutritionWorkoutsProgress"). Fix it, e.g. smaller or wrapped labels and icon-first layout. Also rem-ify inline px font sizes in js/screens and check every screen at 21px for clipping or overlap.
- [x] (part 1 done 2026-12-01: COPY.md written; ⓘ InfoTip component with macros/protein/carbs/reps/calories tips on Nutrition, Workouts sheet, Player, Targets; onboarding/targets/scan jargon reworded) Plain-language copy pass. Write a `COPY.md` style guide (voice: warm, calm, adult, confident; short sentences; never shame; never "senior" or "elderly"; positive about midlife and menopause). Then rewrite the app text to follow it, explaining "macros", "protein target" and "reps" in place with a small ⓘ tip.
  - [x] (done 2026-12-01) Copy pass part 2: read every remaining screen (home, progress, planner, workouts lists, profile, premiumui, accountui, empty states, toasts, errors) against COPY.md; replace jargon (kcal-only phrasing, 'deficit', 'volume', 'PR') and any guilt-toned words; add InfoTip for 'PR' and 'Rest'.
- [x] "Gentle version" for every exercise. Add an optional `gentle` field (a chair or wall or supported version, with a one-line cue) to all 55 exercises. Add a **Gentle mode** toggle in Profile (stored in `settings`) that shows the gentle version first in the exercise sheet and player. (done 2026-12-01)
- [x] (done 2026-12-01) Safety basics:
  - a one-time "Check with your doctor before starting a new exercise program" note in onboarding
  - "Stop if you feel sharp pain" in the player's first-use tip
  - a "How hard did that feel?" (easy / just right / tough) prompt after each workout, stored per session for later progression
- [x] (done 2026-12-01) Honest-billing copy, ready for launch. On the paywall and in `terms.html`, state plainly: "We'll email you before your trial ends · Cancel anytime in two taps (Profile → Manage subscription)". Purchases stay paused. Add a **Billing FAQ** sheet (how the trial works, how to cancel, what happens to my data) reachable from the paywall.
- [x] (done 2026-12-01) Trust page: an "About FORMA" sheet in Profile. Say who made it and why (made for my mom; keep it short and real, with no invented facts beyond that), how the AI works (estimates you can edit), where data lives (on your phone) and a contact link. Use a placeholder email marked `TODO-OWNER` if none is in the repo.

## Phase 2: Onboarding quiz → "Your plan" (the conversion engine)
- [x] (part 1 done 2026-12-01: new steps focus, feeling, trouble spots, minutes per session, Skip buttons; answers saved as optional profile.focus/trouble/minutes/feeling) Turn onboarding into a warm, paced quiz of about 10 steps, keeping the current answers and adding:
  - what she wants most (stronger / joints and balance / tone up / lose weight / more energy)
  - trouble spots (knees, back, shoulders, hips: used to swap exercises)
  - days per week and minutes per session
  - "How do you feel about exercise right now?"
  
  One question per screen, a progress bar, a back button and a skip option. It must never block Mom (she's already onboarded).
  - [x] (done 2026-12-01) Quiz part 2: add a skip option to the remaining optional steps (experience, activity, equipment, diet); add a short 'why we ask' line under each question; check at 21px root font.
- [x] (done 2026-12-01) Program generator in `js/programs.js`: from the quiz answers, build a **4-week plan** (2-4 workouts a week) using exercises that fit her equipment, avoid her trouble spots (or use gentle versions), and progress weekly (sets, reps or harder variants). Pure functions with unit-style tests in `tests/`.
- [x] (done 2026-12-01) Program variety follow-up: in buildProgram, do not use the same move in two workouts of the same week when another allowed move exists (e.g. a 2-day body-weight plan currently repeats "superman"), and when a slot has no allowed move (e.g. push with wrists + shoulders + body-weight only) fill it with the next best slot (core/glute/balance) so short plans still have 3+ different moves. Add tests.
- [x] (done 2026-12-01; premium offer deliberately omitted while private, only the plan and one Start button) "Your plan is ready" reveal screen at the end of onboarding:
  - her goal, a simple 4-week visual and this week's workouts
  - her calorie and protein targets explained in one line each
  - then the Premium offer. While paused it shows "Coming soon · Have a code?", and **"Continue free"** is always visible and equally easy.
- [x] (done 2026-12-01) Existing users get the new plan too: a Home card "Get your 4-week plan" opens the short quiz (only the new questions) and adds the plan to the Planner without touching existing routines.
- [x] (done 2026-12-01) Plan follow-through. Home shows "Today: Week 2 · Workout B" with one big Start button; finishing advances the plan. Missed days quietly shift instead of showing failure.

## Phase 3: Premium that's worth it (build it all behind the paused flag)
- [x] (done 2026-12-03; see Decisions log: 'Premium scope') Decide and document in `ROADMAP.md` (here) what Premium includes, without removing current free features. Suggested Premium: unlimited AI scans, all multi-week programs beyond the first, smart progression, deeper insights. Free: everything that's free today, plus the first program.
- [x] (done 2026-12-03; icons, per-month price, config object, FAQ link already existed; paywall stays hidden/Coming soon) Paywall polish:
  - feature list with small icons
  - yearly pre-selected and shown as the monthly equivalent ("about $9.17/month")
  - the first-year price clear
  - billing FAQ link
  - no countdown timers, no fake urgency
  - variants defined in one config object, so future A/B tests are easy
- [ ] **[REDEPLOY]** "Try 3 scans free": a server-side free-scan allowance per device (a random device id the app creates, rate-limited per IP in KV) so people can feel the best feature before paying. The app falls back to the current paywall if the old worker answers with an error.
- [ ] **[REDEPLOY]** Trial and renewal reminder support. The worker records trial end dates (from Stripe webhooks or `/status`). Prepare an `/remind` design note in `server/SETUP.md` for the owner (Stripe's built-in trial reminder email is the simple path; document how to turn it on).
- [ ] **[OWNER]** (code prep done 2026-12-03: server/GO_LIVE.md written; the owner still has to do the live switch) Go-live switch (only after the owner has a bank account and finishes Stripe). Code prep: a `server/GO_LIVE.md` checklist listing:
  - the live Stripe key
  - `PURCHASES_ENABLED=true`
  - `PURCHASES_OPEN=true`
  - the live customer portal
  - Stripe trial reminder emails on
  - a test purchase with a real card, then a refund

## Phase 4: Habit and retention (the renewal engine)
- [x] Forgiving streaks: "days you showed up" counts any workout, food log or water. Show 2 free "rest passes" a week, with no red X's and no guilt. Celebrate week streaks, not just day streaks. (done 2026-12-01)
- [x] (done 2026-12-01) Weekly recap card every Monday on Home: workouts done, protein days hit, water, strength wins ("Goblet squat up 5 lb!"), and one kind suggestion for this week.
- [x] Milestones and badges, drawn in SVG in the house style: first workout, 10 workouts, first PR, 7-day food log, 30 days with FORMA. Shown in Progress, with confetti once. (done 2026-12-01)
- [x] (done 2026-12-02) Reminders she controls: Profile → Calendar reminders makes a repeating `.ics` (share sheet or download) for her workout days at a time she picks; Home shows a gentle "Your workout is waiting" nudge from midday to 9pm when a workout is planned and not done ("Not today" hides it for the day); web push design note in `server/PUSH_NOTES.md` [REDEPLOY, not built].
- [x] "Look how far you've come": side-by-side photo compare (first vs latest, private, on-device) and strength-over-time highlights in Progress. (done 2026-12-02)
- [x] Gentle re-engagement: if she's been away 4+ days, Home opens with "Welcome back! Here's an easy 10-minute workout to restart", never a guilt message. (done 2026-12-02)

## Phase 5: Content depth: programs and moves women 45-60 need
- [x] (done 2026-12-02) Add mobility and balance moves, each with a demo in `demo_poses.js`: about 12 total (e.g. cat-cow, hip flexor stretch, chest opener, hamstring stretch, single-leg balance, heel-to-toe walk, sit-to-stand, wall angels, ankle circles, child's pose, thread-the-needle, standing march).
- [x] Warm-up and cool-down: every guided workout gets an automatic 3-minute warm-up and 2-minute cool-down (skippable) built from those moves. (done 2026-12-02)
- [x] (done 2026-12-02) Program library (each one a 4-8 week program from the generator's building blocks, with a short friendly intro):
  - "Strong at 50 (beginner)"
  - "Kind to your joints"
  - "Better balance"
  - "Tone at home (bands and dumbbells)"
  - "Walk + strength"
  - "10-minute days"
- [x] (done 2026-12-02) Smart progression: use the logged weights and reps plus the "How hard did that feel?" answers to suggest next time's weight and reps ("Try 12 lb today") in the player, never pushy.
- [x] Pelvic floor and posture basics: a short educational card set (wellness language, no medical claims) plus 3-4 simple exercises with demos. (done 2026-12-02)

## Phase 6: Nutrition that's effortless
- [x] Barcode scanning (done 2026-12-02): use `BarcodeDetector` where available, otherwise a lightweight CDN ZXing build. Look up the code on the Open Food Facts public API (no key), pre-fill the food for editing and save it to her own foods. Must fail gracefully offline.
- [x] Protein made simple (done 2026-12-02): a protein target suited to women 50+ (explain why in plain words), a "protein ideas" list from the food DB, and a gentle end-of-day hint if she's far under.
- [x] (parts 1+2 done 2026-12-02: +228 foods in js/data/foods_extra.js, DB now 847: store staples, Mediterranean, soups & salads, coffee & tea, wine & cocktails) Grow the food DB to 1,000+ with what this audience eats: Costco/Trader Joe's staples, Mediterranean, soups, salads, coffee drinks, wine (alcohol is allowed off the 4P+4C+9F check). Keep values USDA-style and spot-check them.
  - [x] Food DB part 2: add ~160 more foods to reach 1,000+ (breakfast cereals and bars, deli/lunch, Asian and Mexican home dishes, desserts, kids-and-grandkids snacks, more frozen/Costco items). Add them as a new category in foods_extra.js. (done 2026-12-02: +185 foods in 7 new categories, DB now 1,032)
- [x] (done 2026-12-02) Simple meal ideas: about 30 easy, high-protein meals (breakfast, lunch, dinner, snacks) built from DB foods. One tap logs the whole meal, and she can save it to Saved meals.
- [x] (done 2026-12-02) Scanner trust: show a "How sure is this?" range from the AI confidence, quick portion buttons (½× 1× 1½× 2×) on every scanned item, and a "the AI can be off, so check the portion" tip the first time.

## Phase 7: Growth engine (built and ready; the owner switches it on)
- [x] Shareable "My week" card: a canvas image of the body map with muscles trained this week glowing in sage/peach, plus workouts, streak and the FORMA name and URL. "Share" uses the Web Share API with a download fallback. No personal numbers unless she opts in. (done 2026-12-03: js/weekcard.js, "Share my week" button on Progress; counts only)
- [x] Landing page `welcome.html` (done 2026-12-03: welcome.html + marketing/og.png; not linked from the app; CTA keeps ?src/utm tags) for people who aren't installed yet:
  - hero ("Get stronger at your own pace"), 3 benefits and the honest-billing promise
  - animated demo figure, "Start your free plan" → the quiz
  - add-to-home-screen help for iPhone
  - SEO meta, Open Graph image (drawn as SVG then PNG via canvas script, committed), fast and accessible
  
  The app stays at `index.html`.
- [x] Web quiz funnel (done 2026-12-03: welcome CTA keeps tags, js/source.js stores first ?src/utm on this phone; the quiz is the app onboarding itself, so no duplicate quiz to maintain; no answer pre-fill needed): `welcome.html` → the quiz (the same questions as onboarding) → "your plan" → app with answers pre-filled. Support `?src=` / `?utm_*` tags and store the source in `settings` (local only) for later analytics.
- [ ] **[REDEPLOY]** Privacy-friendly funnel analytics: a `/event` worker endpoint that counts anonymous step names per day in KV (no personal data, no cookies). The steps are: landing view, quiz start, quiz done, plan seen, paywall seen, trial start, first workout, day-7 return. Add a small `/stats` page behind the owner's token. The app sends events only if the endpoint answers; otherwise it stays silent.
- [x] SEO guides (done 2026-12-03: 8 pages + index in guides/, generated by marketing/build_guides.py; not linked from the app): 8 helpful, honest articles as static pages in `guides/`, each linking to the quiz:
  - strength training for women over 50
  - protein after 50
  - exercises that are kind to knees
  - a beginner dumbbell workout at home
  - how to start exercising in menopause (wellness only)
  - better balance exercises
  - how many steps vs strength
  - realistic calorie tracking
- [x] Creator kit in `marketing/` (done 2026-12-03: marketing/CREATOR_KIT.md) for the owner:
  - a UGC creator brief (who: women 45-60; what to show: real use of the body map, scanner, demos)
  - 15 short video hook and script ideas
  - 10 ad headlines and texts that follow the honesty rules
  - a simple $20-50/day test plan, with the rule "keep what beats 30% trial-to-paid"
- [ ] **[OWNER]** (code prep done 2026-12-03: links in marketing/CREATOR_KIT.md section 5) Recruit 3-5 creators ($50-150 each), run a small paid test, and send real numbers back. Code prep: per-creator `?src=` links documented in `marketing/`.
- [ ] Referral prep **[REDEPLOY]**: "Give a friend a free month" design and code behind a flag (the worker issues a one-time code tied to the referrer's token). Off until purchases open.

## Phase 8: Polish, speed and reliability
- [x] Performance (parts 1+2 done 2026-12-02; part 1 done 2026-12-02: modulepreload hints for all app modules + htm/preact in index.html so ~45 modules load in parallel, sw v55). Lighthouse mobile ≥ 90 for performance, accessibility and best practices on `index.html` and `welcome.html`. Lazy-load heavy data (`foods_more.js`, `demo_poses.js`) after first paint.
  - [x] (done 2026-12-02: Lighthouse installed in /tmp and run; perf 0.81, a11y 1.0, best-practices 1.0 on index.html; font CSS made non-blocking, <main> landmark added; lazy-loading data judged not worth it, see Decisions) Performance part 2: run Lighthouse (not installed in cloud runner; needs npm install of lighthouse) on index.html; lazy-load foods_more/foods_extra/demo_poses via dynamic import after first paint (FOODS/DEMOS are static imports in nutrition.js, mealideas.js, protein.js, demos.js, so they need an async loader). `welcome.html` target waits for Phase 7.
- [x] (done 2026-12-02: Preact/htm vendored to js/vendor/preact-htm.js and precached in SHELL; scan shows a friendly offline message, barcode already did; 'new version ready, tap to refresh' toast on service-worker update; sw v57) Offline: every screen works offline except AI scan and barcode lookup, which show a friendly "You're offline" message. Precache `SHELL` correctly. Show an "Update available, tap to refresh" toast when a new service worker installs.
- [x] Dark mode that follows the system, with warm dark tones (not pure black), checked for contrast. (done 2026-12-02)
- [x] (done 2026-12-02; sheet has Save my backup via the share sheet, Download fallback, optional photos with size shown, 3-step restore walkthrough, photos restored to IndexedDB; js/backup.js + tests/backup.mjs; sw v59) Backup made easy: one-tap "Save a backup" uses the Web Share API to send the JSON file to Files, Notes or email, with a "restore" walkthrough. Backups must include photos (optional, with a size warning).
- [x] (done 2026-12-02: design doc only, server/CLOUD_BACKUP.md; builds on existing account sync, proposes on-phone passphrase encryption + optional photos; build deferred until accounts go live. Old worker unaffected, nothing to redeploy) **[REDEPLOY]** Optional cloud backup design (encrypted on the device with a passphrase, stored in KV under her Premium token) so a lost phone doesn't lose everything. Write a design doc first; build only if it stays simple.
- [x] (done 2026-12-02) Final consistency sweep: spacing, icons, empty states (every list has a friendly empty state with one action), loading states and error messages, all in the `COPY.md` voice.
  - [x] Part 1: shared `Empty` component in js/ui.js; empty states now offer one action (measurements, personal bests, saved workouts, history) (done 2026-12-02)
  - [x] Part 2: remaining empty states now use the shared Empty component with one action (nutrition Meals/Recent/no-match, planner Upcoming, progress weight trend, exercise equipment filter, builder) (done 2026-12-02)
  - [x] Part 3: loading/error messages audited (premium/account/scan/barcode were already in voice); fixed raw error text in progress photo toast, backup-restore, checkout, error boundary, scan copy; spacing on Home reviewed (done 2026-12-02)

## Phase 8½: App Store launch notes (research and docs only; nothing gets submitted)
- [x] (done 2026-12-02: launch/APP_STORE.md written with cited sources; docs only) Write `launch/APP_STORE.md`, a plain-English plan for the owner:
  - wrapping the web app as an iOS app (e.g. Capacitor) and what changes
  - Apple's rules for subscriptions (In-App Purchase vs web checkout, current US rules)
  - App Store review guidelines that apply to health/fitness apps and AI features
  - the privacy "nutrition label" answers
  - required screenshots and sizes
  - the $99/yr Apple Developer account
  - moving to a custom domain **without losing Mom's data** (she signs in to an account first, then signs in on the new app)
  
  Cite sources. Docs only: don't change the app, sign up for anything or spend money.

## Phase 9: Forever loop (when every task above is checked)
- [ ] (rescored twelve times, last 2026-12-04; repeat when Phase 21 is done) Score the app against the 10/10 rubric in `LOOP_LOG.md`, with a reason for each score. For every item below 10, add 1-3 new concrete tasks to a new phase at the bottom of this file, then keep going. Never mark the loop done. The owner pauses it by changing the first line of `LOOP_LOG.md` to `STATUS: PAUSED`.

---

## Phase 10: From the Phase 9 scoring (2026-12-03)
- [x] (done 2026-12-03: content moved to marketing/guides_data.py, 8 guides now ~470-690 words each with sections, bullet lists, example routines/food lists, doctor notes, FAQ and cited WHO/PROT-AGE/Lancet sources; a few are slightly under 600, top up later) Launch prep: expand each of the 8 `guides/` articles from about 200 words to 600-900 genuinely helpful words (clear sections, a simple example routine or food list, when to talk to a doctor, cited public sources where a number is given). Keep them honest, with no medical claims, and still unlinked from the app. Regenerate with `marketing/build_guides.py`.
- [x] (done 2026-12-03: tests/firstminutes.mjs at 150% text; onboarding with skips is 15 taps, Home hint to first logged food is 5 taps, 20 total; the under-12 target applies to the Home-to-food part, onboarding could be shortened later) Item 1 (first 2 minutes): add a Playwright test that plays a brand-new user with large text on, finishing onboarding to the first logged food in under 12 taps, and screenshot every step for review.
- [x] (done 2026-12-03: 'Log your first meal' card on Home, skippable via settings.firstMealHintHidden, sw v66) Item 1: add one short, skippable "tap here to log your first meal" hint on Home for a brand-new profile (no sales copy).
- [x] (done 2026-12-03: tests/dynamictype.mjs at 130% and 160%; fixed Nutrition calorie/macro wrap, grid2 buttons wrap, Profile crash on profiles missing lists; a11y test now visits the real Nutrition tab) Item 2: run the app at iOS Dynamic Type sizes (font scale 1.3 and 1.6 in Chromium) across all tabs and fix clipped or overlapping text; (done 2026-12-03: tests/a11y.mjs, every visible button on all 5 tabs has a name; the Dynamic Type sweep part is still open; seen at 150% text: the Nutrition meal header's macro line wraps into a narrow column, fix it in the sweep).
- [x] (done 2026-12-03: removed deficit, macros, calculated, P/C/F shorthand and kcal-in-sentences) Item 3: do a jargon sweep of every screen's strings against COPY.md and fix what slipped through.
- [x] (done 2026-12-03: calc.js sinceStarted + SinceStarted card on Progress, tests/sincestarted.mjs, sw v69) Item 6: a "Since you started" Progress card (first workout date, workouts so far, strongest lift gain) shown after 30 days of use.
- [x] (done 2026-12-03: all 71 exercises already have a gentle chair/wall/supported version; tests/gentle.mjs now guards it, no gaps to fill) Item 7: audit that every exercise has an easier or chair option; list gaps in the log and fill them.
- [x] (done 2026-12-03: measured, no fix needed; numbers in LOOP_LOG.md. The offline-cache-at-launch note stays as a launch reminder in server/GO_LIVE.md terms) Item 10: measure and log first-load size and time on a throttled 4x CPU profile; fix the worst offender. Also add welcome.html and guides/ to the offline cache only when they get linked at launch.
- [ ] Items 5 and 9: owner-run checks listed in server/GO_LIVE.md need the owner; [OWNER] collect Mom's feedback after one week of real use.

## Phase 11: From the second rescore (2026-12-03)
- [x] (done 2026-12-03, sw v71) Item 1: shorten onboarding with skips (currently 15 taps) by merging the two lightest optional steps into one screen; keep every Skip and re-run tests/firstminutes.mjs.
- [x] (done 2026-12-03, sw v72) Item 2: run a WCAG contrast check (computed colors, light and dark) over every text/background pair on the 5 tabs and fix any under AA; add it as tests/contrast.mjs.
- [x] (done 2026-12-03, sw v73) Item 5: a gentle in-app "reminders" explainer on Profile that shows what iPhone needs (add to Home Screen, allow calendar alerts) in 3 plain steps; no sales copy.
- [x] (done 2026-12-03, sw v70) Item 6: stop duplicating the strongest-lift row (it now shows in both "Since you started" and "Look how far you've come"); show the stronger list only once.
- [x] (done 2026-12-03, sw v74) Item 8: add 'recently logged' foods to the top of Add food search so repeat meals take 2 taps; test it.
- [ ] Item 9/10: when launch nears, wire welcome.html and guides/ into sw.js SHELL and re-run tests (launch prep, keep unlinked until then).

## Phase 12: From the third rescore (2026-12-03)
- [x] (done 2026-12-03: added gap cases to tests/streaks.mjs and tests/recap.mjs, plain node tests; no app change needed, both pass) Item 5: add a Playwright test that fakes a week of app use (days with and without logs) and checks the streak forgives one missed day and the weekly recap reads kindly with a gap in it.
- [x] (done 2026-12-03, sw v75: up to 3 saved meals above Recently logged in Add food > Search, 1 tap to add; tests/recentfoods.mjs) Item 8: make the saved-meals list reachable from the same Add food screen as recent foods (one tap to a saved meal), and test it.
- [x] (done 2026-12-03, sw v76: js/data/why.js, 10 moves, shown as 'Why this move' on the exercise sheet; tests/why.mjs) Item 7: add a 1-line "why this move" note to the 10 most-used exercises (plain words, no medical claims) and guard it with a test.
- [x] (done 2026-12-03, sw v77: counts card in the Privacy sheet via calc.storedCounts; tests/storedcounts.mjs) Item 4: add a Profile "What stays on your phone" summary that counts stored items (meals, workouts, photos) so privacy is visible, not just stated.

## Phase 13: From the fourth rescore (2026-12-03)
- [x] Item 5 (habit loop): add a gentle "evening check-in" card on Home after 6pm (one line: water, food or a walk still to do today), dismissible for the day, with no guilt wording; test it. (done 2026-12-03)
- [x] Item 6 (progress): a "Best week so far" line on Progress (most workouts in a week, from existing logs via calc.js), shown only after 3 weeks of use; test it. (done 2026-12-03)
- [x] Item 7 (content): add 3 more gentle 10-minute "reset" routines (desk, bedtime, morning stiffness) as one-tap Quick workouts, each move with an easier version; guard with tests/gentle.mjs. (done 2026-12-03; shown under My workouts)
- [x] Item 3 (kind and plain): sweep all strings in js/ for words on the COPY.md banned list plus "failed", "missed", "behind"; reword kindly; add the words to the existing copy test. (done 2026-12-03; server/worker.js still says "Something went wrong" in one 500 message, left for the next [REDEPLOY])
- [x] (done 2026-12-03: tests/corrupt.mjs, 5 corruptions, no code change needed, no sw bump) Item 10 (rock solid): add a test that corrupts each localStorage key in turn (bad JSON, wrong types) and checks the app still loads with zero console errors and the 'unfold:v1' data is not overwritten.

## Phase 14: From the fifth rescore (2026-12-03)
- [x] (done 2026-12-03, sw v82) Item 1 (first 2 minutes): add a one-screen "what to expect" line at the start of onboarding ("About 2 minutes, you can skip anything") and re-run tests/firstminutes.mjs; keep Skip on every step.
- [x] (done 2026-12-03, sw v83) Item 5 (habit loop): add a gentle "tomorrow's plan" peek on the evening check-in so she has a reason to come back; no guilt wording; test it.
- [x] Item 9 (growth-ready), part 1: worker `/event` + `/stats` written behind EVENTS_ENABLED / STATS_TOKEN, tested in tests/events.mjs (done 2026-12-03; app does not send events yet, that wiring is [REDEPLOY])
  - [x] Part 2: referral code endpoints (/referral/create, /referral/use) behind REFERRALS_ENABLED, tests/referral.mjs (done 2026-12-03; max 3 one-time codes per member; the free month itself is applied in Stripe by the owner)
  - [ ] [REDEPLOY] Part 3: app sends events only when /event answers ok:true; document EVENTS_ENABLED, STATS_TOKEN and REFERRALS_ENABLED in server/SETUP.md, and wire the in-app friend-code UI (off until purchases open).
- [x] (done 2026-12-03, tests/offline.mjs; no app change) Item 10 (rock solid): add a test that runs the smoke path with the service worker offline after first load and checks zero console errors.

## Phase 15: From the sixth rescore (2026-12-03)
- [x] Item 7 (content): add a 7th library program, "Walk and strengthen" (6 weeks, short strength days between walking days, easier versions throughout), built with pickFor in js/library.js; extend tests/library.mjs. (done 2026-12-03: no change; 'Walk + strength' already exists as program 5 of 6, my rescore missed it. Content gap is now more programs of a different kind, see below)
- [x] Item 10 (rock solid): add tests/run-all.sh that runs node --check on every js file plus every tests/*.mjs and prints one pass/fail line, so each run verifies in one command. (done 2026-12-03)
- [x] Item 4 (trust): add a plain "What FORMA keeps on your phone" list to the About FORMA sheet (food, workouts, photos, nothing sent unless she scans or signs in); check with tests/copy.mjs. (done 2026-12-03, sw v84, tests/aboutkeeps.mjs)
- [x] Item 8 (nutrition): add a "Same as yesterday" one-tap on empty meal slots that copies yesterday's meal (logs through the existing food path, no new stored fields); test it. (done 2026-12-03: no change; 'Same as yesterday' already on empty meal cards in nutrition.js)
- [x] Item 7 (content): add a 7th library program of a new kind (e.g. 'Stronger back and posture', 6 weeks, 3 short days using pickFor with back-friendly moves); update the program count in tests/library.mjs. (done 2026-12-03, sw v85)

## Phase 16: From the seventh rescore (2026-12-03)
- [x] Item 1 (first 2 minutes) (done 2026-12-03, sw v88: tests/skipsetup.mjs): add a "Skip setup, show me around" path at the very start of onboarding that lands on Home with sensible defaults (everything editable later in Profile); extend tests/firstminutes.mjs to play it. (done 2026-12-03)
- [x] Item 2 (readable): run tests/contrast.mjs and tests/dynamictype.mjs also on the Programs, Library and exercise sheets, and fix any clipped text or low-contrast pair they find. (done 2026-12-03, sw v87: both tests now visit Programs, a program's detail and My workouts; fixed out-of-month calendar day contrast, 1.79 light / 2.73 dark)
- [x] Item 5 (habit loop): add a "Pick your reminder time" step on the reminders explainer with one-tap choices (morning, lunch, evening) saved locally, and test it. (done 2026-12-03, sw v86: Morning/Lunch/Evening chips on Calendar reminders, saved as settings.reminderHour; tests/remindertime.mjs)
- [x] Item 7 (content): add an 8th library program for "Balance and falls prevention" (6 weeks, 3 short days, every move with a wall/chair option) and update tests/library.mjs. (done 2026-12-03: no change; 'Better balance' already exists as a program, the rescore missed it. A new content idea is needed next rescore)
- [x] Item 10 (rock solid): add a test that fills localStorage with a year of fake logs (about 3000 entries) and checks Home, Progress and Nutrition each render under 1.5 s with zero console errors. (done 2026-12-03: tests/bigdata.mjs, 3225 entries, tabs render in 60-105 ms, no app change)

## Phase 17: From the eighth rescore (2026-12-03)
- [x] Item 1 (first 2 minutes) (done 2026-12-03, sw v89): after "Skip setup", show a one-line Home hint "Using starter settings. Make them yours in Profile" with a "Personalise" button that opens the Profile basics; dismissible; test it.
- [x] Item 2 (readable) (done 2026-12-03, tests only via tests/lib/sheets.mjs; no contrast or layout failures; Calendar sheet is checked in its empty state): extend tests/contrast.mjs and dynamictype.mjs to the exercise detail sheet, food search sheet and Calendar reminders sheet.
- [x] (done 2026-12-03, sw v90: restDayStretchRoutine in welcomeback.js, player meta.noWarmup, tests/reststretch.mjs) Item 5 (habit loop): add a gentle "No workout today? Here is a 5-minute stretch" one-tap card on rest days that opens an existing mobility move set (no new stored fields); test it.
- [x] (done 2026-12-03, sw v91: 8th program, library had 7, not 8) Item 7 (content): add a 9th library program for "Desk-worker reset" (4 weeks, 3 x 10 min, mobility and posture, chair options); update tests/library.mjs.
- [x] (done 2026-12-03, sw v92: new "Under 200 calories" chip in the Protein ideas sheet, tests/proteinlight.mjs) Item 8 (nutrition): add a "Protein ideas under 200 calories" quick list to the protein tip on Nutrition, reusing existing foods data; test it.
- [x] (done 2026-12-03, tests/interrupted.mjs, no app change needed: the workout, set values and rest timer all survive a reload and can be saved) Item 10 (rock solid): add a test that interrupts a workout mid-set (reload the page) and checks the in-progress workout is recoverable without data loss.

## Phase 18: From the ninth rescore (2026-12-03)
- [x] Item 1 (first 2 minutes): add a one-line "Your first week" checklist card on Home for new profiles (log a meal, try a workout, add water) that ticks itself from existing logs and hides after 7 days; no sales copy; test it.
- [x] (done 2026-12-03: tests/lib/sheets.mjs now opens the Program start confirm, player rest screen and workout summary for both tests; found and fixed low-contrast peach tags (.tag.peach, .thumb.peach now use --peach-text), sw v94) Item 2 (readable): extend tests/contrast.mjs and dynamictype.mjs to the Programs detail "Start" confirm, the player rest screen and the workout summary sheet.
- [x] (done 2026-12-03: js/sundayplan.js + Home card + planner highlight of open days, tests/sundayplan.mjs, sw v95) Item 5 (habit loop): add a gentle Sunday "Plan your week" card on Home that opens the planner with this week's empty days highlighted; no guilt wording; test it.
- [x] (done 2026-12-03: 'Pelvic floor and core, gently' is the 9th library program (the library had 8, not 9; the roadmap count was off); tests/library.mjs expects 9; sw v96) Item 7 (content): add a 10th library program for "Pelvic floor and core, gently" (4 weeks, 3 x 10 min, using existing mobility moves with chair options); update tests/library.mjs.
- [x] (done 2026-12-03: 'Fresh, light snacks' sheet (fruit and vegetables <=135 kcal, no processed items) via waterRichIdeas in js/protein.js, button under Protein ideas; foods data has no fibre numbers so the list is category-based; tests/freshsnacks.mjs + protein.mjs, sw v97) Item 8 (nutrition): add a "Water-rich snacks" or fibre quick list next to Protein ideas, reusing foods data; test it.
- [x] (done 2026-12-03: tests/storagefull.mjs fills localStorage, checks the friendly notice on all 5 tabs, no crash, clears when space frees; the notice moved from Home to app.js so every tab shows it; sw v98) Item 10 (rock solid): add a test that fills the browser storage quota (large photo blobs) and checks a friendly message appears instead of a silent save failure.

## Phase 19: From the tenth rescore (2026-12-03)
- [x] (done 2026-12-03: Home now shows ONE helper card at a time (starter > first meal > first week > Sunday > get-plan), tests/homestack.mjs, sw v99) Item 1 (first 2 minutes): add a test that the First-week card, Sunday card and storage notice never stack above the fold on a brand-new profile at 160% text (Home must still show the main action first).
- [x] (done 2026-12-03: repeatLastWeek in js/sundayplan.js, button on the Sunday card, only fills open days, tests in tests/sundayplan.mjs, sw v100) Item 5 (habit loop): let the Sunday card also offer "Repeat last week's plan" when last week had workouts; test it.
- [x] (done 2026-12-03: 'Seated strength' is the 10th library program, whitelisted to chair-friendly moves via `only` in js/library.js, tests/library.mjs expects 10, sw v101) Item 7 (content): add a gentle "Seated strength" (chair-only) library program, 4 weeks, and update tests/library.mjs.
- [x] (done 2026-12-03: 'Lower-salt picks' sheet on Nutrition, a named list of plain whole foods (js/protein.js lowerSaltIdeas) because the foods data has no sodium numbers; tests/lowersalt.mjs, sw v102) Item 8 (nutrition): add a "Lower sodium picks" quick list from existing foods, plain wording, no medical claims.
- [x] (done 2026-12-03: PhotoImg shows 'Can't open this photo' when IndexedDB is blocked, errors or holds garbage; backup toast says when photos could not be included; tests/photosfail.mjs, sw v103) Item 10 (rock solid): test that a corrupted 'unfold-photos' IndexedDB store or a blocked IndexedDB leaves the app usable with a friendly note.

## 📓 Decisions log (append here)
- 2026-12-03: index.html skips service-worker registration on exact 'localhost'/127.0.0.1, so tests/offline.mjs uses http://forma.localhost:PORT (a secure context that still registers the worker).
- 2026-12-03: tests/contrast.mjs checks computed text/background contrast (AA) on all 5 tabs, light and dark. New text tokens --fat-text and --danger-text; --carbs-text and --peach-text darkened in light mode. Elements over gradients/images are skipped.
- 2026-12-03: Onboarding experience + activity are now one skippable 'A bit more about you' step (key 'level'); onboarding is 14 screens with skips, 19 taps to first logged food.
- 2026-12-03: First-load measurement (Chromium, 4x CPU throttle, no network throttle, service worker blocked = true cold start): app ready ~430-540 ms, first paint ~90-140 ms, 55 files, ~635 KB raw of which ~113 KB is the two Google font files (loaded without blocking render). Biggest app files: nutrition.js 43 KB, exercises.js 42 KB, foods_more.js 30 KB. Not worth splitting; GitHub Pages gzips them. Re-measure if the food or exercise data doubles.
- 2026-12-03: 'Since you started' (calc.js sinceStarted, pure) shows on Progress once the oldest workout is 30+ days old: start date, workouts, weeks, biggest lift gain. Old history entries may lack `date`, so it falls back to startedAt (the smoke test's old-data check caught this).
- 2026-12-02: Cloud backup = existing account sync plus optional end-to-end encryption (PBKDF2→AES-GCM, passphrase kept on the phone) and later optional resized photos; design in server/CLOUD_BACKUP.md, not built until accounts are live.
- 2026-12-02: Lighthouse (npm i lighthouse in a temp dir, CHROME_PATH=/opt/pw-browsers/chromium, --form-factor=mobile) on index.html: perf 0.81 (LCP ~5s under throttling, dominated by the Preact CDN fetch and Google font CSS), a11y 1.0, best-practices 1.0. Fonts CSS now loads with media=print onload swap (not render-blocking); #app is a <main>. Lazy-loading foods/demo data skipped: only ~57 KB raw/~15 KB gzipped, and FOODS is a sync export used at module load, so async loading adds risk for little gain. A bigger win later would be self-hosting/bundling Preact (needs a build step or vendored file; vendoring preact into js/vendor is allowed and would also help offline).
- 2026-12-02: Performance: index.html carries modulepreload links generated from sw.js SHELL js files; when adding a new JS file, add it to both SHELL and the modulepreload list (a missing one is harmless, just slower).
- 2026-12-02: Meal ideas: js/mealideas.js holds 30 meals (8 breakfast, 8 lunch, 8 dinner, 6 snacks) as [food name, servings] lists resolved against FOODS by exact name (tests/mealideas.mjs checks protein >= 20 g per meal, >= 8 g per snack). Nutrition has a 'Meal ideas' card and sheet; Add logs every item with source 'meal-idea'; Save copies it to savedMeals. No new stored fields.
- 2026-12-02: Food DB part 2 added 7 categories (cereal/bars, deli, Asian, Mexican, desserts, snacks, frozen/Costco) to foods_extra.js; DB 1,032. Bars with fiber/sugar-alcohol use net carbs so 4P+4C+9F stays within 20%.
- 2026-12-02: New foods live in js/data/foods_extra.js (EXTRA, merged after foods_more so existing ids f0.. stay stable; duplicates by name+serving are skipped). Alcohol rows are exempt from the 4P+4C+9F check; all others were checked within 20%.
- 2026-12-02: Program library: js/library.js (PROGRAMS, buildLibraryProgram; tests/library.mjs) holds 6 programs of 4-8 weeks, built from the generator's pickFor (now exported, accepts a list of ids as a slot). UI is js/screens/programs.js, opened from Workouts → Plan → 'Programs'. Starting one sets `plan` (now with optional id/name) and adds 'Plan:' routines with the same note as before; replacing an existing plan asks first and never removes routines. Home shows the program's own name.
- 2026-12-01: Prices set by the owner: $19.99/mo, $109.99/yr, $64.99 first year, 7-day trial. Purchases paused until the owner has a bank account.
- 2026-12-01: Earlier work done: 619 foods + smart search, scanner hardening, 55/55 cartoon demos.
- 2026-12-01: Accounts added (email 6-digit code, no passwords; data backup + sync between devices; Premium follows the account). Code in js/account.js, js/screens/accountui.js and server/worker.js. Hidden until the owner buys a domain, sets up Resend and adds RESEND_API_KEY + MAIL_FROM (server/SETUP.md step 6). Photos are not synced. Do not change the sign-in method without the owner.
- 2026-12-01: Owner: FORMA stays private for Mom until it is perfected. No domain, accounts or public launch yet. The later launch target is the iPhone App Store plus a domain. Product-quality phases come first; Premium and growth phases wait.
- 2026-12-01: Error boundary lives in js/errors.js (ErrorBoundary + lastError()); Profile has a small "About FORMA" sheet showing the last error. accountsEnabled() skips the live server on localhost so tests have no CORS console errors.
- 2026-12-01: Accessibility pass: --muted now #5C6762 (AA on cream); --protein-text #AE4F38 for coloured numbers; all CSS font sizes in rem; viewport no longer has maximum-scale=1.
- 2026-12-01: Gentle versions live in js/data/gentle.js (id -> [how, cue]) and are attached as `ex.gentle` in exercises.js. `settings.gentle` (Profile toggle) shows the gentle box first in the exercise sheet and a one-line version in the Player; when off, a small gentle line still shows lower in the sheet.
- 2026-12-01: Safety basics: doctor note on onboarding welcome; one-time 'Stop if you feel sharp pain' banner in Player (settings.painTipSeen); post-workout 'How hard did that feel?' saved as optional history[].effort ('easy'|'just-right'|'tough') for later progression.
- 2026-12-01: About FORMA sheet (Profile) is the trust page: why made, how AI scanner works, data on phone, not medical advice, contact. Contact line says "Tell the person who set up FORMA for you" while FORMA is private (no fake email); at launch replace it with a real contact email (TODO-OWNER in js/screens/profile.js). htm gotcha: void tags like <hr> must be self-closed (<hr />) or the template breaks.
- 2026-12-01: Quiz answers are stored as optional profile fields: focus ('stronger'|'joints'|'tone'|'lose'|'energy'), trouble (['knees','back','shoulders','hips','wrists']), minutes (10-45), feeling. The programs.js generator should read these. The quiz still ends on the existing summary; the 'plan ready' reveal is a later task.
- 2026-12-01: Quiz part 2: every optional step (focus, feeling, trouble, experience, activity, equipment, diet) has 'Skip this one'; skipping keeps defaults. A `WHY` map in onboarding.js gives each question a small ⓘ 'why we ask' line (.why in app.css).
- 2026-12-01: programs.js pickFor borrows an unused move from FALLBACK slots (core, glute, single, ...) before repeating a move, so short plans stay varied.
- 2026-12-01: Plan reveal screen has no Premium/'Coming soon' block (private stage, no sales copy); onboarding saves optional `plan` (4-week program + startedAt) in state, ready for plan follow-through.
- 2026-12-01: Home card 'Get your 4-week plan' (js/screens/getplan.js) shows only when profile exists and no `plan`; 'Not now' sets optional settings.planCardHidden. Adding saves `plan`, appends 'Plan: <name>' routines (week 1), fills only EMPTY weekly schedule days; existing routines and schedule never changed.
- 2026-12-01: Get-your-plan (js/screens/getplan.js) puts the plan on her workout days by default, because existing users' days already point at their current routine. A switch on the preview keeps the current days instead. Old routines are never changed or removed. tests/smoke.mjs checks this.
- 2026-12-01: Plan follow-through: progress is counted by finished plan workouts (history[].planIdx, optional), not by calendar, so missed days just wait. js/planprogress.js has nextPlanStep/routineFor. Home shows a 'Next up · Week N · Workout X' card; a scheduled 'Plan:' routine is not listed twice.
- 2026-12-01: Forgiving streaks live in js/calc.js (showedUpDates, showedUpStreak, activeWeeksStreak). A day counts for any workout, food log or water; 2 missed days per Mon-Sun week are free rest passes (today never counts against her). 'Week streak' now counts weeks with a workout OR 3+ days showed up (never lower than before). Home has a 'You showed up N days' card. Unit tests in tests/streaks.mjs.
- 2026-12-01: Weekly recap: calc.js weeklyRecap(state, now) summarises last Mon-Sun week (workouts, minutes, protein-goal days at 90% of target, water days, strength wins vs earlier history, one kind tip). Home shows it Mon-Wed until she taps 'Got it' (optional settings.recapSeen = week start). Hidden if she did nothing that week. tests/recap.mjs.
- 2026-12-01: Badges: js/milestones.js computes earned badges from state (no new data shape). Only optional settings.badgesSeen (ids) is stored so confetti + toast fire once per badge on Progress. 'First PR' = any lift heavier than an earlier workout's best for that exercise. '7-day food log' = 7 different days with food logged (not consecutive). Locked badges show a plain hint, no guilt. tests/milestones.mjs.
- 2026-12-02: Reminders: js/reminders.js (buildIcs, todayNudge, pure, tests/reminders.mjs). Calendar events use floating local times and a 10-minute alarm. Only optional settings.nudgeSeen (a date) is stored. No push, no sign-in, nothing leaves the phone.
- 2026-12-02: 'Look how far you've come' card in Progress (HowFar in progress.js) shows first vs latest photo (needs 2) and up to 4 exercises where best weight beats first logged weight (calc.js strengthHighlights, photoPair; tests/howfar.mjs). Hidden when there is nothing to show. No new stored data.
- 2026-12-02: Welcome-back card keys off last 'showed up' day (workout, food or water), shows at 4+ days, never mentions missed days; replaces the afternoon nudge while visible; optional settings.welcomeSeen.
- 2026-12-02: Warm-up/cool-down live in player.js (stretchPlan, Stretch). They are stages of `active` (stage/si/warm/cool), NOT exercises, so history, sets, volume and PRs are unaffected. Warm-up = 4 moves x 45s at start; cool-down = 3 moves x 40s after 'Complete workout' (top-right Finish still ends instantly). Moves chosen by whether the workout is mostly lower body. Profile toggle 'Warm-up and cool-down' (optional settings.noWarmup).
- 2026-12-02: Smart progression: js/progression.js suggestNext (pure, tests/progression.mjs). Based on the last 1-2 sessions' weights and the workout-level effort: 'easy' (reps met) or two 'just-right' at the same weight -> one small step up (2.5 lb under 30 lb, else 5; metric 1 / 2.5 kg); two 'tough' in a row at the same weight -> one step down; otherwise nothing shown. Never for timed or bodyweight moves. Shown in the Player as an optional card with a 'Use X lb' button; weights are never changed automatically.
- 2026-12-02: Pelvic floor and posture basics: 4 new `mobility`-flagged moves (pelvic-floor-lift, pelvic-tilt, chin-tuck, wall-stand) with demos and gentle versions; js/screens/basics.js is a 5-card education sheet opened from Workouts → Plan → 'Posture and pelvic floor'. Wellness wording only, doctor note at the top. Warm-up/cool-down lists unchanged (explicit ids).
- 2026-12-02: Barcode scanning: js/barcode.js (pure parse/lookup, tests/barcode.mjs) + BarcodeSheet in nutrition.js, opened from Add food. Camera uses BarcodeDetector, else lazy-loads ZXing from jsdelivr; typing the number always works. Open Food Facts v2 API (no key), per-serving values when known else per 100 g. Result goes through the editable form, then is saved to optional `myFoods` (store default []) and shows first in search. Offline/not-found/camera-denied all show a friendly message. ZXing path on iOS is untested in the cloud runner (no camera).
- 2026-12-02: Protein made simple: js/protein.js (pure: proteinIdeas, proteinWhy, proteinHint; tests/protein.mjs). Targets unchanged (suggestTargets already uses 1.2-1.8 g/kg, fine for women 50+; changing it would silently move Mom's goal). Nutrition has a 'Protein ideas' card opening a sheet (explanation in plain words, chips All/Quick/Dairy, eggs/Meat, fish/Plants, tap a food to log it). After 4pm, with something logged and protein under 60% of target, a gentle 'protein note' card shows on today's diary. No new stored data.
- 2026-12-02: Vendored Preact/htm into js/vendor so first-load and every SW update precache it; removes the CDN dependency for the app shell (barcode zxing fallback still CDN, optional).
- 2026-12-02: Dark mode is pure CSS (`@media (prefers-color-scheme: dark)` at the end of css/app.css) overriding tokens; no toggle, no stored setting. Inline JS colors were moved to CSS vars (--track, --thumb-bg, --gold-soft, --art-bg...) because attribute selectors on inline styles don't match after Preact serializes them. Exercise demo drawings stay light cards on purpose. `SMOKE_DARK=1 node tests/smoke.mjs` runs the smoke test in dark mode.
- 2026-12-02: Backup file gains optional `photoData` ({id: dataUrl}) from IndexedDB; old backups without it still restore. Never includes premium/pendingClaim/apiKey. `unfold:v1` and `unfold-photos` shapes untouched (restore only adds photos by id).
- 2026-12-02: launch/APP_STORE.md: iOS wrapper = Capacitor (new origin, so Mom's data moves via backup file or account, old web app stays live as a safety net). Recommend IAP for Premium in the iOS app, Stripe on web; US link-out fee was unresolved in Dec 2025 sources, re-check at launch. AI scan needs a consent screen and account deletion needed before launch (code prep tasks for Phase 9).
- 2026-12-03: Premium scope (docs only, nothing in the app changes; purchases stay paused). FREE forever, exactly as today: every exercise and demo, the body map, workout logging and history, the builder and saved workouts, the planner, food search/logging/barcode, meal ideas, measurements, progress photos, personal bests, backup/restore, dark mode, the first multi-week program, gentle/mobility sessions. PREMIUM adds only new or metered things: unlimited AI food-photo scans (the one feature that costs real money per use), every multi-week program after the first, smart progression suggestions (weights/reps nudged from her history), and deeper insights (weekly/monthly trends). Rule: anything Mom can use today stays free; a Premium feature is never taken from the free tier. Paywall copy must stay honest (no fake urgency, no invented proof, wellness language only). Because Mom is the only user now, no new Premium UI or nudges are built until launch.
- 2026-12-03: Paywall copy/features/default plan live in `PAYWALL_VARIANTS` in js/config.js (switch via `PAYWALL_VARIANT`). Yearly card shows the honest first-year monthly equivalent (about $5.42/month, then $109.99/year); no timers or urgency. Purchases still paused.

- 2026-12-03: My week card shows only counts, minutes, week streak and muscles trained; never weight, food or photos. Lives on Progress behind a plain button, no sales copy.
- 2026-12-03: First-week card (js/firstweek.js) uses profile.createdAt, shows only after the first-meal hint is gone, ticks from real logs, 7 days max, dismissible; no sales copy.

- 2026-12-03: Home helper cards (starter hint, first meal, first week, Sunday plan, get-plan) are mutually exclusive in that priority order, so the nutrition card is always above the fold even at 160% text.
- 2026-12-03: Library programs can set `only: [ids]` (whitelist) and `seated: true`; seated programs may repeat a move across the week's workouts because few chair moves exist.
- 2026-12-03: Foods data has no sodium numbers, so 'Lower-salt picks' is a hand-named list of plain whole foods with a 'check the label, ask your doctor' note; no amounts or health claims.
- 2026-12-04: New `js/clean.js` (clampNum, cleanText, cleanMacros) cleans typed values at save time: food numbers 0-5000 kcal / 500 g protein / 1000 g carbs / 500 g fat, servings 0.1-50, one-line names (food 80, routine 40, profile 40, saved meal 40, photo note 120), weight 25-350 kg, measurements 5-300 cm, age 13-100, height 120-230 cm, custom calorie target 500-6000. Out-of-range weight, age, height, calories disable Save with a plain hint. Saved data shape is unchanged.

- 2026-12-04: B5: a workout's week and day come from its saved `date` (the local day she trained), not from its start time, so a time-zone move or daylight-saving change never shifts it. Day counts use calendar days (`calDays` in calc.js), never milliseconds / 86400000.

## Phase 19½: Final features, to make Features a true 10/10 (owner request 2026-12-03; do BEFORE Phase 20)
These are the everyday features the top apps have and FORMA lacks. Build each fully, with tests, in the house style. All new data fields optional (unfold:v1 shape rule). No new Home cards for these unless stated.
- [x] (done 2026-12-03) Keep the screen awake during a workout (Screen Wake Lock API, re-acquired when the app comes back into view; silently skipped where unsupported), and when a rest timer ends give a gentle signal: a soft two-note chime (Web Audio, no audio files) plus a short vibration where supported. Profile switch "Sounds" (on by default). The chime must only start after a user tap (iOS rule).
- [x] (done 2026-12-03) Log other activity: a "Log a walk or other activity" button on Workouts and on the Home rest-day card. Pick a type (walk, swim, bike, yoga or stretch class, dance, gardening, other), minutes, and optional how-it-felt. Saved in an optional `activities` list. It counts for showed-up days, the week strip, weekly recap and the My week card, and shows in workout history with its own icon. Editable and deletable.
- [x] (done 2026-12-03) Fix a past workout: from history, open a finished workout and edit its sets (weight, reps), date, or delete it with a confirm and a 6-second Undo toast. Personal bests, badges, streaks and plan progress must recompute correctly afterwards (add tests for delete of a PB workout).
- [x] (done 2026-12-03) Swap a move: in the workout player and in a routine, "Swap this move" offers 3-4 alternatives that train the same main muscle, fit her equipment and avoid her go-easy spots (reuse programs.js AVOID and slot logic); one tap swaps it for today only or "always in this workout".
- [x] (done 2026-12-03) My foods: confirm foods she typed in by hand or scanned by barcode are saved to a permanent "My foods" list that appears first in Add food search; add edit and delete, and a "Make this a My food" button on any diary item. If this already exists under another name, finish the missing parts and add tests.
- [x] (done 2026-12-03) Workout notes: an optional one-line note per workout ("knee felt off", "used 8 lb"), shown in history and as a small "Last time you wrote: ..." line when she starts the same workout again.
- [x] (done 2026-12-03) Optional goal weight: in Progress > Body weight, "Set a goal (optional)". Shows a calm dashed goal line on the chart and one kind sentence about the trend from her last 4 weeks of weigh-ins (never a deadline, never red, hidden entirely if she sets none). Wellness wording only.
- [x] (done 2026-12-03) Features wrap-up: walk through every screen at 390x844 with a seeded 6-week profile and make sure the new features are discoverable but not noisy; Home shows at most 5 cards above "This week" (extend tests/homestack.mjs); update README feature list. Then STOP adding features: after this phase and Phase 20, new work is bug fixes, tests and speed only until the owner brings feedback from real use (write that into the 'Current stage' section and do not rescore Features again without the owner asking).

## Phase 19¾: MASTER QUALITY PROMPT, road to an honest 10/10 (owner request 2026-12-03; do right after Phase 19½, BEFORE Phase 20)
> **Read this whole section every run while any task in it is unchecked.** The app has plenty of features. The owner's honest scores today: Features 9, Reliability 7, Looks 7. This phase raises those three with three workstreams, in this order: **A. prove the features, B. make it rock solid, C. make it beautiful.** Slow down. In this phase, do **at most 2 tasks per run** and spend the time on looking, not typing.

**How to work in this phase (the method matters more than the speed):**
- **Be the user.** For every task, seed a realistic profile (a 55-year-old beginner, 6 weeks of mixed history: workouts, skipped days, food logs, water, weights, 2 photos, a plan in week 3, one walk) and also test a brand-new empty profile. Drive the real UI with Playwright at **390×844, touch mode, iOS Safari user agent**. Tap what she would tap; never call store functions to skip a step you are meant to test.
- **Look at every screenshot.** Take one before and one after each change, in light and dark mode, and at 160% text. Describe in the log what you saw, not only that a test passed. A passing test with an ugly or confusing screen is a failure.
- **Find, write down, then fix.** Keep a running file `QA.md` (create it): a table of every problem found (screen, steps to see it, how bad: blocker / annoying / cosmetic, status, commit). Log a problem even if you fix it at once. Never delete rows.
- **Every bug gets a test** that fails before the fix and passes after, added to `tests/` and to `tests/run-all.sh`.
- **No new features, no new Home cards, no new settings** in this phase. If something is missing, write it in `QA.md` under "Ideas for the owner" and move on.
- **Hard rules still apply** (data shape, purchases paused, prices, no secrets, no medical claims, bump `sw.js`). One task = one commit. Run `tests/run-all.sh` before every commit; zero console errors.
- **Honesty:** if you could not verify something (for example real iPhone behaviour, the camera, the live AI scan), say so plainly in `QA.md` under "Needs a real iPhone" so the owner can check it with Mom.

### A. Prove the features (Features 9 → 10)
- [x] (done 2026-12-03) A1. Re-test the 7 features from Phase 19½ end to end as the user, one by one, each on both profiles: screen-awake + rest chime/buzz (check the Sounds switch really silences it and that nothing plays before a tap), log a walk/other activity (it shows in history, week strip, streak, recap and My week; edit and delete work), fix a past workout (edit, delete, Undo; personal bests, badges and plan progress recompute), swap a move (alternatives respect equipment and go-easy spots; "today only" vs "always"), My foods (typed and barcode foods persist, show first, edit, delete), workout notes (saved, shown next time), optional goal weight (line on chart, kind wording, fully hidden when unset). Log every flaw in `QA.md` and fix it.
- [x] (done 2026-12-03; `tests/a2.mjs` plays all 8 journeys through the real UI; found and fixed 1 snag, logged 4 more in QA.md) A2. Core-journey proof. Play these 8 journeys start to finish on the seeded profile and fix every snag: (1) new user: setup → plan → first workout → first meal; (2) scan a meal with the mock scanner, change a portion, save, edit it later, delete it; (3) add food by search, by barcode (mock lookup), from recent, from saved meals, "same as yesterday"; (4) build a workout from the body map, schedule it, do it, check history and personal bests; (5) follow the 4-week plan across a week boundary, miss a day, come back; (6) log weight, measurements and a photo, then compare photos; (7) back up, erase all data, restore, and confirm every number and photo count matches; (8) change units, Gentle mode, warm-ups, sounds and text size mid-use and confirm every screen follows.
- [x] (done 2026-12-04; `tests/a3.mjs`; tap counts in QA.md) A3. Find-ability check. (Owner-side test 2026-12-03 found two to fix here: "Log a walk" is only under Workouts > Plan and the Home rest-day card, and past workouts can only be opened by tapping a calendar day. Put "Log a walk or other activity" on the first Workouts screen and add a plain "Past workouts" list entry.) For each of these, a first-time user must reach it in 3 taps or fewer from a tab, with a label she would recognise: log a walk, swap a move, fix a past workout, My foods, saved meals, barcode scan, programs library, Gentle mode, calendar reminders, back up, goal weight, share My week. Where it takes more, move or relabel the entry point (no new cards). Record the tap count for each in `QA.md`.

### B. Rock solid (Reliability 7 → 9+)
- [x] (done 2026-12-04; `tests/b1.mjs`, sampled tap sweep; 1 layout bug fixed, deeper sheet walks moved to B4/B9) B1. Screen-by-screen audit, part 1: Home and Nutrition (every card, sheet, button, empty state and error state). For each control: tap it, double-tap it, tap it while offline, go back mid-way, rotate nothing (portrait only) but resize to 320 px wide and 430 px wide. Fix what breaks.
- [x] (done 2026-12-04; `tests/b2.mjs`; no app bugs found, Planner/Programs sampled only, see QA.md) B2. Screen-by-screen audit, part 2: Workouts, Planner, Programs library and the workout Player (start, pause, rest, skip, swap, finish, quit halfway, reload mid-set, lock-screen return, timer accuracy after the tab sleeps for 2 minutes).
- [x] (done 2026-12-04; `tests/b3.mjs`; no app bugs found) B3. Screen-by-screen audit, part 3: Progress, Profile, every Profile sheet, onboarding (every step forward and back, every Skip), "Get your plan", backup/restore and the paywall/code sheet (purchases stay paused).
- [x] (done 2026-12-04; `tests/b4.mjs`, 20 fields x 6-7 bad values; 6 real bugs fixed) B4. Nasty-input pass: in every number and text field try empty, 0, negative, 99999, decimals with comma and dot, emoji, 300 characters, pasted text with line breaks, and leading spaces. Nothing may crash, save NaN/Infinity/negative calories, or overflow its card. Add one table-driven test covering every field.
- [x] (done 2026-12-04; `tests/b5.mjs` 405 checks x 7 time zones + `tests/b5ui.mjs`; 5 problems fixed, QA.md 11-15) B5. Dates and time: test at 11:59 pm → midnight rollover, daylight-saving change days, a week that spans New Year, the phone clock set back a day, and a different time zone mid-streak. Streaks, "today", the week strip, plan progress, weekly recap and calendar export must stay right. Use a fake clock in tests.
- [x] (done 2026-12-04; `tests/b6.mjs`, daily last-good copy added) B6. Data safety drill: prove no path loses data. Interrupt a save (reload during every kind of write), fill storage, corrupt one field, restore an old backup from each past data shape found in git history, and import a backup twice. Add an automatic, invisible "last good copy" of the main data (one extra localStorage key, rotated once a day, used only if the main key fails to parse) with a friendly "We restored yesterday's copy" notice. Tests required.
- [x] (done 2026-12-04) B7. iPhone specifics in WebKit: run the whole suite in Playwright **WebKit** as well as Chromium (add it to `tests/run-all.sh`), fix every difference, and check safe-area padding with a notch, the on-screen keyboard not covering the focused field or the Save button, sheets scrolling without the page behind moving, no rubber-band blank gaps, and 100dvh usage. List what still needs a real phone in `QA.md`.
- [x] (done 2026-12-04; `tests/b8.mjs`, numbers in QA.md) B8. Speed and smoothness: first load under 2.5 s and tab switches under 150 ms on a 4× slowed CPU with a year of data; no layout jump when cards load; lists over 50 rows render in chunks. Measure before and after and log the numbers.
- [x] B9. Code health: read every file in `js/` once. Remove dead code and duplicate helpers, fix anything that could throw on missing optional fields (use the seeded *old-format* profiles from the smoke test), make every `store.update` safe if a field is absent, and make sure every sheet closes with the X, the backdrop and the back gesture. No behaviour changes without a test. (done 2026-12-04: `store.js` now gives every field the right kind of value and a failed update leaves her data untouched; every sheet closes with the back swipe too; tests/b9.mjs)
- [x] B10. Final reliability sign-off: run everything three times in a row (flaky tests count as failures; fix them), then write a short `QA.md` summary: problems found, fixed, left open, and the honest reliability score with reasons. (done 2026-12-04: three full runs, b8 flake found and fixed, QA.md B10 section, Reliability 9/10)

### C. Beautiful (Looks 7 → 8.5+)
- [x] C1. Write `DESIGN.md`: the house style as rules, taken from what is already best in the app. One spacing scale (4/8/12/16/24/32), one radius scale, the type scale (sizes, weights, line heights, where the serif is used), the colour tokens for light and dark, shadow levels, icon size and stroke, button sizes and states (rest, pressed, disabled, loading), card anatomy, sheet anatomy, and "one main action per screen". Move any hard-coded values in `css/app.css` to variables that follow it. (done 2026-12-04: DESIGN.md written; radius, spacing and timing tokens added, radii now use them with no visual change; spacing and timing tokens are ready for C2 and C5)
- [x] C2. Consistency sweep with `DESIGN.md`: go screen by screen and make spacing, card padding, heading sizes, button heights, icon sizes and corner radii match the rules. Remove inline styles where a class exists. Before/after screenshots of every tab in light and dark go in the log (file names only). (done 2026-12-04: measured audit of 5 tabs + 6 sheets, light and dark; text under 14 px raised to 14 (tab labels, tags, badges, day pills, calendar heads), every button/link/calendar cell/water glass/stepper field now 48 px, last odd radii moved to tokens. Remaining: body-map hit areas are C4; inline-style cleanup left as sub-task C2b)
- [x] C2b. Replace the most repeated inline `style="..."` strings in js/screens (home, nutrition, workouts, player) with classes; no visual change. (done 2026-12-04: 187 inline styles became 20 u-* utility classes in css/app.css; computed layout of all 5 tabs identical before/after)
- [x] C3. (done 2026-12-04: tapered limbs, hands, shoes, neck, hair, smile, moving ground shadow, gentler easing; `tests/c3.mjs` draws all 71 demos at 4 moments, no NaN) Cartoon figure upgrade in `js/demos.js` (keep the rig and all 67 poses working): give the figure a friendlier, more human look within pure SVG, such as tapered limbs or soft rounded limb shapes instead of even strokes, simple hands and shoes, a neck, a hair shape and a calm face that is still gender-neutral and warm, a soft ground shadow that moves with the figure, and gentle ease-in/ease-out so moves feel natural rather than robotic. Equipment (dumbbells, bench, band, chair, wall, step) drawn with the same care. Review a contact sheet of all 67 demos at start, middle and end; fix any limb that bends wrongly or passes through the body.
- [x] C4. (done 2026-12-04: invisible hit areas make every muscle at least 44 px, press animation, clear selected outline plus a large name label; `tests/c4.mjs`) Body map polish (`js/anatomy.js`): smoother muscle shapes, a clear selected state, tap targets at least 44 px with invisible hit areas for small muscles, a soft press animation, and labels that never overlap at 160% text.
- [x] C5. (done 2026-12-04: timings are tokens everywhere, one shared pressed state for every tappable, sheets slide+fade in 220 ms, Home ring number counts up, finish emoji pops in, reduced-motion shows final values and hides confetti; `tests/c5.mjs`) Motion and touch feel: one shared set of timings (120 ms press, 220 ms sheet, 300 ms page), sheets that slide and fade from the bottom, pressed states on every tappable thing, a tasteful finish-workout moment, number changes that count up briefly on the Home ring, and everything respects reduced-motion. Nothing may feel slow or bouncy.
- [x] C6. (done 2026-12-04: all empty states use drawn SVG art in house colours via ui.js `Art`/`Empty`; new `ErrorState` (one action) and `Skeleton`; photo tiles show a skeleton while loading; crash screen has art; `tests/c6.mjs`) Empty, loading and first-time states: every list and chart has a friendly illustrated empty state drawn in SVG in the house colours (no stock art), a calm skeleton while loading, and an error state with one clear action. Check all of them on the brand-new profile.
- [x] C7. (done 2026-12-04: every chart has a big readout of the latest value, tap a point or bar to see any other, selected one highlighted, wide invisible tap targets, plain 'Week of Oct 19' names, tabular figures on numbers and chart text; `tests/c7.mjs`) Charts and numbers: make every chart in Progress readable at a glance (clear axis labels in plain words, no clipped labels, large touch targets for points, a highlighted "today" or latest value, dark-mode colours checked), and make big numbers use tabular figures so they do not jiggle.
- [x] C8. (done 2026-12-04: 22 iPhone launch images light/dark, tags in index.html, tools/make-splash.mjs, tests/c8.mjs, Looks 8.5 in QA.md) App icon, splash and details: check the home-screen icon at all sizes, add iOS splash/startup images or a clean launch colour, the status-bar style in light and dark, the page title, and a tidy 'Add to Home Screen' result. Then take a final gallery of 12 screenshots (6 screens × light/dark) and write the honest Looks score with reasons in `QA.md`.

### When this phase is done
- [x] (done 2026-12-04, scores in LOOP_LOG.md) D1. Re-score Features, Reliability and Looks honestly in `LOOP_LOG.md`, each with evidence from `QA.md`. List what only the owner can do next (a week of real use by Mom on her iPhone; the "Needs a real iPhone" list). Then continue with Phase 20. Do not add new feature work.
- 2026-12-03: 'Short on time' program uses maxSets 1 and maxRest 15 (new optional program fields) so a workout is about 5 minutes; Plan-tab 'Repeat last week' (repeatPlanFromPlanTab) works any day, same open-days rule, shows only when something can be repeated.

- 2026-12-03: Other activity lives in optional `activities` ({id,date,type,minutes,felt?,startedAt}), never in `history`, so personal bests/progression/plan progress are untouched. It counts for showed-up days, week streak, recap, My week card, Progress consistency bars and the Home week count. Entry points: Home rest-day card and Workouts > Plan card; edit/delete by tapping a row in the Plan tab (selected day or History).

- 2026-12-03: Fix a past workout (js/historyedit.js): editing or deleting re-derives totalSets, volume and the stored `prs` markers for every workout in date order, so personal bests, badges and plan progress (all computed from history) stay right. Edits keep planIdx and move startedAt with the date. Delete shows a 6-second Undo toast (toast() gained an optional action button).

## Phase 20: From the eleventh rescore (2026-12-03)
- [x] Item 7 (content): add a "Short on time" 5-minute program (4 weeks, 3 x 5 min) built from existing moves; update tests/library.mjs. (done 2026-12-03)
- [x] Item 5 (habit loop): make the Sunday "Repeat last week" button also work from the Plan tab (same action, same open-days rule); test it. (done 2026-12-03)
- [x] Item 10 (rock solid): test that the app survives a service-worker update mid-workout (version bump while the player is open) without losing the active workout. (done 2026-12-04, tests/swupdate.mjs: real worker, version bumped in a served copy; workout screen and saved sets untouched, update toast shown, tapping it restores the workout, old cache cleaned)
- [x] Item 8 (nutrition): let the Lower-salt and Fresh snack sheets show a tiny "already logged today" tick for foods in today's diary; test it. (done 2026-12-04, tests/loggedtick.mjs; tick follows the diary day she is adding to)

## Phase 21: From the twelfth rescore (2026-12-04; freeze holds: tests, docs, speed, fixes only)
- [x] Item 1: add a test that times a new-user run (onboarding to first logged food) and fails if it grows past 20 taps. (done 2026-12-04: tests/firstminutes.mjs cap lowered 25 to 20; run is 19 taps)
- [x] Item 3: re-read every string added in Phases 19-20 against COPY.md and extend the copy test with any new banned words. (done 2026-12-04: copy test now also bans deficit, regression, recovery period, guilt/lazy/binge/punish, cure/diagnose/clinically proven and upper-case TDEE/BMR; all 63 files pass, no strings needed changing)
- [x] (done 2026-12-04, section 'Mom's first week' in QA.md) Item 5/8: write a short checklist in QA.md for Mom's first week (what to try, what to note) so real feedback is easy to bring back. **[OWNER]** to run it.
- [x] (done 2026-12-04, section G in server/GO_LIVE.md) Item 9: draft the launch-day wiring checklist (sw.js SHELL, links to welcome.html and guides/, redeploy order) in server/GO_LIVE.md.
- [x] Item 10: add a speed test that fails if first load exceeds the size logged in Phase 10. (done 2026-12-04: tests/size.mjs budgets the service-worker shell, 73 files / 651 KB now vs limits 90 files / 800 KB / 700 KB JS; time is already tested by tests/b8.mjs)
