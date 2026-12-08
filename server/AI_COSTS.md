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
| **Ask Kindstart** (`/ask`) | claude-haiku-5-5 | answer max 500 output tokens, question 400 chars, context and lists trimmed (about 2,000 input tokens at most); **15 a day per member** (`DAILY_ASKS_PER_USER`), **300 a day in total** (`DAILY_ASKS_TOTAL`); refused questions never reach the AI; failed asks are refunded | at most 2,000 x $0.10/1M + 500 x $0.50/1M = **about $0.00045** | 15 x 30 x $0.00045 = **about $0.20** |
| **Describe a meal** (`/describe`) | claude-haiku-5-5 | answer max 900 output tokens, text 400 chars, at most 40 candidate foods (about 1,500 input tokens); **20 a day per member** (`DAILY_DESCRIBES_PER_USER`), **400 a day in total** (`DAILY_DESCRIBES_TOTAL`); failed calls are refunded | at most 1,500 x $0.10/1M + 900 x $0.50/1M = **about $0.0006** | 20 x 30 x $0.0006 = **about $0.36** |
| **Read a nutrition label** (`/label`) | claude-haiku-5-5 | photo shrunk on the phone (4 MB hard limit), answer max 600 output tokens; **15 a day per member** (`DAILY_LABELS_PER_USER`), **300 a day in total** (`DAILY_LABELS_TOTAL`); failed calls are refunded; unreadable numbers come back as -1, never guessed | one photo is roughly 1,500 input tokens: 1,800 x $0.10/1M + 600 x $0.50/1M = **about $0.0005** (image token count not measured) | 15 x 30 x $0.0005 = **about $0.23** |
| **Your week, written for you** (`/week`) | claude-haiku-5-5 | answer max 400 output tokens, about 600 input tokens (counts only, no food or notes); **one real call per member per week** (answer cached 45 days in KV), made-up weeks refused, 3 new notes a day per member (`DAILY_WEEKNOTES_PER_USER`), 500 a day in total; unsafe or shaming notes are thrown away and refunded; the tweak id must be one the app offered | 800 x $0.10/1M + 400 x $0.50/1M = **about $0.0003** | about 4-5 weeks x $0.0003 = **about $0.002** |
| **What can I make? new idea** (`/fridge`) | claude-haiku-5-5 | answer max 700 output tokens, about 250 input tokens (only plain food words from the app's own tick list); 6 a day per member (`DAILY_FRIDGE_PER_USER`), 300 a day in total (`DAILY_FRIDGE_TOTAL`); medicine, dieting, calorie and raw-meat ideas are thrown away and refunded | 250 x $0.10/1M + 700 x $0.50/1M = **about $0.0004** | about 5 asks a month = **about $0.002**; absolute worst case 180 asks = $0.07 |
| **Fridge photo** (`/fridgephoto`) | claude-haiku-5-5 | photo shrunk on the phone (4 MB hard limit), answer max 300 output tokens, the model can only answer with ids from the app's own 28-item list (schema enum); 6 a day per member (`DAILY_FPHOTO_PER_USER`), 200 a day in total (`DAILY_FPHOTO_TOTAL`); failed calls are refunded | about 1,800 x $0.10/1M + 150 x $0.50/1M = **about $0.00026** (image tokens not measured) | 6 x 30 x $0.00026 = **about $0.05** |
| AI meal photo scan (`/scan`) | claude-opus-5-5 (set in the worker as `MODEL`) | 20 a day per member, 400 a day in total, 16,000 output token ceiling | about $0.01 to $0.03 (one photo is roughly 1,500 input tokens; the answer a few hundred output tokens). **Not measured.** | 20 x 30 x $0.02 = up to **about $12** if someone scans 20 a day every day |

## The guard (W9, in `server/worker.js` `spendGuard`; proven by `tests/spend-guard.mjs`)
Every AI route (`/scan /ask /describe /label /week /fridge /fridgephoto`) is charged an **estimated** cost before it runs and refunded if it fails:
| Route | Charged (millionths of a dollar) |
|---|---|
| `/scan` | 20,000 ($0.02) |
| `/ask` | 450 |
| `/describe` | 600 |
| `/label` | 500 |
| `/week` | 300 (a cached week is still charged this tiny amount) |
| `/fridge` | 400 |
| `/fridgephoto` | 300 |
- **Per member, per month: $2.50** (`MEMBER_MONTHLY_MICRO`, default 2,500,000). That is the "about $2.50" goal as a hard stop: at most 125 scans, or about 5,500 Ask Kindstart questions, or any mix. Friendly message "They start fresh on the 1st, and everything free still works." Applies to free-code holders too (Mom will not get near it).
- **Whole app, per day: $8** (`GLOBAL_DAILY_MICRO`, default 8,000,000). A runaway day cannot cost the owner more than that in AI. Message: "This is very busy today."
- **Request size:** photo and sync routes 6 MB, everything else 60 KB, checked before the body is read.
- **Non-members:** no token, a bad token, a revoked free code or an account session token reach no AI route and nothing is counted or sent to the AI.
- The routes' own daily caps (above) still apply first-hand; this guard is the second wall. The charges are estimates from list prices: after the first real week compare with the Anthropic console and change the table in `AI_COST` and these numbers.

## Honest flag (resolved by W9)
The photo scan is the only feature that could have exceeded $2.50 for one heavy member (about $12 at 20 a day). The monthly budget now caps a member at 125 scans a month in the worst case ($2.50). Whether to also move the scan to a cheaper model after a quality test is still open (not done: it needs real photos and the owner's key).

## Switching a feature's model
Edit `ASK_MODEL` (Ask Kindstart) or `MODEL` (scan) at the top of the matching section of `server/worker.js`, redeploy, and update this table.
