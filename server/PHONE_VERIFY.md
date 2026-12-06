# Phone-number verification (Phase 22 B6b): research, cost and what is built

**Status:** built, tested with a fake sender, **OFF** (needs a manual worker redeploy, a provider account and `PHONE_VERIFY_ENABLED=true`). Email sign-in is unchanged and always works on its own. A phone number is only an *extra* proof added to an account that is already signed in with email. It is never used to sign in or to recover an account.

## Recommendation (short)
**Do not switch this on for launch.** The email code already proves she owns her account, and a US text costs real money, needs carrier registration, and is the number-one target for "SMS pumping" fraud. Turn it on only if Apple or a customer really asks for a phone option. If you do, use Twilio's plain Messages API (what the code calls), with the caps below.

## Real prices (read 2026-12-06, official Twilio pages; prices may change without notice)
- US outbound SMS: **$0.0083 per segment**, plus carrier fees per message: AT&T $0.0035, T-Mobile $0.0045, Verizon $0.005, other carriers $0.0042 (long code). A failed message adds $0.001. Source: https://www.twilio.com/en-us/sms/pricing/us
- Twilio Verify (their managed code product): **$0.05 per successful verification plus $0.0083 per SMS (US)**; the page says the base fee includes automated SMS-pumping protection ("Fraud Guard"). Whether carrier fees are added on top of Verify: **not confirmed**. Source: https://www.twilio.com/en-us/verify/pricing
- US sender registration: anyone sending SMS from a regular 10-digit number to US phones **must register for A2P 10DLC (a Brand and a Campaign)**. The one-time and monthly fees and the approval time are **not confirmed** (the page defers to a separate fees article and gives no timing). Unregistered traffic gets extra carrier fees. Source: https://www.twilio.com/docs/messaging/compliance/a2p-10dlc
- Toll-free and short-code alternatives: their own verification and fees were **not confirmed** here.

## Cost per sign-up (what is confirmed)
| Route | Per code sent | Notes |
|---|---|---|
| Messages API (what the code uses) | about **$0.012 to $0.013** ($0.0083 + $0.0035 to $0.005 carrier) | plus registration fees (not confirmed) and a phone number rental (not confirmed). A person who needs 2 tries costs about 2.5 cents. |
| Verify | **$0.05 + $0.0083** (about **6 cents**), only when the code is approved | managed fraud protection included; carrier fee treatment not confirmed |
At the rate of 1,000 phone sign-ups a month this is roughly $12 to $13 (Messages API) or $58 (Verify), before registration fees.

## SMS-pumping and abuse: the real risk and the protections built in
Pumping = bots ask for codes to numbers the attacker profits from, and you pay for every text. Protections in `server/worker.js` (all tested in `tests/phone-server.mjs`):
- Only possible from a **signed-in** account (a bot has to make an email account first, which itself costs it an emailed code and is rate-limited).
- **US numbers only** (+1, valid area code, no 555 or repeated digits), so premium international routes cannot be hit.
- Limits: **3 texts per number per day, 5 per account per hour, 10 per IP per hour**, and a **hard daily cap on all texts** (`SMS_DAILY_CAP`, default 200 = about $2.60 a day worst case).
- Codes are 6 digits, expire in 10 minutes, die after 5 wrong tries. One number belongs to one account.
- The number is stored only as a keyed hash plus the last 2 digits for display. It is removed when the person removes it or deletes the account.
- Provider errors become a plain message; the provider token is never logged.
Also set a **spending limit/alert** in the Twilio console; that is the last line of defence and only you can set it.

## What is built
- Worker routes `/account/phone/start`, `/account/phone/verify`, `/account/phone/remove`; `/auth/config` reports `phone: true` only when the flag and a provider are both set. Old deployed worker: nothing changes.
- Provider adapter `sendSms`: Twilio Messages API by default (secrets `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, text `SMS_FROM`), or any object bound as `SMS` with `send({to, body})` (used by tests).
- **No screen in the app yet**, on purpose: nothing should offer a feature that is off. If you switch it on, ask Claude to add the Profile "Add a phone number" row.

## To switch on later (owner)
1. Twilio account, buy a number, register A2P 10DLC (or toll-free verification), wait for approval.
2. Worker settings: secrets `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`; text `SMS_FROM`, `PHONE_VERIFY_ENABLED=true`, optional `SMS_DAILY_CAP`.
3. Set a Twilio spend limit. Redeploy the worker.
To turn off: set `PHONE_VERIFY_ENABLED` to anything else.
