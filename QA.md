# QA log (Phase 19¾). Never delete rows.

Method: seeded 6-week profile (`tests/lib/seed.mjs`: 55-year-old beginner, 14 workouts, weigh-ins, food logs, a walk) and a brand-new empty profile, driven through the real UI at 390x844, touch, iPhone user agent (Chromium).

## Problems found
| # | Screen | Steps to see it | How bad | Status | Commit |
|---|--------|-----------------|---------|--------|--------|
| 1 | Profile | Open Profile when `profile.diet` is stored as text (not a list), e.g. from an odd import | blocker (crash screen "FORMA needs a quick reload") | fixed, test `tests/a1.mjs` section 5 | A1 commit |
| 2 | Any (toast) | Save a walk or earn badges: the dark toast sits over cards and the tab bar area, covering text (Home "Scan a meal", Progress "Since you started") | cosmetic | open (C5 motion/touch task) | |
| 3 | Home | New profile: "Scan a meal" and "Log weight" cards squeeze their text to 3 lines at 390 px | cosmetic | open (C2 consistency sweep) | |
| 4 | Home | New profile with nothing eaten: protein "0g" is drawn in red/rust, which reads as a scolding | cosmetic | open (C2/C6) | |

## Checked and fine (A1, both profiles)
- Walk or other activity: saves for today, listed in Plan history and the selected day, Home still shows "showed up" week line, delete works, edit works (also `tests/activity.mjs`).
- Fix a past workout: edit a weight (entered in lb, stored in kg), count unchanged, new weight reaches Progress, delete then Undo restores the edited workout (also `tests/fixworkout.mjs`).
- My foods: typed food saved, survives reload, listed first in the add-food sheet (also `tests/myfoods.mjs`).
- Sounds switch exists on Profile and toggles.
- Brand-new profile: all five tabs render, no sideways scroll, no "NaN/undefined" text, no goal text.
- Swap a move, workout notes, goal weight, screen-awake/chime: covered by their own UI tests (`swap.mjs`, `notes.mjs`, `goalweight.mjs`, `awake.mjs`), all passing.

## Needs a real iPhone
- Screen stays awake during a workout (Wake Lock) and the chime/buzz after a rest (iOS audio unlock rules).
- Barcode camera scanning and the live AI meal scan.

## Ideas for the owner
- None yet.
