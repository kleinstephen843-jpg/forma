STATUS: IN PROGRESS

# FORMA improvement log

Workstreams: (1) food database 600+, (2) AI scanner quality, (3) cartoon exercise demos (55).

## Run 1 — 2026-12-01 (UTC)
- Workstream 1 (foods): added js/data/foods_more.js (~515 new foods in 11 categories incl. branded items and McDonald's/Chipotle/Starbucks/Subway/Chick-fil-A/Panera/etc.). foods.js now merges it: 619 foods, original ids (f0..) unchanged. New searchFoods: word-order independent, plural stemming, typo tolerance, aliases/category words, ranking (exact > starts-with > name words > category).
- Verified: node --check, import sanity script (counts, search samples), macro check (only fiber-heavy veg/bars and alcohol deviate >20%). sw.js bumped to forma-v8, foods_more.js added to SHELL.
- Next: workstream 1 is essentially done (optionally add ~50 more foods later); do workstream 2 (AI scanner) next run.
- Owner items: none.
