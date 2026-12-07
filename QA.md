# QA log (Phase 19¾). Never delete rows.

Method: seeded 6-week profile (`tests/lib/seed.mjs`: 55-year-old beginner, 14 workouts, weigh-ins, food logs, a walk) and a brand-new empty profile, driven through the real UI at 390x844, touch, iPhone user agent (Chromium).

## Problems found
| # | Screen | Steps to see it | How bad | Status | Commit |
|---|--------|-----------------|---------|--------|--------|
| 1 | Profile | Open Profile when `profile.diet` is stored as text (not a list), e.g. from an odd import | blocker (crash screen "FORMA needs a quick reload") | fixed, test `tests/a1.mjs` section 5 | A1 commit |
| 2 | Any (toast) | Save a walk or earn badges: the dark toast sits over cards and the tab bar area, covering text (Home "Scan a meal", Progress "Since you started") | cosmetic | fixed 2026-12-06 (LB1): the message now sits at the top of the screen and taps pass through it; `tests/lb1.mjs` | LB1 commit |
| 3 | Home | New profile: "Scan a meal" and "Log weight" cards squeeze their text to 3 lines at 390 px | cosmetic | fixed by row 10's change (icon above text at 360-430 px); checked 2026-12-06 and now tested in `tests/lb1.mjs` | LB1 commit |
| 4 | Home | New profile with nothing eaten: protein "0g" is drawn in red/rust, which reads as a scolding | cosmetic | fixed 2026-12-06 (LB1): a zero is plain ink, a real number keeps the protein colour, `tests/lb1.mjs` | LB1 row 4 commit |
| 5 | Nutrition > edit a logged food | Log 2 foods in a meal, tap the first, change calories, Save | annoying (the edited food jumped to the bottom of its meal) | fixed, `tests/a2.mjs` journey 2 failed before | A2 commit |
| 6 | Welcome screen after Erase all data / new phone | Erase all data, or open the app on a new phone | annoying (no "Restore from a backup" on the first screen; she must finish setup, then Profile > Back up & restore. It works, but the backup text promises "a new phone never means starting over") | fixed 2026-12-06: 'I already have an account' on the first screen restores everything (tests/signinui.mjs) | |
| 7 | Nutrition ring at 160% text | Set text to 160%, open Nutrition | cosmetic ("1,260 remaining" is wider than the ring and touches its stroke) | fixed 2026-12-06 (LB1): the words inside a ring stop growing at the size that fits the ring; `tests/lb1.mjs` | LB1 commit |
| 8 | Toast after Erase all data | Back up, then Erase: "Backup saved" toast sits on the main button of the Welcome screen | cosmetic (same toast issue as #2) | fixed 2026-12-06 with row 2 (message at the top); `tests/lb1.mjs` | LB1 commit |
| 10 | Home at 320 px wide | Open Home on a 320 px phone | annoying ("Scan a meal" / "Log weight" cards wrapped one word per line and were cut off) | fixed: stacked at <360 px, icon above text at 360-430 px (also fixes #3); screenshots reviewed at 320 and 390 | B1 commit |
| 9 | Progress photos | Add 2 photos | annoying: the roadmap's "compare photos" has no side-by-side view; photos open one at a time | fixed earlier (2026-12-02): Progress has a side-by-side first vs latest compare; row was stale | |
| 10 | Nutrition | Water glasses were 30x40 px; the "Today" date button and "Save as a meal" link were under 48 px tall | annoying | fixed, `tests/b1targets.mjs` | B1 follow-up |
| 11 | Week card / "My week" count | Train Sunday 23:30 in a week that has a daylight-saving change (or after a time-zone move) | annoying: the week window was 7 x 24 hours from Monday, so on the fall-back week Sunday 23:30 was left out and on the spring-forward week Monday 00:30 was counted twice | fixed (weeks use calendar days and each workout's stored date), `tests/b5.mjs` | B5 commit |
| 12 | Milestones ("30 days with FORMA") | First entry 29 calendar days ago with a clock change in between | cosmetic: badge came a day late (23-hour day rounded down) | fixed (calendar-day count), `tests/b5.mjs` | B5 commit |
| 13 | Week counts and "best week" after moving time zone | Train in Auckland, fly to Los Angeles | annoying: the first workout of the week landed in the previous week (counted by start time, not by its saved day) | fixed (Home week count, Progress 8-week bars, best week, week streaks and "repeat last week" all use the saved day), `tests/b5.mjs` | B5 commit |
| 14 | Welcome back / days away | Phone clock set back a day or more | annoying: "-2 days away" internally | fixed (never below 0), `tests/b5.mjs` | B5 commit |
| 15 | Diary day with a missing meal list | A saved day that lacks one meal key (old or odd import), then open Home, Progress or Recap | blocker (crash "day.lunch is not iterable") | fixed (`dayTotals` tolerates missing lists), `tests/b5.mjs` | B5 commit |
| 16 | Recipe view at 160% text | Set text to 160%, open Nutrition > Meal ideas > any recipe with a long name (e.g. Chicken, brown rice and green beans), scroll down | cosmetic (Lane B): the sheet header becomes 4 lines tall and the content scrolls behind it | fixed 2026-12-06 (LB1): sheet titles stop growing at 26 px (2-3 lines for the longest name) and the header covers the full width; `tests/lb1.mjs` | LB1 commit |
| 17 | Tests on Windows (tests only) | Run `bash tests/run-fast.sh` on Windows | annoying (Lane B): `tests/lib/seed.mjs` serve() needs `python3`, which does not exist there, and `copy.mjs`, `events.mjs`, `referral.mjs` fail on Windows path separators, so FAST PASS cannot print | code fixed 2026-12-07 (LB13: `tests/lib/py.cjs`, `tests/winsafe.mjs`, `.gitattributes`); still needs one real run on Windows to confirm | |

## Checked and fine (B1, Home and Nutrition)
- `tests/b1.mjs` taps every visible button (and double-taps it) on Home and Nutrition at 320 px (seeded), 430 px (seeded) and 390 px (brand-new, offline): no console errors, no sideways scroll, no NaN/undefined text after any tap. It skips buttons that start a workout, open the camera, erase data or open the plan builder (those are covered by their own tests). Chromium only; time-limited per combination (about 25 s), so it samples the first ~16 buttons per screen.
- Offline: Home and Nutrition render and every control answers without errors (barcode/scan messages are covered by offline.mjs and barcode.mjs).
- Looked at 320 and 390 screenshots of Home and Nutrition (diary at 320 is tidy).
- Not done in B1: deeper sheet-by-sheet walks (add food, saved meals, edit a food) at 320 px; kept for B4 (nasty input) and B9.

## Find-ability (A3): taps from the bottom tab bar (the tab tap counts as 1)
| Thing | Taps now | Path | Note |
|---|---|---|---|
| Log a walk or other activity | 2 | Workouts > "Log a walk" | was 3 (Workouts > Plan > card); new buttons on the first Workouts screen, `tests/a3.mjs` |
| Past workouts (fix one) | 2 | Workouts > "Past workouts", then tap a row | was 3-4; list is titled "Past workouts" and the page scrolls to it |
| Programs library | 3 | Workouts > Plan > Programs | within 3 |
| Swap a move | 2-3 | Home or Workouts > Start, then "Swap this move" under the move | read from code, not driven here (`tests/swap.mjs` covers the swap itself) |
| My foods, saved meals, barcode scan | 3 | Nutrition > add food > top of the sheet | read from code |
| Gentle mode, calendar reminders, back up | 2 | Profile > the row | read from code |
| Share my week | 2 | Progress > "Share my week" | read from code |
| Goal weight | 2 | Progress > weight chart > "Set a goal weight" | read from code, not re-driven here |

## Checked and fine (A1, both profiles)
- Walk or other activity: saves for today, listed in Plan history and the selected day, Home still shows "showed up" week line, delete works, edit works (also `tests/activity.mjs`).
- Fix a past workout: edit a weight (entered in lb, stored in kg), count unchanged, new weight reaches Progress, delete then Undo restores the edited workout (also `tests/fixworkout.mjs`).
- My foods: typed food saved, survives reload, listed first in the add-food sheet (also `tests/myfoods.mjs`).
- Sounds switch exists on Profile and toggles.
- Brand-new profile: all five tabs render, no sideways scroll, no "NaN/undefined" text, no goal text.
- Swap a move, workout notes, goal weight, screen-awake/chime: covered by their own UI tests (`swap.mjs`, `notes.mjs`, `goalweight.mjs`, `awake.mjs`), all passing.

## Checked and fine (A2, seeded profile unless noted)
- 1 New user: setup, plan ("Week 1 · Full Body A", "Workout 1 of 12"), first workout saved as plan step 1, first meal logged; Home has no NaN.
- 2 Scan: mock scanner, honest "AI estimates" warning, portion 1.5x kept, 2 items saved as estimates, edit later keeps its place, delete one.
- 3 Add food 5 ways: search, barcode (mock lookup, also saved to My foods), Recent, saved meal, "Same as yesterday" (copies with fresh ids).
- 4 Body map to workout: Legs, 2 moves, Review, repeat on Thursday, Start, warm-up, all sets, cool-down, "Just right", saved to history with effort.
- 5 Nine days later with missed workouts: "Welcome back! Here's an easy 10-minute workout", no shame wording, the plan still waits at Workout 2 of 12.
- 6 Weight (155.5 lb stored as 70.5 kg), waist 33 in stored in cm, two photos with notes shown and openable.
- 7 Backup file holds both photos and no secrets; Erase wipes data and photos; restore brings back every count (workouts, weights, measurements, photos, walks, routines, diary days, calories, water); restoring twice changes nothing.
- 8 Units to kg (Home, Progress, past workout all follow), Gentle mode (gentle box first), warm-ups off (player starts at the first exercise), Sounds off, all four survive a reload; every tab fits at 160% text with no sideways scroll.
- Not covered here: crossing a month/year boundary (B5) and a long-running plan with a real week rollover (covered by `tests/sundayplan.mjs`, `tests/welcomeback.mjs`).


## Needs a real iPhone
- Screen stays awake during a workout (Wake Lock) and the chime/buzz after a rest (iOS audio unlock rules).
- Lock-screen return mid-workout (timers are timestamp-based so should be right).
- Barcode camera scanning and the live AI meal scan.

## Ideas for the owner
- A "Restore from a backup" link on the first Welcome screen (new phone / after erase). Needs your OK: it is a new control, and the freeze says bug fixes only.
- A side-by-side "compare two photos" view in Progress.
- After the first workout, the "Your first week" card sits above the next plan step; the plan card is still on Home, just lower.

## B2 (2026-12-04): Workouts and Player audit
- `tests/b2.mjs`: taps and double-taps buttons on every Workouts tab at 320/430 (rich) and 390 (empty, offline); then drives a real workout through the UI.
- Player checks that pass: rest overlay appears after a set; +15s adds exactly 15 s (double tap adds 30); reload mid-rest keeps the workout and the rest; clock jumped 130 s (phone asleep) clears the rest and elapsed reads 2:10 (timers use real timestamps, not counters); double-tap on "Complete set" completes sensibly; Previous/Next exercise; End sheet "Keep going" keeps the workout; "Save & finish" reaches the summary with no NaN. Screens reviewed: rest ring, End sheet, summary: clean.
- Found: no bugs in these flows. (A first test failure was my own wrong assumption: "Skip rest" after the last set of a move correctly moves to the next move.)
- Not covered yet: Planner and Programs library deep walks (sampled by the sweep only); lock-screen return needs a real iPhone.

## B3 (2026-12-04): Progress, Profile, onboarding audit
- `tests/b3.mjs`: Progress and Profile at 320/390/430; every Profile row opens its sheet (18 sheets), each sheet fits the width, has no NaN text, and closes by the X, by tapping the backdrop and by Escape (rotated); onboarding with Back (name and age kept), every Skip, and an emoji/space-padded name (saved trimmed).
- Found: nothing broken. Cosmetic only, left alone: the "3 new badges" toast and confetti overlap the Progress page for a few seconds the first time badges are earned.
- Backup/restore (twice), Erase and the code sheet are covered in `tests/a2.mjs`, `backup.mjs`, `storedcounts.mjs`; purchases stay paused.

## B4 (2026-12-04): Nasty-input pass
- `tests/b4.mjs` opens the real sheet for 20 fields (manual food name/serving/calories/protein/carbs/fat, log weight, waist, edit-profile age/feet/inches/name, custom targets x4, activity minutes), types empty, 0, -5, 99999, 1e400, 12.5, 007 (numbers) and empty, spaces, emoji, 300 characters, padded text, line breaks (text), taps Save, then checks the saved data (finite, in range, text one line and capped), the page (no NaN, no sideways scroll) and the console.
- Found and fixed (all fail before, pass after): (1) manual food saved -5 and 99999 calories/macros straight into the diary; (2) same for the diary "Edit food" sheet and scanned-meal edits (now cleaned in makeItem and the edit save); (3) food, meal, routine and profile names could be 300 characters or contain line breaks; (4) Log weight accepted 99999 or 0.001; (5) measurements accepted 99999; (6) Edit profile saved age 0 / -5 / 99999 and heights of 0 ft; (7) custom calorie target accepted 99999 or 0.
- Annoying but fine: number fields silently drop non-numbers on iPhone (browser behaviour), so "abc" cannot be typed there.
- Not covered by a test (cleaned in code only): Edit My food (uses the existing cleanFood), the scan "hint" box, photo note, onboarding name. Comma decimals ("12,5") on number inputs depend on the phone's keyboard locale; the in-workout set boxes already convert commas.


## B5 (2026-12-04): Dates and time
- `tests/b5.mjs`: 405 checks of the pure date logic under 7 time zones (New York, Los Angeles, London, Sydney, Auckland, Kolkata, UTC) with a fake "now": a 9-day streak across every 2026 daylight-saving change, Sunday 23:30 / Monday 00:30 week edges, midnight rollover, the New Year week (28 Dec 2026 to 3 Jan 2027), a leap day, the phone clock set back 2 days / 1 month / 6 years, a time-zone move mid-streak, and calendar-export dates. Found and fixed problems 11-15.
- `tests/b5ui.mjs`: the real app left open across midnight in Auckland and New York with a fake clock; a glass of water after midnight is filed under the new day.
- Calendar export (.ics) uses floating local times, so it follows her clock across daylight-saving changes (checked).
- Needs a real iPhone: changing the phone's time zone or clock in Settings with the app open in the background (the app re-reads the day when it is opened again).
- B5 follow-up: Nutrition and Home left open past midnight (no tab switch) kept yesterday's day and logged water to it. New `js/today.js` `useToday()` (re-checks every 20 s and on return to the app); a day she picked by hand stays put. `tests/b5open.mjs`. sw.js v120.

## B6 (2026-12-04): Data safety drill
- New invisible safety net in `js/store.js`: the first save of each day copies the earlier data to one spare key (`unfold:v1:lastgood`). It is read only if the main data cannot be read (bad JSON, or not an object). Then it is put back and Home shows a calm "we restored yesterday's copy" note with a 48 px "Got it" (shown once). Storage full: the spare copy is dropped first so the main data still saves. Erase all data removes the spare copy too. The data shape is unchanged (only an extra key).
- `tests/b6.mjs` checks: daily rotation (once a day only), restore from 4 kinds of unreadable main data, the note closes and stays closed after reload, unreadable spare copy plus unreadable main loads empty without rewriting anything, storage-full keeps the main save and drops the copy, truly full shows the existing warning, Erase wipes the copy, 5 save+reload cycles lose nothing (localStorage writes are all-or-nothing), importing the same backup twice does not double anything.
- Old data shapes: `version: 1` has never changed (git history shows no shape change); old-format profiles are covered by smoke/corrupt tests.
- Needs a real iPhone: iOS can clear site data after weeks of not opening the app; the copy lives in the same storage, so it does not help then (backups do).
- Limit: the spare copy is yesterday's, so today's earliest entries may need adding again (the note says so). Photos live in IndexedDB and are not copied.

## B7 (2026-12-04): iPhone specifics in WebKit
- The whole suite now also runs in Playwright **WebKit** (the engine behind iPhone Safari): `tests/run-webkit.sh` (uses `tests/lib/webkit-preload.mjs`, which swaps `chromium.launch` for WebKit when `FORMA_BROWSER=webkit`). Setup in a fresh container: `npx playwright install webkit && npx playwright install-deps webkit`, then set `PLAYWRIGHT_BROWSERS_PATH` to where it was installed.
- **Found and fixed (real bug, WebKit only):** a very long unbroken name (40 letters, no spaces) made the Profile heading wider than the screen, so the whole page scrolled sideways. Fix: `overflow-wrap: anywhere` on `.screen` and `.sheet`. Chromium did not show it. Covered by `tests/b4.mjs` in WebKit.
- **Test-only differences (not app bugs):** WebKit enforces CORS on mocked replies (added the header to the Open Food Facts mock in `a2.mjs`, answered the premium server cleanly in `lib/seed.mjs` for WebKit runs); mobile WebKit has no mouse wheel (b7 scrolls the sheet by script).
- `tests/b7.mjs` (both engines): no `100vh` anywhere (iOS Safari's 100vh is taller than the visible page; `100dvh` is used), `viewport-fit=cover`, a pretend notch (47 px) and home bar (34 px) leave the tab buttons above the home bar and the page title below the notch, sheet bottom padding clears the home bar, sheet contains overscroll, with a keyboard-height screen (460 px) the search field and sheet stay on screen and the page behind does not move, no sideways scroll on all 5 tabs for rich and brand-new profiles. Also changed `js/errors.js` to `100dvh`.
- Not testable here: `tests/offline.mjs` in WebKit (Playwright WebKit cannot serve a service-worker page while offline is on; it passes in Chromium).
- Needs a real iPhone: the real on-screen keyboard (does the focused field stay visible, does the sheet's Save button stay reachable), real notch/Dynamic Island and home bar spacing in the home-screen app, rubber-band bounce at the top and bottom, offline reload with the home-screen app, and the status bar colour in dark mode.

## B8 (2026-12-04): Speed and smoothness (`tests/b8.mjs`)
- Method: a year of data (about 3,000 entries, same builder as bigdata.mjs), Chromium with the CPU slowed 4x (roughly an older iPhone), 390x844, no cache.
- Numbers (4x slower CPU): first load to a drawn Home 575-650 ms (target 2.5 s). Tab switches 28-96 ms, except the first visit to Progress at 200-230 ms (about 55 ms at normal speed; target 150 ms normal, so 300 ms slowed). Home layout shift 0.001 (target 0.1; the only real shift is the font swap on the title). Biggest tab: Progress at 437 DOM nodes.
- Before: the weight entries sheet drew every row (120+ for a year). After: 40 rows, then a 48 px "Show more (N older)" button. Past workouts was already capped at 15; the food search and exercise lists are small. Checked in b8.
- The first measurement said layout shift 1.0; that was the boot placeholder being swapped out for the app, not content jumping, so the test ignores it (documented in the test).
- Needs a real iPhone: how smooth scrolling and sheet animations feel on the actual device; the first load on a slow mobile network (fonts come from Google Fonts, which the app tolerates being late).

## B10 (2026-12-04): Final reliability sign-off
- Method: the whole suite (`tests/run-all.sh`: syntax check of every file plus every `tests/*.mjs`) run three times in a row, then once more after the fix below.
- Found: `tests/b8.mjs` failed in 2 of 3 runs (first visit to Progress went over 300 ms at 4x slower CPU). Cause: the test's seeded data earned five badges at once, so the first Progress visit also played the one-time badge celebration (confetti and a toast). A real user sees that once, not on every visit. Fixed in the test (badges already seen, as for a normal user): first Progress visit now 106-127 ms over four runs. Also made Progress compute milestones and personal bests once per data change instead of on every draw (`js/screens/progress.js`).
- Earlier in B9: wrong-typed saved data can no longer break updates, a failed update leaves her data as it was, and every sheet closes with the X, the backdrop and the back swipe (`tests/b9.mjs`).
- Left open (needs a real iPhone, see the B7/B8 lists): the real keyboard, notch spacing in the home-screen app, scrolling and sheet smoothness on the device, offline in WebKit (Playwright cannot test it), a week of Mom's real use.
- Honest Reliability score: 9 of 10. Reasons: zero console errors across the suite in Chromium and WebKit, corrupted/old/huge data handled, storage full and photos failing handled, offline works, data never rewritten on load. Not 10 because nothing here has run on a real iPhone over a real week.

## C8 (2026-12-04): App icon, splash and details (`tests/c8.mjs`)
- Icon: 180/192/512 PNG are full-bleed squares in house green with the cream F and peach dot (iOS rounds the corners itself, so no black corners); the SVG icon is the source. Checked at all sizes.
- New iPhone launch screens: 22 images in `icons/splash/` (11 iPhone sizes x light/dark, drawn by `tools/make-splash.mjs`, which also prints the `<link rel="apple-touch-startup-image">` tags now in `index.html`). Cream or deep-brown background, the icon and the FORMA wordmark, matching the colour the app shows next, so launch has no white flash. Not in the offline cache on purpose (3 MB; iOS fetches them when the app is added).
- Status bar: `default` style follows light/dark on iOS; theme-colour meta exists for both modes; page title and home-screen name are "FORMA".
- Test checks: every splash tag has a file of exactly width x ratio by height x ratio, icons exist, meta tags present, title, launch colour in light and dark, zero console errors.
- Looks gallery (6 screens x light/dark reviewed at 390x844): consistent cards, tab bar fits at 14 px, readable numbers, no clipping. The Progress/Profile confetti in the shots is the one-time badge celebration from seeded data.
- Honest Looks score: 8.5 of 10. Reasons: consistent tokens, illustrated empty states, readable charts, calm motion, dark mode matches. Held back by: no real-device check (Needs a real iPhone: splash shows on the right model, icon on the home screen, status bar colour), emoji still used for some small icons (walk, book, sparkle), no custom photography.

## Mom's first week: what to try and what to note
For the owner to hand to Mom. She uses FORMA like normal for one week on her own iPhone; no need to finish everything. Write notes on paper or in Notes, and bring them back. Nothing here is a test she can fail.
**Day 1.** Install it to the home screen (Share, then Add to Home Screen). Go through the first screens. Log one meal. Note: any word she did not understand; any button she hesitated on; was the text big enough?
**Days 2-3.** Do one short workout. Try the Rest timer and the "Swap this move" button. Log a weigh-in. Note: was anything too hard, too easy, or confusing? Did the pictures of the moves help?
**Days 4-5.** Log food on a day with no signal (airplane mode). Take a walk and log it under "Log a walk". Note: did anything feel slow, jumpy or cut off? Did the keyboard hide a button?
**Day 6.** Open Progress and "Share my week". Note: did the numbers make sense? Did anything make her feel bad?
**Day 7.** Look at Home again. Note: would she open it tomorrow without being asked? What is the one thing she would change?
**Also note any time:** a screen that went blank, a crash message, anything that lost her data, text that was hard to read in sunlight or in the dark.
**Bring back:** the notes plus the answer to "Would you pay a few dollars a month for this? What would make it worth it?" Add what she says as new rows in the Problems table above.

## B1 (2026-12-05): account server audit against the real worker (tests/account-server.mjs)
- FIXED (worker, needs redeploy): a login session made before an account was deleted became valid again if the same email signed up again (same account id). Sessions older than the account's creation time are now refused.
- Checked and fine: codes stored only as keyed hashes; single use; 5 wrong tries locks; 10-minute expiry; 5 sends/email/hour and 20/IP/hour; forged, tampered, empty and wrong-type sessions refused; FA1 and UF1 tokens cannot be swapped either way; stale push conflicts and keeps old data; 3 MB cap; delete wipes account, data and code.
- Note (not a flaw): `/account/premium` accepts any valid UF1 key. A leaked key could be linked to another account; keys are private by design.
- 2026-12-05 R1: screenshot check found the Watch button's video icon shrank to a dot when the label wrapped at 160% text. Fixed (icon no longer shrinks).

## B3 (2026-12-06): merge instead of 'pick one copy'
- tests/smoke.mjs failed on any real Sunday: the Sunday-plan card replaces 'Get your 4-week plan' on Home, and the test used the real date. Fixed the test (dismisses the Sunday card first). App was fine.
- Design note: records have no per-edit timestamps, so the merge compares with the last-synced copy; if localStorage is too full to keep that copy, merging still works (it treats both sides as changed and the newer edit wins; nothing is dropped).

## B4 (2026-12-06): photos in the account
- Text fix: 'Photos stay on this phone only, never uploaded' would have become untrue once backup is on; it now follows the server switch.
- Seen while checking (not from this change): with the whole page font forced to 160% the 'Private' pill on Progress wraps to 'Priva/te'. Real iPhone text-size is not the same as forcing the root size, but worth a look when the Dynamic Type pass is next done.


- 2026-12-06 (R2 recipes): oEmbed confirms a video exists and its title/channel but not its length or exact method; the video label therefore omits minutes. Old test assumed every Watch link was a search; relaxed to accept one verified video. Recipe sheet checked at 390px light, dark and 160% text: no sideways scroll, text readable.

- 2026-12-06 (Lane A): tests/a2.mjs still looked for the old warning wording "These are AI estimates"; the app now says "These are estimates, not exact values." Test updated; app text unchanged (was failing before this run, not caused by W6-W8).

- 2026-12-06 (Lane A, WebKit): WebKit is now installable in this container (`npx playwright install-deps webkit && npx playwright install webkit`; it lands in /opt/pw-browsers). Phase 22-24 UI tests pass in WebKit. Two flakes found and fixed in the TEST side only: (1) the worker harness restarted its fake clock at noon for every batch of calls, so in a slower browser a fresh sign-in token could look older than its account (`tests/lib/worker-harness.mjs`, offset now fixed per setDay); (2) tests/journey.mjs checked the 'backed up' flag once while a background sync could be mid-flight (now asks again). No app bug. Lane B: LB5 can now run the whole suite in WebKit.
- 2026-12-06 (Lane A): tests/b6.mjs compared the restored data byte-for-byte with the saved copy, but since the daily streak (C1) opening the app also records today and tidies missing fields, so it failed. App behaviour is right (nothing lost); test now checks that every field of the saved copy is back unchanged.

- 2026-12-06 (Lane A, found while testing Y1) **Lane B**: `tests/mealideas.mjs` fails on two snack recipes' video links (s3 Greek yogurt and almonds, s6 Protein shake and banana), and `tests/size.mjs` "JavaScript in the shell under 700 KB" fails. Both fail without my changes too (checked with git stash). Likely the recipe data/videos in progress. Not touched by Lane A.

## 2026-12-06 run notes (Lane A)
- `tests/offline.mjs` fails on a clean checkout too (not caused by Y5): the page at `forma.localhost:PORT` is not matched by `NO_LIVE_CALLS`, so the new `/event` funnel call goes to the live worker and the browser logs a CORS error. Real users are unaffected (the live origin is allowed). To fix in a later run: make events respect a test origin, or let the test block that URL.
- `tests/premiumui.mjs` timed out once while other tests ran at the same time; passes alone.
- WebKit was not installed in this container this run, so `tests/iap.mjs` was checked in Chromium only.

- 2026-12-06 (Lane A): `tests/offline.mjs` and `tests/swupdate.mjs` fail in the cloud job (also before Y6): the app now reaches the live worker's `/event` and its CORS answer allows only the GitHub Pages origin, so the test origin logs a console error. FIXED by Z1 (2026-12-06). Fix was: route `workers.dev` to a clean 503 in those tests like `tests/lib/seed.mjs` does for WebKit.
- 2026-12-06 (Lane A): FOUND AND FIXED: the 'FORMA' start-up logo (`.boot`, a full screen tall) stayed in the page after the app drew, so every screen could be scrolled down to a blank screen with a big FORMA logo (seen on Home at 390x844). App now clears it before drawing; `tests/lazywait.mjs` checks it.
- 2026-12-06 (Lane A, end of Y5c run): `tests/a3.mjs` fails with "empty scrolled near the top, y=444" (also at the commit before Y5c, so not caused by the worker change). Looks like a layout or timing change in an empty-state scroll check; needs a look next run (Lane A unless the screen is a Lane B file).
- 2026-12-06 (Lane B, for **Lane A**): LB3 added an optional `mealPlan` field to the saved data: `{ days: { mon: [meal idea ids], ... } }` ("This week's meals" on the Nutrition screen). It is saved on the phone like everything else, but nothing in `js/merge.js` or the worker knows about it, so please check that it is backed up to the account and merges sensibly (newest change wins is fine; it is a single small value). `js/mealplan.js` `readPlan()` already copes with a missing or damaged value.
- 2026-12-06 (Lane A, P1): FIXED `tests/a3.mjs` (empty profile: "Past workouts" is the last thing on the page, so the test now checks the heading is on screen, not near the top). FIXED `tests/trialcodeui.mjs` (still expected the old yearly price $64.99; now $65.98 from the owner's price change). FIXED `tests/b1.mjs` (an offline tap check counted browser "Failed to load resource" lines as app errors; the end check already ignored them). Parts in private networks: see LOOP_LOG.md for which tests still fail there; all are Lane A (none are Lane B files).
- 2026-12-06 (Lane A): FIXED Progress badges: the 3, 7, 14, 30 ... day streak badges drew an empty circle (no icon or number). Now draw the day count. Found while making store screenshots (P2).


## Lane B walk-through (LB4): every screen read as a first-time 55-year-old
Method: a brand-new profile with every first-time hint still showing, 390x844, iPhone user agent, light, dark and 160% text. Each screen is read top to bottom asking "would she know what this means and what to tap?".

**Part 1 (2026-12-06): the five main tabs as first opened (Home, Workouts, Nutrition, Progress, Profile).** Still to walk: the setup quiz, the add-food sheet, Meal ideas and the week planner, My workouts and Plan, the workout player, the Progress and Profile sheets, and the same tabs for someone six weeks in.

| # | Screen | What is confusing | Who | Status |
|---|--------|-------------------|-----|--------|
| W1 | Home, "This week" | With no workout days chosen it said "0 of — done". The dash means nothing to her. | Lane B | fixed 2026-12-06: "0 workouts done" (with a plan it still says "1 of 3 done"); `tests/lb4.mjs` |
| W2 | Workouts, body map | The only instruction ("Tap a muscle to see exercises for it") was under the figure, below the bottom bar, so the first screen was a body with no hint of what to do. | Lane B | fixed 2026-12-06: the line sits above the figure; `tests/lb4.mjs` |
| W3 | Nutrition and Progress charts | The side numbers read "1.0k" and "2.0k". | Lane B | fixed 2026-12-06: "1,000" and "2,000" at normal and 130% text; at larger text the short form stays so it fits; `tests/lb4.mjs` |
| W4 | Workouts at 160% text | The "My workouts" switch broke as "workout" / "s". | Lane B | fixed 2026-12-06: words stay whole; `tests/lb4.mjs` |
| W5 | Home | Two different streaks on one screen: the flame chip "1 day" at the top and a "Week streak" tile lower down, then "Rest days never break your streak" without saying which one. | Lane A (streak) | fixed 2026-12-07 (T2): tile is now "Weeks in a row", and the rest-day line says "weeks in a row" |
| W6 | Home, Today's nutrition | Protein is shown twice in one card ("Protein 0g" beside the ring, then "Protein 0 / 86g" under it). | Lane B | **Fixed 2026-12-07 (LB4 part 3)**: protein is shown once, with its goal, under the ring; at large text "Eaten" and "Target" drop under the ring instead of breaking mid-word; `tests/lb1.mjs`, `tests/lb4.mjs` |
| W7 | Home, Scan a meal card | The second line is "Photo → calories", an arrow instead of words. | Lane B | fixed 2026-12-06 (LB4 part 2): now "Take a photo, get an estimate", kept by `tests/lb4.mjs` |
| W8 | Nutrition, Last 7 days | The note "kcal · dashed = target" is shorthand. | Lane B | fixed 2026-12-06 (LB4 part 2): now "The dashed line is your daily target", kept by `tests/lb4.mjs` |
| W9 | Progress, Body weight | The range buttons read "1M 3M 1Y All". | Lane B | fixed 2026-12-06 (LB4 part 2): now "1 month", "3 months", "1 year", "All" on one line; at 130% text and above, or on a 320 px phone, the short form stays because the words do not fit; `tests/lb4.mjs` |
| W10 | Profile | A full Premium card with two prices is the third thing on Profile, above Settings, while it also says "Coming soon". The owner's rule is no sales copy while the app is private. | Lane A (Premium) | **Fixed 2026-12-06 (Q1)**: Premium and Ask FORMA now sit below Settings; `tests/profileorder.mjs` |
| W11 | Workouts at 160% text | The "Front view" label wraps to two lines inside its pill and looks squashed. | Lane B | open (LB9) |
| W12 | Setup quiz, "A little about you" | The second question was labelled "Body type for calorie formula". A first-timer may think it means her shape. | Lane B | fixed 2026-12-07: now "Sex (for the calorie estimate)" (`tests/lb4.mjs`) |
| W13 | Setup quiz, age step and "go easy on" step | Each said the same thing twice, once under the heading and once in the grey "why" line. | Lane B | fixed 2026-12-07: one line each (`tests/lb4.mjs`) |
| W14 | Setup quiz, "Height & weight" | The switch reads "lb / ft" and "kg / cm". Short forms; "Pounds and feet" would be plainer but does not fit at 160% text. | Lane B | open (needs a layout that fits; LB9) |
| W15 | Setup quiz, "What's your main goal?" then "What do you want most?" | Two steps in a row ask nearly the same question, and "Lose weight" is an answer in both. She may wonder why she is asked twice. | Lane B | open (the owner should say whether to merge them; it changes what setup stores, so not done on my own) |
| W16 | Edit profile sheet | The box that asks Female or Male was labelled "Formula". | Lane B | fixed 2026-12-07 (LB4 part 5): now "Sex (for calories)", on one line at normal text (`tests/lb4.mjs`) |
| W17 | Profile, Daily targets sheet | Numbers were written "1810 kcal" and "1315 calories", while Home writes "1,810". | Lane B | fixed 2026-12-07: thousands have a comma everywhere on the sheet (`tests/lb4.mjs`) |
| W18 | Back up & restore sheet; Progress "Workouts per week"; the "Meal saved" message | Each used an arrow for "go here, then here" ("Profile → Back up & restore"), and the chart note said "Dashed line = your plan". | Lane B | fixed 2026-12-07: words instead ("Profile, then Back up & restore", "Workouts, under Plan", "The dashed line is your plan") (`tests/lb4.mjs`) |
| W19 | Add food sheet | The empty search said "Type to search 100+ common foods" when there are 1,032. | Lane B | fixed 2026-12-07: "Type to search over 1,000 foods." The test also counts the foods (`tests/lb4.mjs`) |
| W20 | Calendar reminders sheet, plan messages, Home "plan finished" card | They say "the Planner" ("Open the Planner", "Your plan is in the Planner"), but the tab she sees in Workouts is called "Plan". Nothing on screen is named Planner. | Lane B | fixed 2026-12-07 (LB4 part 6): the five places now say "Workouts, under Plan", "Open Plan" or "is in your Plan" (`tests/lb4player.mjs`, `tests/smoke.mjs`) |
| W21 | Privacy sheet (Profile) | Long sentences with dashes, "this phone's browser storage", and "Anthropic's Claude AI ... Stripe" in one breath. True, but hard going for a first-timer. | Lane A (privacy wording must match `privacy.html` and the server) | Fixed 2026-12-07: short sentences, "Two things leave your phone" list, same facts (`tests/lb9sheets.mjs`, `b3`) |
| W22 | Scan a meal, without Premium | Tapping "Scan a meal photo" opens the full Premium page with two prices and "Coming soon". The way out ("Search or type food instead") is the last line, below the fold. | Lane A (Premium) | Fixed 2026-12-07: the way out is now a button right under the Premium title; `tests/w22.mjs` |
| W23 | Add food sheet at 160% text | The four switches "Search Meals Recent Manual" touch each other with no gap. Readable, but cramped. | Lane B | open (LB9) |
| W24 | Edit profile at 160% text | "Sex (for calories)" takes two lines, so the Female/Male box sits lower than the Age box beside it. | Lane B | open (LB9) |
| W25 | Workout player and its summary | Set counts were written "0/12 sets done" and "1/2 sets", like a fraction. | Lane B | fixed 2026-12-07 (LB4 part 6): "0 of 12 sets done", "1 of 2 sets", and the count stays on one line at 160% text (`tests/lb4player.mjs`) |
| W26 | Workout player, under the sets table | "Weight is optional — leave blank for bodyweight moves." A dash, and "bodyweight" is gym talk. | Lane B | fixed 2026-12-07: "Weight is optional. Leave it blank for moves with no weights." (`tests/lb4player.mjs`) |
| W27 | Exercise details, "A good amount for your level" | With one set it read "1 sets". | Lane B | fixed 2026-12-07: "1 set" (`tests/lb4player.mjs`) |
| W28 | Workout player, "Finish" button (top right) | One tap ends the workout at once and shows "Well done! You finished Desk reset", even after 1 of 12 sets. The X beside it asks first ("End workout?"). A slip of the thumb ends her workout with no way back. | Lane B | fixed 2026-12-07 (LB4 part 7): while sets are left, Finish opens the same "End workout?" question (Save & finish, Discard workout, Keep going); with every set done it still ends at one tap (`tests/lb4player.mjs`) |
| W29 | Workout player and exercise details | The player says "2 sets × 8 reps · 20s rest" for Chin Tuck; tapping "How to do it" shows "1 set, 8 reps, 30s rest" as "a good amount for your level". Two different answers on the same move. | Lane B | fixed 2026-12-07: opened from the player, the sheet now says "A usual amount for this move. Your workout today may ask for a little more or less." (`tests/lb4player.mjs`) |
| W30 | Workout summary; exercise details | "Traps" as a muscle name (also "Main muscles: Traps"), and "0 lb lifted" after a stretching workout with no weights. | Lane B | open (LB8: plainer muscle names such as "Upper back and neck"; hide "lb lifted" when it is 0) |
| W31 | Exercise details | "Make it easier" and "Gentle version" sit one under the other and say nearly the same thing; a first-timer cannot tell which to follow. | Lane B | open (LB8) |
| W32 | Workout player at 160% text | The move's name breaks in two ("Chin / Tuck"), "Swap this move" drops its arrows to a second line, and the Next card cuts the name ("Chest Op..."). On the summary, "Easy / Just right / Tough" touch. | Lane B | open (LB9) |
| W33 | Meal ideas, each meal card | The numbers at the right read "20 g" and "235 kcal" with no word saying the first is protein; at large text they squeezed the meal name into a thin column. | Lane B | fixed 2026-12-07 (LB4 part 7): one line under the name, "20 g protein · 235 calories", the same as the week planner (`tests/lb4player.mjs`) |
| W34 | Meal ideas, first line | "made from foods in your list". A new user has no list and cannot tell what it means. | Lane B | fixed 2026-12-07: the line now starts "Simple meals with plenty of protein. Tap How to make it..." |
| W35 | Recipe page, beside the picture | A single grey word ("Bowl", "Plate") sits alone next to the picture with nothing to say what it is. | Lane B | Fixed 2026-12-07 (LB9 part 4): the word now sits in a small green label, like the other labels in the app |
| W36 | This week's meals | A planned meal shows its name and numbers but cannot be tapped: there is no way from the planner to its recipe or to "Add to today", only the X to remove it. The picker also opens on Dinner with no word about why. | Lane B | fixed 2026-12-07 (LB4 part 8): each planned meal is now a button with "See the recipe ›" under it; it opens the recipe with a "Back to this week" button. The picker says "Dinners show first; tap Breakfast, Lunch or Snacks to see those." (`tests/mealplan.mjs`) |
| W37 | Meal ideas at 160% text on a 320 px phone | "Add to Breakfast" is cut to "Add to Breakf" beside the Save button. | Lane B | fixed 2026-12-07 (LB9 part 2): Save drops to its own line when both do not fit |
| W38 | Shopping list (This week's meals) | "Pasta, whole wheat, cooked: 1 cup" and "Brown rice, cooked" are on a shopping list, but nobody buys cooked pasta. The note under the list only explained meat and fish. | Lane B | fixed 2026-12-07 (LB4 part 8): the note adds "Rice, pasta and other grains are listed cooked too: about half that much dry is plenty." (`tests/mealplan.mjs`) |
| W39 | Shopping list (This week's meals) | Food names read like a food database, not a shopping list: "Onion, raw", "Oats, rolled, dry", "Spinach, raw". Amounts such as "¼ cup chopped" onion do not say how much to buy (one small onion). | Lane B | open, not part of LB9 (it is wording, not layout; for an LB12 pass; a shopping name for the commonest foods would need a new optional field on the food rows) |
| W40 | Home, six weeks in | The third tile under "This week" said "5 / Days logged". Days of what? It counts days with food in the diary, but it sits beside "Workouts". | Lane B | **Fixed 2026-12-07 (LB4 part 9)**: "Days of food logged"; `tests/lb4.mjs` |
| W41 | Workouts, Plan, "Past workouts" | The count read "14 workouts · 1 other". Other what? | Lane B | **Fixed 2026-12-07 (LB4 part 9)**: "14 workouts · 1 activity" (the walk is in the list below); the heading stays on one line; `tests/lb4.mjs` |
| W42 | Workouts, My workouts | Her own workout card said "3 exercises · ~10 min" while the gentle resets under it say "about 10 min". "~" is shorthand. | Lane B | **Fixed 2026-12-07 (LB4 part 9)**: "about 10 min"; `tests/lb4.mjs` |
| W43 | Progress, "Workout consistency" | The dates under the bars read "10/19  11/2  11/16  11/30" while every other date in the app reads "Oct 19". | Lane B | **Fixed 2026-12-07 (LB4 part 9)**: "Oct 19", "Nov 2" at normal text; at 160% text the short form stays because the words run into each other; `tests/lb4.mjs` |
| W44 | Workouts, Plan | With a Mon/Wed/Fri routine and one extra workout done last Sunday, a button reads "Repeat last week's plan (1 workout)". She cannot tell which workout or which day it would add, and her weekly routine repeats anyway. | Lane B | Fixed 2026-12-07 (LB9 part 4): with one workout the button names it and its day, "Repeat last week’s plan (Easy strength, Sunday)" |
| W45 | Workouts, Plan, calendar | December's grid runs on to "1 ... 10" of January in grey with no "Jan" beside them. | Lane B | Fixed 2026-12-07 (LB9 part 4): the grid no longer adds a whole row of next month; at most the few days that finish the last week show in grey |
| W46 | Home at 160% text | The "Back up your progress" card breaks the word as "progres / s" beside the button. | Lane A (the backup and account card) | Open; also one for LB9 |
| W47 | Home, six weeks in (test profile) | The chip says "1 day" and "Day 1. Welcome, and see you tomorrow." to someone with 14 workouts. This is most likely only the test profile, which has no streak history; noted in case a real long-time user sees it after the streak was added. | Lane A (streak) | To check |
- 2026-12-06 20:12 UTC (Lane B): `tests/smoke.mjs` fails inside `bash tests/run-fast.sh` (twice in a row, after H1a/H1b were merged) but passes every time when run alone with `node tests/smoke.mjs`. Looks like an ordering or timing problem in the runner (a pure test before it leaving something running, or the 240 s cap on a slow box), not an app bug. Who fixes: whichever lane sees it next; start by printing smoke's output in run-fast instead of hiding it.

## LB7 (2026-12-06, Lane B): every food checked for wrong numbers (`tests/foodcheck.mjs`)
All 1,032 foods in `js/data/foods*.js` were checked by rule, and the check now runs in every `bash tests/run-fast.sh`.

| # | What was checked | Result | Owner |
|---|---|---|---|
| F1 | Calories against 4×protein + 4×carbs + 9×fat, more than 20% apart | 35 foods differ. 32 are alcohol (expected: the calories come from the alcohol). The other 3 are Cereal, Fiber One; Protein bar, Quest; Protein bar, Built Bar. Their printed labels are honestly lower because fibre and sugar alcohols count for fewer calories. **No wrong numbers found; nothing changed.** | Lane B |
| F2 | Negative, missing or absurd numbers; empty servings; more protein than the calories allow | None. | Lane B |
| F3 | Servings that make no sense | None wrong. 12 restaurant items use the restaurant's own size word ("medium", "bowl", "regular"), which is how the restaurant sells them. | Lane B |
| F4 | The same name twice | 12 names appear twice. 5 are two real sizes (Butter 1 tsp / 1 tbsp, Hummus, Feta cheese, Kombucha, McDonald's Chicken McNuggets 4 / 10 piece) and stay. 7 were the same food at the same size listed twice (Pita bread whole wheat, Tortilla chips, Applesauce pouch, Green tea, Hard seltzer, Chicken Caesar salad, Cobb salad). **Fixed**: search now shows each once. The second copy stays in the list unseen, because food ids are positions and must never shift. | Lane B |

## Full test suite in parts (P1, 2026-12-06, Lane A)
- `bash tests/run-parts.sh 5` (five parts at once, each on its own private network): **142 files, 120 passed first time in 8.3 minutes; the 22 that failed were load timeouts** (several Chromium runs at the same time on one small box). Re-run one by one, all 22 pass; the only one that needed a change was `tests/premiumui.mjs` (it checked for the welcome tour before the tour had drawn; now waits). Who fixes: Lane A (done). No Lane B failures. Tip: use `bash tests/run-parts.sh 3` on a slow box to avoid timeouts.

## A stranger's first week (P5, 2026-12-06, Lane A; `tests/strangerweek.mjs`, eight mornings, Home read and photographed each day)
| # | What a new person sees | Status | Who |
|---|---|---|---|
| S1 | **Day 1 Home offered two different "Start workout" buttons** ("Week 1 · Full Body A" from the plan, and "Full Body Starter" from sign-up). | **Fixed**: while the plan card is showing, the sign-up starter is not listed again; the test checks there is one Start button. | Lane A |
| S2 | Monday recap ("Last week, nicely done") is the last card on Home, below "This week". She must scroll a long way on the one morning it matters. | **Fixed (N1)**: on recap mornings the recap sits right under the streak chip and the first-week card steps aside. | Lane A |
| S3 | Two different "days in a row" numbers on Home: the chip says "5 days" (days she opened the app) while the "You showed up" card says "2 days in a row" (days she logged something). Both are true, and look like a mistake side by side. | **Fixed**: the card no longer says "in a row". | Lane A |
| S4 | The skipped day (day 3) comes back kindly: "New streak, day 1. Your best is 2 days." No scolding words (test checks). | OK | |
| S5 | Monday recap says nothing empty or untrue for a week with 2 workouts (no "0 workouts", no steps line on the web). | OK | |
| S6 | Cooking a recipe and the workout player. | **Covered (Q2)**: `tests/strangerweek.mjs` now finishes a workout in the real player on day 1 and adds a meal idea and opens its recipe on day 5. Nothing new found; Home on day 5 read by hand. | |

- 2026-12-06 (Q3, Lane A): Monday Home with the rich demo data shows the recap, the "Get your 4-week plan" card and the "Back up your progress" card together (three helper-style cards before Today's nutrition). Nothing is clipped in dark or at 160% text. Not changed: a real member with a plan does not see the plan card, and the backup card only appears when no backup was made. Worth a look if real users report Home feels busy on Mondays.

- 2026-12-07 (T1, Lane A): the `mealPlan` note above is closed. The sync sends the whole saved document, and the merge handles `mealPlan` day by day (newest edit wins inside one day). `tests/mealplansync.mjs` keeps it so.

- T4 (2026-12-07, Lane A, fixed): Profile at 160% text: the Goal card's "Edit" button wrapped to one letter per line; the yearly price said "$5.50/mont h". Both fixed. Note: Privacy appears three times on Profile (row, by the price, footer); kept on purpose (legal links near purchase).

## Nick's phone QA notes (2026-12-07; `tests/nickqa.mjs`, checked at 390x844 in light, dark and 160% text)
| # | What Nick saw on his phone | Status | Who |
|---|---|---|---|
| N1 | Profile: the word "Edit" on the green Goal card wrapped, the "t" dropped under "Edi". It happened with the longest goal ("Build muscle & strength") at normal text size. | **Fixed** by Lane A's T4 fix a few minutes before Nick's note (the button no longer shrinks or wraps). Lane B re-checked it with that goal in all three views and `tests/nickqa.mjs` now fails if "Edit" ever takes two lines. | Lane A fixed, Lane B test |
| N2 | Edit profile had no way to update weight, only a grey line saying to go to Progress. | **Fixed**: a full-width "Update my weight" button under Height. It saves what she typed in the profile form, then opens the usual "Log weight" entry on Progress. Weight is stored exactly as before (`weights` list, `{date, kg}`); `js/store.js` not touched. | Lane B |
| N2b | A real weight box inside Edit profile (type the number there and stay on the page) would need the Progress weight entry to be shared between the two screens, or the profile save to write into `weights`. Not done: it touches how the saved weight is written. Say if it is wanted. | Open | Lane A |
| N3 | Meal ideas need a search bar to find foods faster. | R4's search box and filter chips were already live. **Gaps fixed**: "eggs" now finds "egg" meals (17 instead of 9), "potatoes" 9 instead of 1, "avocados" 10 instead of 0; search now also reads each recipe's "what you need" list, so "garlic" or "honey" finds meals; the empty card now adds "Try one food, like chicken or eggs." | Lane B |
| N4 | Seen while checking N2 at 160% text: the "Private" chip at the top of Progress breaks into "Priv / ate". | Not seen again 2026-12-07: "Private" stays whole at 320 px and 160% (an earlier button-word fix covers it) | Lane B |
| N5 | Seen while checking N2 at 160% text: in Edit profile the Goal box cuts off "Build muscle & strengt". The full words show when the list is opened. | Eased 2026-12-07: a phone's own drop-down box cannot wrap, so the cut-off now ends in "..." instead of mid-letter | Lane B |
| N6 | Found 2026-12-07 03:12 UTC after the U0 commit (21c52b8): `node tests/size.mjs` fails "JavaScript in the shell under 715 KB" by 597 bytes. The growth is in `js/config.js` (the new shared Premium list). The app works; only the size check is red, so `bash tests/run-fast.sh` cannot print FAST PASS until it is trimmed or the limit is raised on purpose. | Stale: `tests/size.mjs` passes now (checked 2026-12-07) | Lane A |
| N7 | LB6 full-suite run 2 of 3 (2026-12-07, code at forma-v215, four parts at once while other tests shared the machine): `tests/recipeview.mjs` and `tests/dynamictype.mjs` each failed once. Run 1 passed both. Alone straight after, recipeview passed; dynamictype did not finish inside 80 seconds on the busy machine, so its cause is not known yet. | Lane B (recipeview); dynamictype owner to be confirmed | dynamictype fixed 2026-12-07 (06:32 run): `tests/lib/sheets.mjs` waited 30 seconds (up to 90 on a busy machine) for the "Got it" pain tip three times per run although it only shows once, which pushed the test past the 170-second limit; it now taps the tip only when it is there, and the test takes about 80 seconds alone. The same wait was removed from `awake`, `interrupted` and `swupdate`. The shared "Workout summary" opener now also taps "Save & finish" (needed since W28). recipeview: passed alone in 45 seconds, no cause found, watch it in run 3. |
| N8 | LB6 full-suite run 3 of 3 (2026-12-07 about 08:15 UTC, code at forma-v222, four parts at once): 171 of 171 passed, including `tests/recipeview.mjs` and `tests/dynamictype.mjs`. Over the three runs: run 1 163 of 163, run 2 165 of 167, run 3 171 of 171. dynamictype's cause was found and fixed (N7). recipeview failed once on a busy machine and never again; no cause found, so it stays on watch. `tests/smoke.mjs` has twice failed inside the fast list on a busy machine and passed alone; it passed in all three full runs. | LB6 done; recipeview and smoke on watch | Lane B |
| X1 | 2026-12-07 (Lane A, Z5/Z6/X2): big-text problems found by the stricter shared check (`tests/lib/bigcheck.mjs` now fails when a one-word button label splits across lines) and the new tests `quizsmall`, `bigtext4`, `bigtext5`: "Camera" split to "Camer a" on the meal and label scan pick sheets at 200%; "Adjust", "Breakfast", "Dumbbells", "Kettlebell", "Experienced", "Shoulders" split at 200%; "Experienced" pushed the quiz sideways at 320 px and 160% in WebKit only; the portion-size buttons (0.5x to 2x) were cut off at 160%. All fixed in `css/app.css` and the two quiz grids. | Fixed (sw.js v220) | Lane A |
| X2 | Reduced motion made looping animations flicker (shrunk to .01 ms), and "Increase contrast" had no styling (lines 1.15:1, grey text 5.3:1). Fixed, `tests/motioncontrast.mjs`. | Fixed (sw.js v217) | Lane A |
| X3 | 2026-12-07 (Lane A, Z7): whole WebKit list run in 4 parallel parts (about 25 min; the box was loaded). Real find: on a 320 px phone at 160% text the Premium plan buttons broke "$65.98" across two lines in WebKit only; fixed (price kept whole in `js/screens/premiumui.js`), `smallphone` passes in WebKit. Failed under load, passed alone: `a2`, `askui`. Not confirmed (load, rerun alone next time): `a3` ("rich heading y=-0.3", 0.3 px), `swupdate` (crashed, no message). `offline` is the known Playwright WebKit limit. | Rechecked alone 2026-12-07: `a3` was 0.3 px (check now allows -1 px, passes in WebKit); `swupdate` never shows its update toast in Playwright WebKit (like `offline`), skipped in the WebKit list, checked on a real iPhone. Closed. |
| AA2 | 2026-12-07 (Lane A): new member's Progress and Nutrition at 320 px, 160-200% text: the page title "Your progress" broke mid-word and "Last 7 days" took five lines. Fixed in `css/app.css` (`.topbar` and `.section-title` wrap). `tests/emptystates.mjs` guards it. | fixed |
| AA3 | 2026-12-07 (Lane A): workout player at 320 px and 160-200% text: exercise name "Chest Opener" ran off the screen beside the demo picture; "1 sets" wording; rest clock wider than its ring at 200%. Fixed in `js/screens/player.js`; `tests/playersmall.mjs` guards it (Chromium, WebKit). | fixed |

## LB8: exercise words and cartoon demos (2026-12-07, Lane B; `tests/exercisecopy.mjs`)
All 71 exercises read line by line: the one-line description, the steps, the tips, the easier and harder versions, the gentle version and the 10 "why this move" lines. About 45 lines fixed (list in `NICK_LOG.md`). Then every cartoon demo was drawn at its start, middle and end and compared with its steps. All 71 exercises have a demo. 61 match their steps. The 10 below do not show the movement the words describe. Mostly this is because the cartoon is drawn from the side, so a move that goes out to the side looks like one that goes forward. Lane B does not redraw demos.

| # | Demo | What it shows against what the steps say | Status | Who |
|---|---|---|---|---|
| L1 | Lateral Raises | The arm lifts straight forward, exactly like the Front Raises demo. The steps say "raise your arms out to the sides". Needs a front-on view. | Open | Lane A |
| L2 | Reverse Fly | Bent over, the arm swings forward until the weight is in front of the head. The steps say "raise your arms out to the sides" and squeeze the shoulder blades. | Open | Lane A |
| L3 | Wall Angels | The arm swings forward, away from the wall, on its way up. The steps say the arms rest on the wall with elbows bent like goalposts and slide up it. | Open | Lane A |
| L4 | Child's Pose | The last frame shows her lying flat, face down, legs straight out behind. The steps say hips sit back toward the heels with knees folded. | Open | Lane A |
| L5 | Side Plank | She faces the floor as in a normal plank with one arm pointing up. The steps say lie on your side, legs stacked. | Open | Lane A |
| L6 | Chest Opener | The arm goes forward and overhead before it reaches back. The steps only say reach your arms behind you and clasp your hands. | Open (small) | Lane A |
| L7 | Dumbbell Rows | She stands with one hand on the bench. The steps say one hand and one knee on the bench. | Open (small) | Lane A |
| L8 | Side Lunges | From the side it reads as a squat; the step out to the side cannot be seen. | Open (small) | Lane A |
| L9 | Band Pull-Aparts | From the side the hands come back to the chest like a row; the band stretching wide cannot be seen. | Open (small) | Lane A |
| L10 | Clamshells | Drawn from the side at floor level, the top knee opening is hard to make out. | Open (small) | Lane A |
| L11 | Exercise details sheet, 160% text | Seen while checking LB8: the "Beginner / Intermediate / Advanced" row under "Your level" cuts off the last word ("Advanc"). | Fixed 2026-12-07 (LB9 part 2): the row wraps, "Advanced" goes on a second line; `tests/lb9.mjs` | Lane B |
| L12 | `tests/smoke.mjs` wobble | 2026-12-07 about 09:00 UTC: in five runs it passed three times and failed twice, each time at line 135, an 8-second wait for the Profile row "Who made it, and how it works" (the About sheet). The change under test touched exercise words only. Needs a look at whether the row is slow to appear or something covers it. | FIXED 2026-12-07 (LB9 part 3). It was a real bug, not a test problem: when a tab is tapped in the same instant its file finishes loading in the background, the tab stayed blank for good (`js/ondemand.js`). Seen once in four smoke runs, with a picture of the blank Profile tab. One-line fix; `tests/lazywait.mjs` now forces that exact timing | Lane B | (Lane A also made the test steadier 2026-12-07, BB3.)
| L13 | LB9 part 1: Home, 320 px wide, 160% text | In "Today's nutrition" the word "Protein" above its bar breaks into "Protei / n". Found by the new `tests/lb9.mjs` (five main tabs, the muscle list and the exercise sheet at 320, 375, 390 and 430 px, 100%, 130% and 160% text: this was the only thing the automatic check flagged in 105 screens). | Fixed 2026-12-07 (LB9 part 2): the three bars stack when they do not fit; the skip is gone from `tests/lb9.mjs` | Lane B |
| L14 | LB9 part 1: Home, 320 px wide, 160% text | The "Back up your progress" card (row W46) is far worse on a small phone: the heading and text run one syllable per line ("Bac / k / up / you / r / pro / gre / ss") beside the "Back up" button. | Fixed 2026-12-07 (BB1/BB2, `tests/bb.mjs`) | Lane A |
| L15 | LB9 part 2: Nutrition, 320 px, 160% text | Beside the calorie ring, "Remaining" broke into "Remaini / ng". | Fixed 2026-12-07: the ring sits above the three lines when they do not fit beside it | Lane B |
| L16 | LB9 part 2: Progress, 320 px, 160% text | The body weight broke in the middle of the number: "157." on one line and "9 lb" on the next. | Fixed 2026-12-07: the number stays whole and the "since" pill goes under it | Lane B |
| L17 | LB9 part 2: Progress, Personal bests, 320 px, 160% text | The date was squeezed to two letters a line ("We / d, / De / c 2") beside the gold badge. | Fixed 2026-12-07: the badge goes on its own line, to the right | Lane B |
| L18 | LB9 part 2: Profile, 320 px, 160% text | The goal on the green card broke as "Maintai / n my weight". | Fixed 2026-12-07: Edit goes under the goal when both do not fit | Lane B |
| L19 | LB9 part 2: Profile, 320 px, 160% text | The four facts under Settings broke mid-word: "Equip / ment", "Work / out days", "Eatin / g style", "Experien / ce". | Fixed 2026-12-07: the answer goes on the line under its label | Lane B |
| L20 | LB9 part 2: Profile, Premium card, 320 px, 160% text | In the two price boxes "$65.98 / year" touches the edge of its box and "Best value" wraps to two lines. | Fixed 2026-12-07 (BB1/BB2, `tests/bb.mjs`) | Lane A (Premium) |
| L21 | LB9 part 2: Nutrition, 320 px, 160% text | A logged food with a long name is cut short ("Chicken sa...") in the meal card, and an empty meal shows "0" and "kcal" on two different lines. | Fixed 2026-12-07 (LB9 part 4): the name may take two lines before it is cut, and the number stays beside "kcal" | Lane B |
| L22 | LB9 part 3: setup quiz, 320 px, 160% text | Answers split mid-word beside their picture: "Feel healthie / r", "Some experien / ce", "Experien / ced", "Moderately". | FIXED 2026-12-07: the words go under the picture when they do not fit beside it (`css/app.css`, `tests/lb9sheets.mjs`) | Lane B |
| L23 | LB9 part 3: setup quiz, 320 px, 160% text | Two-across cards split "Should / ers" (go easy on) and "Stronges / t week" (plan ready). | FIXED 2026-12-07: the cards go one-across when a word would not fit | Lane B |
| L24 | LB9 part 3: setup quiz, 320 px, 160% text | The big heading split "preference / s?". | FIXED 2026-12-07: the quiz heading stops growing at the width of the screen | Lane B |
| L25 | LB9 part 3: Add food, Meal ideas, planner "pick a meal", 320 px, 160% text | The Breakfast / Lunch / Dinner / Snacks row ran off the right edge ("Din") with nothing to show it scrolls. | FIXED 2026-12-07: the row wraps on to a second line | Lane B |
| L26 | LB9 part 3: workout player, 320 px, 160% text | The "NEXT" line cut the next move to "Sea...". | FIXED 2026-12-07: the name wraps and shows in full | Lane B |
| L27 | LB9 part 3: Privacy sheet, 320 px, 160% text | "Workouts finished 14" split the number as "1 / 4". | FIXED 2026-12-07 | Lane B |
| L28 | LB9 part 3: Meal ideas, 320 px, 160% text | The grey hint inside the search box is cut to "Search meal ide". | Fixed 2026-12-07 (LB9 part 4): the hint is now "Search meals" and shrinks a little on a narrow phone at the largest text | Lane B |
| L29 | LB9 part 3: Profile, Daily targets, 320 px, 160% text | "Calories" splits as "Calorie / s" beside "1,800 kcal". Missed in part 2. | Fixed 2026-12-07 (LB9 part 4): the number goes under "Calories" when both do not fit | Lane B |
| L30 | LB9 part 3: Edit profile, 320 px, 160% text | The "Sex (for calories)" box shows "Fem...". | Fixed 2026-12-07 (LB9 part 4): Age and Sex go on their own lines when they do not fit side by side | Lane B |
| A1 | LB10: every sheet | When a sheet opened, a screen reader or keyboard stayed on the page behind it; when it closed, the place was lost. | FIXED 2026-12-07: the sheet takes the focus as it opens and hands it back to the button that opened it (`js/ui.js`); the Profile rows no longer get rebuilt on every change, so they can take it back | Lane B |
| A2 | LB10: food search, setup quiz name | Two boxes had only grey hint text, which vanishes as she types. | FIXED 2026-12-07: read out as "Search foods" and "First name" | Lane B |
| A3 | LB10: Home, Nutrition, workout summary | Card titles jumped from heading level 1 to level 3, so moving by headings skipped a step. | FIXED 2026-12-07: read out as level 2; the look is unchanged | Lane B |
| A4 | LB10: charts (Nutrition, Progress) | A chart reads out as one picture with its latest number. The single bars and points can be tapped but a screen reader cannot reach them one by one. | open (Lane B, an LB12 pass: needs a small hidden table per chart, and the size limit has 220 bytes left) | Lane B |
| A5 | LB10: This week strip and the Plan calendar | Planned and done days differed only by dot colour (orange or green), on the chosen day not at all, and a screen reader heard only "M 30". | FIXED 2026-12-07: planned is a ring, done is a filled dot, and each day reads out e.g. "Mon 30, workout planned" | Lane B |
| A6 | LB10: not yet swept | The photo scan steps, the Progress sheets (log weight, measurements, photos) and the account and Premium pages were not walked by `tests/a11y.mjs` this run. | open for Lane B (photo scan, Progress sheets); Lane A: Premium page and Profile account area checked 2026-12-07 (CC1, nothing found); sign-in and delete-account sheets checked too (CC2, nothing found) | Lane B / Lane A |
| D1 | LB11: `PREMIUM.md` section 1 | It says "55 demo moves". The app has 71 exercises (see `FEATURES.md`, kept right by `tests/featuresdoc.mjs`). | open (Lane A: change the number; one word in a doc) | Lane A |
