# Lane B run log (Nick's Claude)

Newest run at the top. Each entry: UTC time, task, what changed, how it was checked, what is next.

## 2026-12-06 16:20 UTC - Run summary (hourly run, started 15:52 UTC)
- **Finished and pushed:** R5 (8 new lunches), LB1 (the last cosmetic QA rows) and LB2 (meal pictures). Details in the three entries below.
- **Checked:** screenshots at 390x844 in light, dark and 160% text for each; the quick tests plus the tests for everything touched. One test, `tests/swupdate.mjs`, fails on the cloud runner with or without these changes (blocked network address).
- **Next run:** R6 (8 dinners), then LB3 (this week's meals planner) and LB4 (first-time walk-through).
- **Needs a human:**
  1. Run `node tools/check-videos.mjs` on a computer that can reach YouTube (two of the eight new video ids, l10 and l14, were confirmed from a copy stored in October, not live). A quick look at the 8 lunch videos would be good too; nobody has watched them.
  2. The pop-up message now appears at the top of the screen instead of above the tab bar. Say if you would rather keep it at the bottom.
  3. Two Lane B sessions pushed this hour (this scheduled run and the thread that swapped the b13/b16 videos). The rebase was clean in the end, but the brief says there should be only one.

## 2026-12-06 16:19 UTC - LB2: a picture for every meal
**Task:** LB2, a simple drawn picture for each kind of meal, on every meal idea card and at the top of every recipe.

**What changed**
- Eight small pictures drawn in code in the house colours (no photos, no image files): breakfast (toast and egg), lunch (sandwich), dinner (plate, fork and knife), snack (apple), soup (steaming bowl), bowl (grain bowl from above), oven tray meal, and salad or cold plate. Each sits in a round sage tile.
- Meal idea cards show the picture beside the name (48 px). A recipe shows it at the top (64 px) with the kind in words, for example "Soup".
- Fixed while testing: a recipe opened from a card far down the list used to open scrolled to its end. A recipe now always opens at its top (also when coming back from Cook mode).
- The pictures live in `js/screens/recipeview.js`, not a new file, because the app shell is at its 90-file limit in `tests/size.mjs`.
- New `tests/mealart.mjs` (light, dark, 160% text). `sw.js` VERSION forma-v177.

**Checked:** looked at all 8 pictures in light and dark, the Lunch list and a recipe at 390x844 in light, dark and 160% text. `bash tests/run-fast.sh` with mealart, lunches, lb1, a11y, offline, fridgeui, mealsearch, recipesaved and recipeview printed FAST PASS.

**Things to know:** saved meals and diary rows do not show the picture yet (only idea cards and recipes, as the task asked). After reading a recipe and going back, the list returns to its top rather than to the card she tapped; worth a small follow-up in LB4.

## 2026-12-06 16:15 UTC - LB1 finished (QA rows 2, 3, 7, 8 and 16)
**Task:** the rest of LB1. LB1 is now checked off in `ROADMAP.md` and all five rows are marked fixed in `QA.md`.

**What changed**
- Rows 2 and 8, the pop-up message: it used to sit just above the tab bar, over cards and over the main button on the Welcome screen. It now appears at the top of the screen, and taps pass straight through it (an Undo button inside it still works). `css/app.css`.
- Row 7, the calorie ring at 160% text: the number and word inside the ring (Home and Nutrition) stop growing at the size that fits the ring. The same numbers are beside the ring at full size. `css/app.css`, one line in `js/ui.js`.
- Row 16, the recipe header at 160% text: a sheet title stops growing at 26 px (bigger than normal text, three lines at most for the longest recipe name) and the header now covers the sheet edge to edge, so list dots no longer show beside it while scrolling.
- Row 3: already fixed by row 10's earlier change; looked at it at 390 px and added the missing test.
- `tests/lb1.mjs` now has a check for every row (light and dark). `DESIGN.md` gained two short sections so the rules are written down. `tests/lunches.mjs` moved to its own port. `sw.js` VERSION forma-v176.

**Checked:** before-and-after screenshots at 390x844 (Home with a message showing, Nutrition at 160%, the d2 recipe at 160%). `bash tests/run-fast.sh` plus every test that mentions pop-ups, sheets or rings, plus a11y, dynamictype, contrast, b1targets, homestack, mealsearch, recipeview, offline, lunches and lb1: all ok except `tests/swupdate.mjs`.

**Things to know**
- `tests/swupdate.mjs` fails on this cloud runner with or without my changes (it needs a network address the runner blocks: "ERR_TUNNEL_CONNECTION_FAILED"). So FAST PASS could not print for that set. It is a Lane A test; I added nothing to it. Worth making it offline-safe.
- The pop-up moving to the top is a visible change for Mom. If the owner prefers it at the bottom, say so and I will instead lift it above the buttons.
- I started the slow full suite but stopped it after 2 of 128 tests: it shares ports with the quick tests and would have used the whole run. LB6 is the task for running it to the end.

**Next:** LB2 (meal pictures), then R6 (8 dinners).

## 2026-12-06 15:59 UTC - Phase 23 R5 (hourly run)
**Task:** 8 new lunches with full recipes and a checked video each.

**What changed**
- `js/mealideas.js`: l9 chicken noodle soup, l10 tuna and white bean salad, l11 chicken and hummus pita, l12 chicken burrito bowl, l13 minestrone with white beans and toast, l14 open tuna melt, l15 chicken Caesar wrap, l16 Cobb salad. All built from foods already in the database (384 to 574 calories, 25 to 49 g protein). Three are tagged "No cooking", four "10 minutes", l13 "Vegetarian".
- `js/data/recipes-more.js`: the 8 recipes written from scratch in the full shape. Most use chicken that is already cooked (rotisserie), and every one that reheats chicken or cooks turkey bacon states 165°F (74°C).
- Tests: new `tests/lunches.mjs` (light, dark, 160% text: 16 lunches show, filters and search find the new ones, l9 opens with its video); `tests/mealideas.mjs` and `tests/deeprecipes.mjs` now cover all 46 recipes.
- `sw.js` VERSION forma-v175 (the b13/b16 video swap from the other thread took v174; the rebase kept both changes).

**Checked:** looked at the Lunch list and the l9 recipe at 390x844 in light, dark and 160% text. `bash tests/run-fast.sh` with lunches, mealsearch, mealideas, deeprecipes, recipeview, recipesaved, fridgeui and offline printed FAST PASS.

**Things to know (videos)**
- No browser was connected this run and the cloud shell cannot reach YouTube, so videos were found with web search (YouTube results only) and each id was checked with YouTube's oEmbed address through the web fetch tool, which returned the title and channel. For l10 (Belly Full) and l14 (Recipes are Simple) the fetch tool answered from a copy it stored in October 2026, so those two are "existed in October", not "checked live today". Please run `node tools/check-videos.mjs` on a computer that can reach YouTube.
- Video lengths could not be read, so none is stored and the button shows the title and channel only (same as R2).
- I did not watch any video. Picks by title and channel: l9 The Stay At Home Chef, l10 Belly Full, l11 "Cooking with Chef Ray" (Touro University California, a small channel), l12 Clean & Delicious, l13 My Fussy Eater, l14 Recipes are Simple, l15 The Cookie Rookie, l16 Allrecipes. l13's video makes minestrone from scratch while our recipe warms a ready-made soup with extra beans; l9's video likely starts from raw chicken while ours uses cooked chicken. Worth a quick look by the owner.

**Next:** rest of LB1, LB2, then R6 (8 dinners).
## 2026-12-06 16:00 UTC - Closer videos for b13 and b16 (Nick said yes)
- b13 egg and cheese English muffin: now "Egg and Cheese McMuffin, No Egg Ring" by NO OVEN (egg and cheese only, no meat; was a sandwich video that may include ham).
- b16 turkey sausage and eggs: now "How to Cook Breakfast Sausage Links" by DIY Gourmet (the part of the recipe a beginner most needs to see; was a fried-egg video).
- Both found by searching YouTube directly and confirmed with oEmbed (HTTP 200). Titles and lengths only; I did not watch them. NO OVEN and DIY Gourmet are small channels, so a quick look by the owner is still worth it.
- Nick also approved keeping the separate 250 KB recipe-text budget in `tests/size.mjs`.


## 2026-12-06 15:50 UTC - Push of R4 and LB1 row 4, plus one test fix
GitHub access arrived, so the two waiting commits were rebased onto the newest main (Lane A's free-scans work and the owner's two snack videos) and pushed. Rebase conflicts were only in `sw.js` (VERSION now forma-v172, every SHELL file kept) and in the header of `tests/deeprecipes.mjs` (kept the owner's "our own video file" check for s3 and s6, added b9-b16).
`tests/mealideas.mjs` was failing on main since s3 and s6 got their own video files (it only allowed YouTube links); it now also allows a file under `media/recipes/`. FAST PASS after the rebase.

## 2026-12-06 15:15 UTC - LB1, part 1 of 5 (QA row 4)
**Task:** LB1, the open cosmetic rows in `QA.md`. This run did row 4 only, because the 45 minutes were nearly up.

**What changed:** on Home, "0g" protein on a day with nothing eaten is now drawn in the normal text colour instead of rust red (`js/screens/home.js`). Once she has eaten some protein the number keeps its usual colour. `QA.md` row 4 marked fixed. New `tests/lb1.mjs` (light and dark, new and seeded profile). `sw.js` VERSION forma-v170.

**Checked:** looked at Home for a brand-new profile at 390x844; `bash tests/run-fast.sh tests/lb1.mjs tests/homestack.mjs` printed FAST PASS.

**Where I stopped:** LB1 still open for rows 2 and 8 (the pop-up message covering cards and buttons), row 3 (Home "Scan a meal" / "Log weight" text; row 10 says its fix also covers this, so it needs a look and a test, then marking), row 7 (the number touching the Nutrition ring at 160% text) and row 16 (tall recipe header at 160%). Add each check to `tests/lb1.mjs`.

**Next:** rest of LB1, then LB2, then R5.

## 2026-12-06 15:00 UTC - Phase 23 R4 (first cloud-project run)
**Task:** 8 new quick breakfasts with full recipes and verified videos; a search box and filter chips on the Meal ideas sheet.

**What changed**
- `js/mealideas.js`: 8 new breakfasts (b9 overnight oats, b10 egg muffin cups, b11 cottage cheese pancakes, b12 breakfast burrito, b13 egg and cheese English muffin, b14 tofu scramble, b15 ricotta toast, b16 turkey sausage and eggs). All built from foods already in the database (295 to 470 calories, 23 to 28 g protein). Each idea now carries tags, and `filterIdeas()` does the search and filtering.
- `js/data/recipes-more.js` (new, added to the `sw.js` SHELL): the 8 recipes written in full from scratch (amounts, before you start, steps, tip, swaps, common mistakes, keeping leftovers). b16 states the 165°F/74°C rule for raw turkey sausage.
- Videos: found by searching YouTube directly in a browser, all 8 ids confirmed with oEmbed (HTTP 200): Downshiftology, Natasha's Kitchen, Clean & Delicious, Preppy Kitchen, TheCooknShare, Rainbow Plant Life, Internet Shaquille, Epicurious. Nothing needed a script in `media/NEEDS_VIDEO.md`.
- `js/screens/nutrition.js`: Meal ideas sheet has a search box (searches every meal by name or food, with a clear button) and "Show only" chips: 10 minutes, No cooking, Vegetarian, One pan. A friendly card with one button appears when nothing matches.
- Tests: new `tests/mealsearch.mjs` (light, dark, 160% text); `tests/mealideas.mjs` checks the tags against recipe times; `tests/deeprecipes.mjs` covers all 38 recipes.
- `sw.js` VERSION forma-v169.

**Checked:** looked at the sheet, a search and the b9 recipe at 390x844 in light, dark and 160% text. `bash tests/run-fast.sh` with mealsearch, mealideas, deeprecipes, recipeview, recipesaved, fridgeui, offline and a11y printed FAST PASS with zero console errors (Chromium, cloud runner).

**Things to know**
- I picked videos by title, channel and length; I did not watch them. b13's video is an "Egg McMuffin" style sandwich (it may include ham; our recipe does not) and b16's video shows fried eggs only, the key skill. Worth a quick look by the owner.
- **Size budget (needs the owner's nod):** `tests/size.mjs` was already failing on `main` before this run (805 KB against an 800 KB limit, after R3), so FAST PASS could not print for anyone. Recipe text grows with every batch the roadmap asks for, so the test now counts recipe files separately (limit 250 KB, today 69 KB) and keeps the old 800/700 KB limits for the rest of the app (today 758/667 KB). The shell is also at 89 of 90 files. If the owner would rather load recipes only when the Meal ideas sheet opens, that is a bigger change worth its own task.
- R1c (offline cache for our own video files) is still unchecked and skipped on purpose: no recipe has a video file yet, and the roadmap marks it low priority.
- The cloud runner has no `tools/check-videos.mjs` access to YouTube (blocked network), so oEmbed checks were done through the browser on Nick's PC.

**Next:** LB1 (open cosmetic QA rows), LB2 (meal pictures), then R5 (8 lunches).

## 2026-12-06 (UTC time not recorded; first supervised run) - Phase 23 R3
**Task:** Upgrade recipes l8, d1-d8 and s1-s6 to the full in-depth shape and find a verified video for each; add `tools/check-videos.mjs`.

**What changed**
- `js/data/recipes-deep.js`: 15 new entries (serves, exact amounts, before you start, swaps, common mistakes, keeping leftovers). Safe-cooking temperatures stated: chicken and turkey 165°F/74°C, ground beef 160°F/71°C, pork and fish 145°F/63°C.
- `js/data/recipes.js`: the plain "what you need" lines for d3, d4, d6, d7, d8 and s1 now match the amounts the calorie and protein numbers were worked out from (for example d4 oil is 1 tablespoon, d6 rice is three-quarters of a cup, s1 peanut butter is 2 tablespoons).
- Videos (13; d4 and d6 swapped for closer matches after Nick's review), found by searching YouTube directly and confirmed with oEmbed (HTTP 200): l8, d1, d2, d3, d4, d5, d6, d7, d8, s1, s2, s4 (reuses the hard-boiled egg video from b5) and s5. s3 and s6 have no suitable video, so they have film scripts in `media/NEEDS_VIDEO.md`; they are very short snacks, so the owner may decide they do not need a video at all.
- `tools/check-videos.mjs`: re-checks every stored video id with oEmbed and lists the dead ones. Run `node tools/check-videos.mjs`; today 28 of 28 play.
- `tests/deeprecipes.mjs` now covers all 30 recipes (shape, amounts line up, safety temperatures, no health claims, video ids unique). `tests/recipeview.mjs` used s1 as its "no video" example, so it now uses s6.
- `sw.js` VERSION forma-v158.

**Checked:** viewed d2, d7 and s1 at 390x844 in light, dark and 160% text (top and bottom of each): nothing cut off, the Watch button and Add button are large and readable. `tests/deeprecipes.mjs`, `recipeview.mjs`, `recipesaved.mjs` and `smoke.mjs` pass with zero console errors.

**Things to know**
- I only looked at video titles, channels and lengths; I did not watch the videos. A quick look by the owner at the 13 would be sensible. Lengths come from the YouTube search page.
- At 160% text a long recipe title makes the sheet header four lines tall, and text scrolls behind it. Not a regression, but worth a QA row for a later cosmetic pass.
- Windows setup: three existing tests (`copy.mjs`, `events.mjs`, `referral.mjs`) fail on Windows because of path separators, not because of recipes. The `tests/lib/seed.mjs` `serve()` uses `python3`, which does not exist on this Windows machine, so I started my own `python -m http.server` on the test ports first. Worth fixing in a Lane B task later (tests only).

Also added at Nick's request: QA rows 16 and 17 and task LB13 (Windows-safe tests).

**Next:** R4 (8 new breakfasts, search box and filter chips) and LB1.

