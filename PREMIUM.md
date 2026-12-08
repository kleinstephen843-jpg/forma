# PREMIUM.md: is Kindstart Premium worth paying for? (Phase 24 W1, written 2026-12-06)

Prices of Kindstart itself live only in `js/config.js` and are not repeated here. Purchases stay paused.

## 1. What a member gets today vs free (honest)
| | Free | Premium |
|---|---|---|
| Food diary, 1,000+ foods, My foods, saved meals, barcode scan, meal ideas with how-to recipes, water, weight and measurements | yes | yes |
| Workouts, 71 demo moves, programs, routines, rest timer, progress, badges, daily streak (coming), weekly recap, reminders | yes | yes |
| Email account, backup and sync between phones | yes | yes |
| **AI meal photo scan** (photo to estimated foods you edit before saving, up to 20 a day) | no | **yes** |
| Anything else | | nothing yet |

**Honest verdict:** today Premium is one feature. A stranger comparing it with the free app would not see why to pay. That is the gap Phase 24 closes, without moving any free feature behind a paywall.

## 2. What comparable apps charge (official pages, read 2026-12-06)
| App | Price (US) | What the page says it adds | Source |
|---|---|---|---|
| MyFitnessPal Premium | $19.99/month or $79.99/year | barcode and meal scan, voice log, custom macro goals, ad-free, intermittent fasting, food insights | https://www.myfitnesspal.com/premium |
| Cronometer Gold | $10.99/month, or $59.99 billed yearly ($4.99/month) | photo log, voice log, recipe importer, fasting timer, nutrition scores, custom charts, PDF reports, "Crono Coach" | https://cronometer.com/gold/ |
| Apple Fitness+ | $9.99/month or $79.99/year (first month free) | guided workout videos | https://www.apple.com/apple-fitness-plus/ |
| Noom | $29 first month, then $39/month with a 12-month commitment (page also shows medication offers) | a coaching programme | https://www.noom.com/ |
Not confirmed: Lose It (page not readable from here), Fitbod (blocked, 403). Do not quote them.
**Read-across:** the nutrition-tracker field charges roughly $5 to $11 a month (billed yearly or monthly) and sells **voice/photo logging, insights and fewer ads**. Kindstart has no ads. Voice and photo logging are exactly the things worth building (W3, scan already built), plus a coach that talks like a person (W2).

## 3. The Premium list for Kindstart (6 to 8 things a woman of 45-60 who wants simple and kind would pay for)
| # | Premium thing | Status | Task |
|---|---|---|---|
| 1 | Snap a photo of a meal and get an estimate | **exists** | built |
| 2 | **Ask Kindstart**: a kind coach chat that knows her goals, go-easy spots and recent workouts, links to the exact move or recipe | build | W2 |
| 3 | **Describe it and it is logged** ("two eggs, toast and a coffee") | build | W3 |
| 4 | **Scan a nutrition label** straight into My foods | build | W4 |
| 5 | **Your week, written for you**: warm, specific recap sentences and one tweak she can accept | build | W5 |
| 6 | **A plan that adapts** after "How hard did that feel?" with a one-line reason | build | W6 |
| 7 | **What can I make?** from what is in her kitchen | build | W7 |
| 8 | A calm "Your Premium" page (what she used, next bill date, two-tap cancel) | build | W8 |
Free stays free: nothing in sections 1 to 2 moves behind the paywall. Free users see at most one gentle mention a day, with "Not now"; Mom and anyone with a free code never see an upgrade prompt.

## 4. Cost budget per member
Rule from the roadmap: a paying member must not cost more than about **$2.50 a month** in AI. The real model, token caps and per-use cost go in `server/AI_COSTS.md` (W9) after the model prices are read from Anthropic's pricing page on the day each feature is built. Until then the worker's existing caps apply (`DAILY_SCANS_PER_USER` 20, `DAILY_SCANS_TOTAL` 400 a day). Payment fees (Stripe, or Apple's share if the iPhone app sells it) come on top; see `launch/IOS_PUBLISHING.md`.

## 5. Paywall wording check
One list, `PREMIUM_INCLUDED` and `PREMIUM_BILLING` in `js/config.js`, feeds the paywall, the offer after "your plan" and the member's "Your Premium" page, so they cannot disagree (`tests/premiumsame.mjs`). Lines: scan a meal, describe it or read a label; Ask Kindstart; your week in words (Monday note and the plan that adjusts, with Undo); What can I make? (ticked foods or a fridge photo); cancel anytime in two taps; a reminder before a charge if you start with a code. All of them exist today. Add a line only after the feature works.
