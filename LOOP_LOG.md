STATUS: IN PROGRESS

# FORMA improvement log

Workstreams: (1) food database 600+, (2) AI scanner quality, (3) cartoon exercise demos (55).

## Run 1 — 2026-12-01 (UTC)
- Workstream 1 (foods): added js/data/foods_more.js (~515 new foods in 11 categories incl. branded items and McDonald's/Chipotle/Starbucks/Subway/Chick-fil-A/Panera/etc.). foods.js now merges it: 619 foods, original ids (f0..) unchanged. New searchFoods: word-order independent, plural stemming, typo tolerance, aliases/category words, ranking (exact > starts-with > name words > category).
- Verified: node --check, import sanity script (counts, search samples), macro check (only fiber-heavy veg/bars and alcohol deviate >20%). sw.js bumped to forma-v8, foods_more.js added to SHELL.
- Next: workstream 1 is essentially done (optionally add ~50 more foods later); do workstream 2 (AI scanner) next run.
- Owner items: none.

## Run 2 — 2026-12-01 (UTC)
- Workstream 2 (AI scanner): 
  - js/premium.js: request timeout (30s; 75s for scans), clearer errors for timeout / 413 / 5xx / non-JSON replies, one automatic retry when a scan never reached the server.
  - js/ai.js: new prepareScanPhoto (shrinks to 1280px, steps quality/size down if the upload is large, friendly too-big error), white background for transparent PNGs, friendlier unreadable-photo message, defensive parsing of the server reply.
  - ScanSheet (nutrition.js): uses prepareScanPhoto; separate "no food seen" and "couldn't pick out foods" messages with tips; "keep this screen open" hint.
  - server/worker.js: prompt now has portion guidance (plate/hand/deck-of-cards references, grams as served, macro/kcal consistency, packaged/restaurant items, max 12 items, low-confidence advice); 85s upstream timeout; scan counter refunded when the AI call fails; item numbers clamped; items capped at 12.
- Verified: node --check on all changed files; live server: POST /status (Origin set) -> 200 {"active":false,"status":"none"}; POST /checkout -> 403 purchases_disabled. /scan NOT called. Purchases still paused.
- sw.js bumped to forma-v11.
- **NEEDS MANUAL WORKER REDEPLOY** (server/worker.js changed: paste into Cloudflare editor). The app works with the old worker too.
- Next: workstream 3 (cartoon exercise demos): create js/demos.js rig + first 10-15 exercises (e.g. legs/glutes), wire into ExerciseSheet and player.
