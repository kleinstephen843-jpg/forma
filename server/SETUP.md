# Turning on Kindstart Premium

Premium lets anyone scan meals with AI for **$8.28/month, or $65.98/year**. A trial of 8 days free is given only to people who enter a trial code (section 5h). You need two free accounts. The steps take about 20 minutes.

Your private values (Mom's free code and the token secret) are in `Downloads\forma-private\premium-secrets.txt`. That file is **not** in GitHub. Keep it private.

---

## 1. Stripe (takes the payments)
1. Sign up at **dashboard.stripe.com**. Stay in **Test mode** (toggle at the top) for now.
2. Go to **Developers → API keys** and copy the **Secret key** (`sk_test_…`). You'll paste it into Cloudflare in step 3.
3. Go to **Settings → Billing → Customer portal** and click **Save** (the defaults are fine). This turns on the "Manage subscription" page.
4. Before real customers: fill in your business details, switch to **Live mode**, and repeat step 2 with the `sk_live_…` key. Also consider **Stripe Tax** for sales tax.

## 2. Anthropic (the AI)
1. Go to **console.anthropic.com**, add credit, and create an API key (`sk-ant-…`).
2. Under **Limits**, set a **monthly spend limit** (for example $50). This is your safety net.

## 3. Cloudflare Worker (the server)
1. Sign up at **dash.cloudflare.com**. It's free.
2. Go to **Storage & Databases → KV → Create** and name it `forma`.
3. Go to **Compute (Workers) → Create → Start with Hello World**, name it `forma-premium`, then **Deploy**.
4. Click **Edit code**, replace everything with the contents of `server/worker.js`, then **Deploy**.
5. Go to **Settings → Bindings → Add → KV namespace**. Set the variable name to `FORMA_KV` and the namespace to `forma`.
6. Go to **Settings → Variables and Secrets** and add:

   | Name | Type | Value |
   |---|---|---|
   | `ANTHROPIC_API_KEY` | Secret | your `sk-ant-…` key |
   | `STRIPE_SECRET_KEY` | Secret | your `sk_test_…` key (later `sk_live_…`) |
   | `TOKEN_SECRET` | Secret | from `premium-secrets.txt` |
   | `FREE_CODES` | Secret | from `premium-secrets.txt` (add more, comma-separated) |
   | `APP_URL` | Text | `https://kleinstephen843-jpg.github.io/forma/` |
   | `DAILY_SCANS_PER_USER` | Text | `20` (optional) |
   | `DAILY_SCANS_TOTAL` | Text | `400` (optional; caps your daily AI spend) |

7. Copy the Worker's address, e.g. `https://forma-premium.<you>.workers.dev`.

## 4. Connect the app
Put that address in `js/config.js` as `LIVE_API`, then commit and push. (Or just tell Claude the address.)

## 5. Test
- With Stripe in test mode, start a trial using card `4242 4242 4242 4242`, any future date and any CVC.
- Scan a meal. Then open **Profile → Premium → Manage subscription** and cancel.
- Enter Mom's code on her phone under **Profile → Premium → Have a code?**

## 5b. After every redeploy: the one-command smoke check
In a terminal (needs Node, no key, spends nothing): `node server/smoke.mjs https://YOUR-WORKER.workers.dev`.
It lists every Kindstart feature as PASS or CHECK. "NOT IN THIS DEPLOY" means the old worker is still live: paste `server/worker.js` into the Worker again and Deploy. It also proves that non-members cannot reach any AI route and that the cost guard (monthly member budget, daily app ceiling, request size limits) is live.

### 5c. Do the Premium answers feel good? (about 20 calls, well under $0.10)
`FORMA_FREE_CODE=your-free-code node server/check-ai.mjs https://YOUR-WORKER.workers.dev` asks Ask Kindstart six normal questions, four it must refuse (medicine doses, crash diets, chest pain), describes four meals and asks for one new meal idea, and prints every answer for you to read, with PASS/CHECK marks for the mechanical rules. Your code is read from the environment only and never printed. Reading a label photo is not covered: try it once in the app with a real package. Do this once after the worker is redeployed and before anyone pays.

## 5d. Optional switch: "Try 3 scans free" (off by default)
Lets a stranger with no Premium try the AI meal scanner 3 times before deciding. It is OFF until you add one text variable in Cloudflare (Worker, Settings, Variables):
- `FREE_SCANS_ENABLED` = `true` turns it on. Remove it (or set it to anything else) and the app goes straight back to today's paywall.
- Optional: `FREE_SCANS_PER_DEVICE` (default 3, at most 10) and `FREE_SCANS_PER_IP` (default 6 a month, because a family can share one connection).
How it works, in plain words: the app makes a random id on the phone (nothing about the person). The worker counts scans against that id forever, and against the connection (IP) each month. Every free scan also counts toward the day's spend ceiling (`GLOBAL_DAILY_MICRO`), and a scan that fails is given back. The app only shows "3 free scans" when the worker says the switch is on. An old worker or any error means the app behaves exactly as before. Cost: about 2 cents a scan, so 3 free scans for a stranger is about 6 cents.
After you paste the worker and set the variable, run `node server/smoke.mjs` and open Add food, then Scan a photo on a phone that has no Premium.

## 5h. Trial codes (8 days free, only with a code)
Plain words: nobody gets a free trial unless they type (or tap a link with) a trial code. A code is a public promo word, like `LAUNCH`, or a creator's name. It is not a secret.
1. In Cloudflare, your worker, Settings, Variables, add a **text** variable `TRIAL_CODES` = `LAUNCH,ANNA` (comma separated, not case sensitive, letters and digits only, 3 to 20 each). To add or remove a code, edit this one line; no code change and no redeploy of the code is needed. If it is unset, nobody gets a trial.
2. Paste the new `server/worker.js` and deploy once (this task added the `/trial/check` route).
3. Give a creator a link like `https://kleinstephen843-jpg.github.io/forma/?code=ANNA`: it fills the code box on the paywall (she still taps "Use this code").
4. The checkout checks the code again on the server and starts the Stripe subscription with an 8-day trial. The code is saved on the Stripe subscription (metadata `trialcode`), so in Stripe you can see which creator brought each member. One trial per Kindstart account (a signed-in account that already had its trial is told so and can still subscribe). Stripe itself does not stop a person with a second email from a second trial.
5. Counts: with `STATS_TOKEN` set, `/stats` now also returns `trialCodes`: per code, per day, `trials` (started) and `paid` (first real payment seen; the worker notices it the next time that member's status is checked, so it can be a little late). No names, emails or ids.
Iphone app: Apple's offer codes do the same job; see `launch/APP_STORE.md`.

## 5e. Trial-ending and renewal reminder emails (Stripe sends them; nothing to build)
The worker already passes Stripe's trial end date to the app (`trialEnd`, from `/status`). Stripe itself can email people before the trial ends and before each renewal. Turn it on once, in Stripe (test mode first, then again in live mode):
1. Stripe Dashboard, Settings, Billing, Subscriptions and emails (https://dashboard.stripe.com/settings/billing/automatic), section "Email notifications and customer management".
2. Trial reminder: Stripe's own trial-ending email goes **7 days before** the trial ends (Stripe, same page). With an **8-day** trial that is day 1, which reads oddly, so leave **Send a reminder email 7 days before a free trial ends** OFF. I did not find a Stripe setting that changes the 7 days (not confirmed). The reminder people get instead is the app's Home note in the last 3 days, plus the date in Profile. Stripe also sends a `customer.subscription.trial_will_end` event 3 days before (it defaults to 3 days; Dashboard setting "Trial ending events", read 2026-12-06 at https://docs.stripe.com/billing/subscriptions/trials) and the worker can turn that event into a plain Kindstart email (section 5j, off by default).
3. Turn on **Send emails about upcoming renewals**. The days are set under "Prevent failed payments", "Upcoming renewal events".
4. Turn on **Send emails when card payments fail** (https://dashboard.stripe.com/revenue_recovery/emails) and **Send emails about expiring cards**.
5. Under the same page, make the email link go to the Stripe customer portal (the "Manage subscription" link), so a person can cancel in two taps.
6. Add your logo and colors under Settings, Branding so the emails look like Kindstart.
These emails only go to subscriptions that charge a card automatically, which is what Kindstart uses.
Source: Stripe, "Automate customer emails", https://docs.stripe.com/billing/revenue-recovery/customer-emails (read 2026-12-06).
**One date everywhere:** The app's own Home note appears in the last 3 days and the Profile line always shows the date. Both come from the same Stripe `trial_end`, so they always say the same day. `tests/trialdate.mjs` checks this.

## 5f. Optional switches: sign-up counts and friend codes (both off by default)
**Anonymous step counts** (`EVENTS_ENABLED` = `true`). The app tells the server only "someone reached step X". Steps: first screen of setup, setup finished, plan seen, paywall seen, trial started, first workout done, came back after 7 days. There is no name, id, email, cookie or token in it, and each phone reports each step once. Turn it on by adding the text variable `EVENTS_ENABLED` = `true`. If it is off (or the worker is old) the app tries once, hears "no", and stays quiet for a day.
To read the numbers, add a secret `STATS_TOKEN` (at least 16 random characters, keep it private). Then the owner can ask `/stats` for the last 1 to 30 days; nobody else can.
**Friend codes** (`REFERRALS_ENABLED` = `true`). A paying member can make up to 3 one-time codes (`FRIEND-XXXXXX`) in Profile, under "Share Kindstart with a friend". The row only appears once `PURCHASES_OPEN` is true in `js/config.js`. A code is checked once and used up. A friend code does NOT give a trial yet: the old free-trial wording is gone, and the app does not apply anything. Decision pending (asked in LOOP_LOG.md): should a friend code now give the 8-day trial? Leave this switch off.
Everything above does nothing until you add the variable, so redeploying the worker changes nothing by itself.

## 5g. Optional switch: App Store purchases in the iPhone app (off by default)
Built early for the January iPhone plan. Full steps, the Apple notice URL and what is not confirmed: `launch/APP_STORE.md`. In short: `APPSTORE_ENABLED` = `true` and `APPSTORE_BUNDLE_ID` = your bundle id (plus optional `APPSTORE_PRODUCT_IDS`). No Apple key or secret is needed. Off = those two routes answer "not found" and nothing else changes.

## 5j. Optional switch: Kindstart's own "your free days end soon" email (off by default)
Plain words: 3 days before a trial charges, Stripe tells the worker, and the worker emails the member in Kindstart's voice: the date, the price, and how to cancel in two taps. Needs email sending already working (section 6: `RESEND_API_KEY` + `MAIL_FROM`).
1. Stripe Dashboard, Developers, Webhooks, Add endpoint: URL `https://<your worker>.workers.dev/stripe/webhook`, event `customer.subscription.trial_will_end` only. Copy the **signing secret** (starts `whsec_`).
2. Cloudflare, your worker, Settings, Variables: add the **secret** `STRIPE_WEBHOOK_SECRET` (that value) and the **text** `TRIAL_EMAIL_ENABLED` = `true`. Paste the new `server/worker.js` and deploy.
3. In Stripe, Settings, Billing, "Trial ending events", leave it at 3 days (the default). Keep Stripe's own 7-day trial email OFF (section 5e) so nobody gets two.
4. Test in Stripe test mode: Webhooks, your endpoint, "Send test webhook". A test event has no real customer email, so the worker answers `noEmail` and sends nothing; to see a real email, start a test-mode trial with your own address and use Stripe's test clock to move 5 days ahead.
Safety: the worker checks Stripe's signature on the exact body and refuses anything older than 5 minutes, so nobody else can make it send email. With the switch off (or the secret missing) the address answers "not found". A repeated event sends one email, and the address is never stored. `tests/trialmail.mjs` checks all of this.

## 5k. The private influencer page: `stats.html` (NEEDS MANUAL WORKER REDEPLOY once, for the month totals)
Plain words: one page only you use. It shows, for each trial code, how many people started a trial, how many paid, and the percent, by month and by day. Type "dollars per paying member" and it works out what each creator is owed for a month, and a button saves that month as a spreadsheet file (CSV). No names, emails or ids anywhere.
1. Needs `STATS_TOKEN` (a long secret text you choose, at least 16 characters) set as a **secret** on the worker (section 5f). That is the password.
2. Paste the new `server/worker.js` and deploy once. It adds month totals per code (`/stats` now also returns `trialMonths`, and `codesOnly` skips the sign-up counts). Counts start the day you deploy; days before that exist only in the daily numbers.
3. Open `https://kleinstephen843-jpg.github.io/forma/stats.html` on your computer or phone. Nothing in the app links to it, and search engines are told to skip it. Type the password; it is kept only while that browser tab is open (never in the web address), and "Lock this page" forgets it.
4. Pay what is owed after each month ends: pick the month, type the dollars, check the total, download the file, pay your creators yourself. The page never pays anyone. An old worker without the new route still works: the page adds up the last 30 days itself.
5. Use `marketing/INFLUENCER_AGREEMENT.md` as the one-page agreement.

## 5i. How to see the real first-visit speed on the live site (baseline from 2026-12-06)
Baseline (Chromium, 390x844, slow 4G of 1.6 Mbit/s and 150 ms, `node tools/speed.mjs`, before gzip): first visit **3.9 s** to first content (was 5.3 s before the speed pass), about 824 KB; repeat visit 0.2 to 0.4 s; offline works. The live site gzips, so your numbers should be lower.
- **On a computer (easiest):** open the live site in Chrome, right-click, Inspect, tab **Network**, tick **Disable cache**, set the speed menu to **Slow 4G** (Chrome calls the menu "No throttling"; "Slow 4G" is in the list), reload, and read **Finish** and **DOMContentLoaded** at the bottom. Then untick Disable cache and reload for the repeat visit.
- **On the iPhone:** Settings, Apps, Safari, Advanced, **Web Inspector** on; connect the phone to a Mac and use Safari's Develop menu. Without a Mac: turn on Low Data Mode or use a poor signal and watch how long the first screen takes by eye. Menu names change between iOS versions (not confirmed for your version).
- Compare against the 3.9 s baseline. If the live number is much worse, tell Claude which page and which network.

## Notes
- **Trials:** Stripe doesn't stop the same person from starting a second trial with a new email. Watch for this as you grow.
- **iPhone home-screen app:** checkout opens in Safari. When she comes back to the app, it unlocks by itself. If not, she taps **"I've finished checkout"**.
- **Costs:** each scan costs about 1–3¢ of Anthropic credit. At $8.28/month, a member scanning 3 meals a day costs you about $1–3 a month, so heavy scanners leave a thin margin.

## 6. Turn on accounts (email-code sign-in + backup/sync): the owner's checklist
The app already has sign-in built in. It stays hidden until the server can send email, so nothing changes for anyone until you finish this list. Allow about 45 minutes, mostly waiting for DNS. Prices below were read from the official pages on 2026-12-06 and can change; recheck before paying.

**Why a domain:** every email service needs a domain you own to send from; a plain Gmail address cannot be the sender. The domain is only for email. Keep the app on its current address (moving it would leave each phone's data behind).

**Which email service (recommended: Resend)**
| Service | Free plan | Next step up | Notes |
|---|---|---|---|
| **Resend** (recommended) | 3,000 emails/month, 100/day, 3 domains (resend.com/pricing, read 2026-12-06) | Pro $20/month, 50,000 emails | Simplest. Kindstart's worker already speaks to it. Needs only two settings. |
| Cloudflare Email Service | Beta. On the Workers Free plan it only sends to addresses you verified in your own account, so it cannot email customers; sending to anyone needs Workers Paid ($5/month) (developers.cloudflare.com/email-service, read 2026-12-06; its prices were not shown, so not confirmed) | not confirmed | Everything stays inside Cloudflare. The worker supports it through a binding named `EMAIL`. Pick this only if you move to Workers Paid anyway. |
| Brevo | not confirmed (pricing page would not load) | not confirmed | Not wired into the worker; would need new code. Skip for now. |

100 emails a day is about 100 sign-ins a day (one code each). Past that, move to Resend Pro.

**Steps**
1. **Buy a domain** (about $10-15/year), e.g. Cloudflare dashboard → Domain Registration. Any name works, e.g. `formafit.app`.
2. **Sign up at resend.com** (free). Domains → Add Domain → enter your domain.
3. **Add the DNS records** Resend shows you (usually 1 TXT for SPF, 1 TXT for DKIM, 1 MX) in Cloudflare → your domain → DNS → Records. Set Proxy to "DNS only" (grey cloud). Wait until Resend says **Verified** (minutes to a few hours).
4. In Resend → API Keys → create a key with **Sending access** only. Copy it once.
5. Cloudflare → Workers & Pages → **forma-premium** → Settings → Variables and Secrets. Add:
   | Name | Type | Value |
   |---|---|---|
   | `RESEND_API_KEY` | Secret | the key from step 4 |
   | `MAIL_FROM` | Text | `Kindstart <hello@yourdomain.com>` (the domain from step 1) |
6. **Deploy the latest worker:** Edit code → replace everything with the current `server/worker.js` → Deploy. (Accounts, devices, change email, Premium on the account and the daily streak all need this newest file; the old worker keeps working but hides sign-in.)
7. **The 5-minute test** (use your own email):
   1. Open `https://<your-worker>.workers.dev/auth/config` in a browser. It should say `"enabled":true`. If it says false, a secret name is misspelled or the deploy did not save.
   2. Open Kindstart in a fresh private window → Profile → Account → Create account. A 6-digit code should arrive within a minute (check spam the first time).
   3. Enter it. Profile should say "Signed in as … · Everything is backed up".
   4. Log a meal, then open Kindstart in a second browser or on a second phone, sign in with the same email, and see the meal.
   5. Profile → Signed-in devices should list both. Try "Sign out everywhere" on one.
8. Optional later: `PHOTOS_ENABLED` and `PHONE_VERIFY_ENABLED` are separate switches with their own notes (`server/PHOTOS_SYNC.md`, `server/PHONE_VERIFY.md`). Leave them off for launch.

**To turn accounts off again:** delete `MAIL_FROM` (or `RESEND_API_KEY`) in Variables and Secrets. Within a minute `/auth/config` says `enabled:false` and sign-in disappears from the app. Nothing is deleted: saved accounts stay in KV and come back when you add the setting again. Everyone's data also stays on their own phone.

**What happens to Mom's data:** she opens Kindstart as usual and everything is still there. When she chooses "Back up your progress to your account" she types her email, then the 6-digit code. Her phone's data is copied up to her account. Nothing is moved off her phone and nothing is lost or reset. If she later gets a new phone or deletes the app, she signs in with the same email and it all comes back. If she never signs in, nothing changes.

Notes:
- Synced data lives in the same `FORMA_KV` namespace (`acct:`, `data:`, `otp:` and `rl:` keys). Progress photos are never uploaded.
- Cloudflare's free KV plan allows 1,000 writes a day. Each sign-in uses a few writes and each sync one or two. Past roughly 200 active users, switch Workers to the $5/month paid plan.
