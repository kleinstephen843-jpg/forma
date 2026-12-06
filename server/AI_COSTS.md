# AI costs per member (Phase 24; grows with each AI feature)

Rule: a paying member should not cost more than about **$2.50 a month** in AI. Numbers below are **estimates from list prices and token caps**, not measured bills; check the Anthropic console after the first real week and correct them.

## Prices used (Anthropic pricing page, read 2026-12-06: https://platform.claude.com/docs/en/about-claude/pricing)
| Model | Input / MTok | Output / MTok |
|---|---|---|
| Claude Haiku 5.5 (prompts up to 100k tokens) | $0.10 | $0.50 |
| Claude Sonnet 5.5 | $2 | $10 |
| Claude Opus 5.5 (used today by the photo scan) | $4 | $20 |
Newer tokenizers make about 30% more tokens for the same text; the estimates below add that margin.

## Per feature
| Feature | Model | Caps in the worker | Cost per use (est.) | Worst month per member |
|---|---|---|---|---|
| **Ask FORMA** (`/ask`) | claude-haiku-5-5 | answer max 500 output tokens, question 400 chars, context and lists trimmed (about 2,000 input tokens at most); **15 a day per member** (`DAILY_ASKS_PER_USER`), **300 a day in total** (`DAILY_ASKS_TOTAL`); refused questions never reach the AI; failed asks are refunded | at most 2,000 x $0.10/1M + 500 x $0.50/1M = **about $0.00045** | 15 x 30 x $0.00045 = **about $0.20** |
| **Describe a meal** (`/describe`) | claude-haiku-5-5 | answer max 900 output tokens, text 400 chars, at most 40 candidate foods (about 1,500 input tokens); **20 a day per member** (`DAILY_DESCRIBES_PER_USER`), **400 a day in total** (`DAILY_DESCRIBES_TOTAL`); failed calls are refunded | at most 1,500 x $0.10/1M + 900 x $0.50/1M = **about $0.0006** | 20 x 30 x $0.0006 = **about $0.36** |
| **Read a nutrition label** (`/label`) | claude-haiku-5-5 | photo shrunk on the phone (4 MB hard limit), answer max 600 output tokens; **15 a day per member** (`DAILY_LABELS_PER_USER`), **300 a day in total** (`DAILY_LABELS_TOTAL`); failed calls are refunded; unreadable numbers come back as -1, never guessed | one photo is roughly 1,500 input tokens: 1,800 x $0.10/1M + 600 x $0.50/1M = **about $0.0005** (image token count not measured) | 15 x 30 x $0.0005 = **about $0.23** |
| **Your week, written for you** (`/week`) | claude-haiku-5-5 | answer max 400 output tokens, about 600 input tokens (counts only, no food or notes); **one real call per member per week** (answer cached 45 days in KV), made-up weeks refused, 3 new notes a day per member (`DAILY_WEEKNOTES_PER_USER`), 500 a day in total; unsafe or shaming notes are thrown away and refunded; the tweak id must be one the app offered | 800 x $0.10/1M + 400 x $0.50/1M = **about $0.0003** | about 4-5 weeks x $0.0003 = **about $0.002** |
| **What can I make? new idea** (`/fridge`) | claude-haiku-5-5 | answer max 700 output tokens, about 250 input tokens (only plain food words from the app's own tick list); 6 a day per member (`DAILY_FRIDGE_PER_USER`), 300 a day in total (`DAILY_FRIDGE_TOTAL`); medicine, dieting, calorie and raw-meat ideas are thrown away and refunded | 250 x $0.10/1M + 700 x $0.50/1M = **about $0.0004** | about 5 asks a month = **about $0.002**; absolute worst case 180 asks = $0.07 |
| **Fridge photo** (`/fridgephoto`) | claude-haiku-5-5 | photo shrunk on the phone (4 MB hard limit), answer max 300 output tokens, the model can only answer with ids from the app's own 28-item list (schema enum); 6 a day per member (`DAILY_FPHOTO_PER_USER`), 200 a day in total (`DAILY_FPHOTO_TOTAL`); failed calls are refunded | about 1,800 x $0.10/1M + 150 x $0.50/1M = **about $0.00026** (image tokens not measured) | 6 x 30 x $0.00026 = **about $0.05** |
| AI meal photo scan (`/scan`) | claude-opus-5-5 (set in the worker as `MODEL`) | 20 a day per member, 400 a day in total, 16,000 output token ceiling | about $0.01 to $0.03 (one photo is roughly 1,500 input tokens; the answer a few hundred output tokens). **Not measured.** | 20 x 30 x $0.02 = up to **about $12** if someone scans 20 a day every day |

## Honest flag
The photo scan is the one place the $2.50 goal can be missed by a very heavy user. Phase 24 W9 must either lower the monthly scan cap, move the scan to a cheaper model after a quality test, or both. Until then the total daily cap (400 scans) limits the owner's worst day to roughly $8 across everyone. Ask FORMA is cheap enough that it does not change the picture.

## Switching a feature's model
Edit `ASK_MODEL` (Ask FORMA) or `MODEL` (scan) at the top of the matching section of `server/worker.js`, redeploy, and update this table.
