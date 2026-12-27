# Kindstart for everyone: road to 10/10 for five kinds of people

Draft written 2026-12-27 after walking through the live app at phone size (setup as a 16-year-old lifter, the plan it built, the workout player) and reading the exercise library, the progression code and FEATURES.md.

**Status: proposal only.** Nothing here is in ROADMAP.md yet, so the cloud loop (Lane A) and Nick's Claude (Lane B) will not build it until the owner says so.

---

## The five people

| # | Who | What "10/10" means to them | Today |
|---|---|---|---|
| 1 | **Mom / the 44-year-old beginner** ("no idea what she's doing") | Never feels lost or judged, sees herself getting stronger, keeps going | 9 |
| 2 | **18-year-old guy who wants to lock in but keeps falling off** | Something that pulls him back every day and makes him feel he's winning | 5 |
| 3 | **16-year-old chasing a "Greek god" physique to become a gym influencer** | A serious lifting plan, visible gains, content he can post, and safety for a minor | 3 |
| 4 | **40-year-old woman bodybuilder prepping for a show** | Exact macros by day type, prep phases, peak week, check-ins for her coach | 4 |
| 5 | **Me / Claude, as a reviewer of the whole product** | Delivers real results, feels made for you, works every day, worth paying for | 7 |

## What I found (the honest version)

**Strong already**
- The set logger is a real gym tracker: weight, reps, sets, rest timer, add or remove sets, swap a move, and a next-weight suggestion based on what you logged and how it felt (`js/progression.js`).
- Setup asks good questions and builds a real 4-day upper/lower plan for someone who picks "Build muscle", "Experienced" and "A full gym".
- Food side is broad: macros, barcode scanning, 1,000+ foods, 201 meal ideas with real recipes, cook mode, a week planner and shopping list.
- Private, works offline, light and dark mode, big text supported. Very polished.

**Holding it back**
- **One voice for everyone.** A 16-year-old male who says he's "Experienced" and "Ready to go" still gets "A gentle 4-week start", a warm-up that says "with a counter nearby if you like", and women's emoji (🧍‍♀️ 🚶‍♀️) in setup.
- **Small, home-leaning library.** 63 main exercises. No barbell back squat, bench press, deadlift, overhead press, pull-ups (only assisted), dips or cable fly. Workouts top out at 45 minutes and 5 moves.
- **No "proof it's working" screen.** There are personal bests, but no strength-over-time charts, no total weight lifted per muscle per week, no then-and-now photo comparison. People stay when they can see progress.
- **No pull to come back** for the inconsistent: no notifications (PWA), no friends, no challenges, no streak freeze.
- **No age guardrails.** Age 16 is accepted with no change to targets, wording or AI features.
- **Premium (AI meal scan, Ask Kindstart, adjusting plan) is built but switched off**, and purchases are paused.
- **The improvement loop is stuck polishing.** Nick's Claude has done 47 passes, almost all about keeping words from wrapping onto a new line. The main roadmap has sat at 322 of 332 for weeks, waiting on Stripe. Most of the gains left are in this file, not in more line-break fixes.

---

## The big idea: one app, four "tracks"

Making one screen perfect for a teen bulker and a nervous beginner at the same time is not possible. Instead, keep one engine (logger, food diary, progress, account) and let setup put each person on a **track** that changes the plans, the words, the look and the defaults.

| Track | For | Voice | Look |
|---|---|---|---|
| **Gentle** (today's app) | Mom, beginners, joints, 45+ | Calm, kind, "it all counts" | Light grey and white, orange buttons |
| **Lock In** | Inconsistent people who want a habit | Short, upbeat, "show up today" | Orange-forward |
| **Lift** | Muscle and strength, gym regulars, teens (with guardrails) | Direct, numbers-first, PRs | Black and gold |
| **Prep** | Competitors and coached athletes | Precise, no fluff | Clean grey, data-dense |

Tracks can be switched any time in Profile. Nothing a person logged is ever lost when they switch.

---

## Phase E0: Tracks and safety (do first; everything else hangs off this)

- [ ] E0.1 Setup asks "What brings you here?" early, and maps answers (goal, experience, "how you feel about exercise") to a track, shown with one line and a "Change" link.
- [ ] E0.2 A `track` field in the profile drives: plan builder, warm-up wording, max session length, number of moves, default rest, and copy tone.
- [ ] E0.3 Emoji and drawings follow the sex chosen in setup (no 🧍‍♀️ for a man), or use neutral ones.
- [ ] E0.4 **Under-18 guardrails** (age < 18 in setup):
  - no calorie target below maintenance unless a parent/doctor note box is ticked; "lean bulk" and "maintain" only by default
  - no "lose weight" pace faster than gentle
  - AI never comments on body shape or weight from photos
  - a short "growing bodies need fuel and sleep" card and a link to talk to a parent or doctor
  - progress photos stay private by default and are never shared in "Share my week"
- [ ] E0.5 Under 13: block sign-up (App Store and COPPA), with a kind message.
- [ ] E0.6 Tests: each track produces the right plan, words and limits; under-18 rules can't be bypassed through Profile → Adjust.

## Phase E1: Lift track content (the 16- and 18-year-old, and the bodybuilder's training)

- [ ] E1.1 Grow the library from 63 to about 150 moves, with cartoon demos and the same how-to / form-tips / easier / harder fields: barbell back squat, front squat, bench press, incline bench, deadlift, sumo deadlift, overhead press, barbell row, pull-ups, chin-ups, dips, cable fly, cable lateral raise, hack squat, Bulgarian split squat, hip thrust (barbell), leg press variations, preacher curl, skull crushers, EZ-bar curl, T-bar row, chest-supported row, pec deck, seated calf raise, ab wheel, hanging leg raise, and more.
- [ ] E1.2 Proper programs for Lift: Full Body 3×, Upper/Lower 4×, Push/Pull/Legs 6×, PHUL, a classic "Bro split" 5×, Beginner Linear (5×5 style), and a Glute-focused split. 8–12 weeks each with a deload week.
- [ ] E1.3 Sessions up to 90 minutes and 8+ moves on Lift; warm-up sets (e.g. 50% × 8, 70% × 5) suggested before the first heavy move.
- [ ] E1.4 Supersets and drop sets in the builder and player.
- [ ] E1.5 RPE / reps-in-reserve as an optional field on each set (Lift and Prep only), feeding `suggestNext`.
- [ ] E1.6 Plate calculator ("what goes on each side of the bar") and estimated one-rep max on every lift.
- [ ] E1.7 Total weight lifted per muscle per week, with a simple "under / on target / over" bar per muscle.
- [ ] E1.8 Previous session shown beside each set ("Last time: 135 × 8") so beating it is the obvious goal.

## Phase E2: Lock In track (the inconsistent 18-year-old)

- [ ] E2.1 Daily "minimum workout": a 10–15 minute version of today's session, one tap, so a bad day still counts.
- [ ] E2.2 Streak freeze: earn one free missed day per week of showing up; the streak never resets because of one slip.
- [ ] E2.3 Reminders that actually arrive: web push on the PWA now, native notifications in the iPhone app; time picked in setup; never more than one a day; easy off switch.
- [ ] E2.4 Levels and XP (optional, Lock In and Lift only): points for workouts, meals logged and PRs; a level-up moment with a big celebration screen.
- [ ] E2.5 Weekly challenges ("3 workouts + 5 days of protein goal") with a badge.
- [ ] E2.6 Friend codes (when accounts are on): see a friend's streak and workout count only, cheer them with one tap. No feeds, no comments, no strangers.

## Phase E3: Physique and content (the 16-year-old influencer)

- [ ] E3.1 Progress photo guide: same pose, same spot, a ghost outline of the last photo; side-by-side and slider "then vs now".
- [ ] E3.2 Measurements made easy for men too (chest, arms, waist, thighs), with a chart.
- [ ] E3.3 Shareable workout cards in the Lift look: lifts, PRs, total volume, time, a clean template he'd actually post. Never shows weight, food or photos unless he picks them (and never photos for under-18s).
- [ ] E3.4 "Filming mode" in the player: big rest timer and set counter that look good on screen.
- [ ] E3.5 A sleep and recovery check-in (hours slept, soreness 1–5) that the plan uses to suggest a lighter day.

## Phase E4: Prep track (the 40-year-old bodybuilder)

- [ ] E4.1 Show date and countdown; prep phases: off-season, prep, peak week, show day, reverse diet; each phase changes targets and the Home card.
- [ ] E4.2 Macros by day type: high, low and refeed days, set by her or her coach, shown on Home for today.
- [ ] E4.3 Exact logging: grams by default, a "weighed" flag, brand foods from the barcode database with the label values (not typical averages), quick re-log of yesterday's exact meals.
- [ ] E4.4 Daily weigh-in with a 7-day average line (the number that matters in prep).
- [ ] E4.5 Cardio and steps: minutes of LISS/HIIT and daily steps (Apple Health / Google Fit when native).
- [ ] E4.6 Water, sodium and supplement checklist (her own list, her own amounts).
- [ ] E4.7 Weekly coach check-in: one export (PDF and CSV) with weight average, macros hit, training volume, cardio, photos and her notes.
- [ ] E4.8 Posing practice timer: rounds of mandatory poses with hold and rest times.
- [ ] E4.9 Safety: plain notes that extreme dehydration or very low intake is dangerous, and to work with a coach or doctor; the app never suggests cutting water.

## Phase E5: Gentle track to a true 10 (Mom and the 44-year-old)

- [ ] E5.1 Replace "Watch a real-person video" YouTube searches with one chosen, checked video per exercise (like the recipe videos).
- [ ] E5.2 A first-30-days journey: one small thing a day, with a "why this matters" line.
- [ ] E5.3 Open Premium's Ask Kindstart (when purchases open) so she can ask "is this supposed to hurt?" at 9 PM.
- [ ] E5.4 Confidence check-in each week ("How capable do you feel?") charted over time, so she sees she's growing even when the scale doesn't move.

## Phase E6: Fulfillment for every track ("proof it's working")

- [ ] E6.1 A **Your Results** screen, tuned per track:
  - Gentle: workouts done, weeks in a row, confidence trend, "you can now do 12 push-ups against the counter, up from 5"
  - Lock In: streak, level, longest run, best week
  - Lift: strength charts per lift, estimated 1RM trend, total volume, PR list, photo then/now
  - Prep: weekly weight average, macro adherence %, phase progress, days to show
- [ ] E6.2 A monthly recap story (5–6 cards) with the biggest wins, shareable on the person's terms.
- [ ] E6.3 PR and milestone moments that feel big: full-screen celebration, sound (if on), and a note added to the history.
- [ ] E6.4 A "4 weeks ago vs now" card on Home once a month.

## Phase E7: Look and voice per track

- [ ] E7.1 A look per track using ONLY the owner palette (black, grey, white, gold, orange): e.g. Gentle light and airy, Lock In orange-forward, Lift black and gold, Prep clean grey. All pass contrast, big-text and `tests/palette.mjs` checks.
- [ ] E7.2 A copy deck per track in COPY.md; every screen pulls words from the track's voice.
- [ ] E7.3 Program names that fit the track (no "Strong at 50" on Lift; no "PPL" jargon on Gentle without an ⓘ).

## Phase E8: Platform (needed for most tracks to work well)

- [ ] E8.1 Native iPhone app (January, when the MacBook arrives), with notifications and Apple Health.
- [ ] E8.2 Accounts and sync on (so photos, history and friends survive a new phone).
- [ ] E8.3 Purchases open, one subscription unlocks Premium on every track. Prices stay in `js/config.js` and only the owner changes them.
- [ ] E8.4 Google Fit / Health Connect for Android when there's an Android build.

## Phase E9: Prove it with real people (how we know it's 10/10)

- [ ] E9.1 Find 1–3 real people for each persona (for the 16-year-old, only with a parent's OK). Give them two weeks.
- [ ] E9.2 After two weeks, each rates the app 1–10 and answers "would you be upset if it disappeared?"
- [ ] E9.3 10/10 means: every persona averages 9+ **and** at least half are still using it in week 4.
- [ ] E9.4 Anything that scores under 9 becomes the next phase.

---

## Order and effort

1. **E0** Tracks and safety (small, unlocks everything)
2. **E1** Lift content (biggest single jump: lifts the 16-year-old, 18-year-old and bodybuilder)
3. **E6** Results screen (makes every track feel fulfilling)
4. **E2** Lock In habit tools
5. **E4** Prep track
6. **E3** Physique and content
7. **E5** Gentle polish
8. **E7** Looks per track
9. **E8** Platform (runs alongside from January)
10. **E9** Real-people test (start as soon as E0–E2 are in)

**Expected scores after E0–E6:** Beginner 10, Lock In 8–9, Lift 8–9, Prep 8, overall 9. The last points need native notifications, accounts, open Premium and real testers (E8–E9).

## Things to decide before building

- **The name.** "Kindstart" is perfect for Gentle and fine for Lock In, but a 16-year-old lifter may not want it on his home screen. Options: keep it (the Lift track's look carries it), or give Lift its own sub-brand inside the app.
- **Who it's for first.** The main roadmap says "private, for Mom" and targets women 45–60. Opening to teens and competitors changes the App Store age rating, marketing and support.
- **Lane B.** Pause Nick's line-break polish passes and point Lane B at E1 (exercise content and demos), where the value is now.
