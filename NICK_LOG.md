# Lane B run log (Nick's Claude)

Newest run at the top. Each entry: UTC time, task, what changed, how it was checked, what is next.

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

