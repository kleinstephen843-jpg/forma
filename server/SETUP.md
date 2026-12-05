# Turning on FORMA Premium

Premium lets anyone scan meals with AI for **$8/month, or $109.99/year ($64.99 for the first year), with the first month free**. You need two free accounts. The steps take about 20 minutes.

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

## Notes
- **Trials:** Stripe doesn't stop the same person from starting a second trial with a new email. Watch for this as you grow.
- **iPhone home-screen app:** checkout opens in Safari. When she comes back to the app, it unlocks by itself. If not, she taps **"I've finished checkout"**.
- **Costs:** each scan costs about 1–3¢ of Anthropic credit. At $8/month, a member scanning 3 meals a day costs you about $1–3 a month, so heavy scanners leave a thin margin.

## 6. Turn on accounts (email-code sign-in + backup/sync)
The app already has sign-in built in. It stays hidden ("Accounts are coming soon") until the server can send email.
Every email service needs a **domain you own**; plain Gmail addresses can't be used as the sender.
1. **Buy a domain** (about $10–15/year), e.g. at Cloudflare → Domain Registration. Keep the app itself on its current address; the domain is only for sending email. (Moving the app to a new address would leave each phone's data behind.)
2. Sign up at **resend.com** (free: 3,000 emails/month, 100/day). Add your domain and copy the DNS records it gives you into Cloudflare DNS, then wait for "Verified".
3. In Resend, create an API key with "Sending access".
4. Cloudflare → Workers → **forma-premium** → Settings → Variables and Secrets:
   - `RESEND_API_KEY` (Secret): the key from step 3
   - `MAIL_FROM` (Text): `FORMA <hello@yourdomain.com>`
5. Paste the latest `server/worker.js` into the Worker editor and Deploy.
6. Test: on the app, Profile → Account → Sign in or create account.

Notes:
- Synced data lives in the same `FORMA_KV` namespace (`acct:`, `data:`, `otp:` and `rl:` keys). Progress photos are never uploaded.
- Cloudflare's free KV plan allows 1,000 writes a day. Each sign-in uses a few writes and each sync one or two. Past roughly 200 active users, switch Workers to the $5/month paid plan.
