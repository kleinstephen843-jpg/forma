# Progress photos in the account (Phase 22 B4)

Progress photos are the thing people most fear losing. Today they live only in this phone's IndexedDB
(`unfold-photos`), so deleting the app deletes them. This is the plan, the cost, and what is built.
**Everything is behind a server switch and is OFF until the owner turns it on.** Until then the app says plainly:
"Photos stay on this phone for now."

## Storage choice: Cloudflare R2
- Why: the worker already runs on Cloudflare; R2 is object storage with a binding (no keys to handle), private by default,
  and **no egress fees**.
- Price, read 2026-12-06 from <https://developers.cloudflare.com/r2/pricing/>: free each month 10 GB-month storage,
  1 million Class A (write) operations, 10 million Class B (read) operations; after that $0.015 per GB-month, $4.50 per
  million Class A, $0.36 per million Class B; egress free. Not confirmed: whether a payment method is required to enable R2
  on a free account (check the dashboard when switching on).
- Why not KV: values are capped at 25 MB but KV is priced and tuned for small reads; photos belong in R2.

## Limits (set in `server/worker.js`)
| Limit | Value | Why |
|---|---|---|
| Per photo | 450 KB | The phone already shrinks every photo to 1080px JPEG (about 120-300 KB). |
| Photos per account | 120 | About 2 a week for a year. |
| Per account total | 40 MB | 120 x ~330 KB. |
| Uploads | 300 per account per hour | Stops a stuck loop. |
Cost check: 1,000 members at the 40 MB ceiling is 40 GB = about $0.45 a month after the free 10 GB. Typical use is far less.

## Privacy and paths
- Objects live at `p/<accountId>/<photoId>`. The account id is the keyed hash already used for the account, never the email.
- Every request needs a valid `FA1` session; the path is built on the server from the session, so one account can never name
  another account's photo. Photo ids are checked to letters and digits only.
- Only JPEG, PNG or WebP data URLs are accepted. Photos are never public, never listed to anyone else, never read by AI.
- **Delete account** removes every object under the account's prefix, together with the account and its data.
- Deleting a photo on one phone deletes it from the account (a small queue remembers deletions until they are sent).

## How it works
1. Phone shrinks the photo (already: 1080px, JPEG 0.82) and saves it locally as always.
2. After a sync, and only when `/auth/config` says `photos: true`, the phone uploads photos the account doesn't have
   (up to 8 per pass, one at a time, quietly) and downloads photos the account has that this phone doesn't (a new phone).
3. Which photos exist is part of the normal synced data (`photos: [{id,date,note}]`), so notes and dates merge like everything else.
4. Failures are quiet and retried at the next sync. Offline: nothing happens until she is online.

## What the owner does to turn it on (about 5 minutes)
1. Cloudflare dashboard -> R2 -> create a bucket named `forma-photos` (may ask to add a payment method; the free tier stays free).
2. Worker -> Settings -> Bindings -> add an R2 bucket binding named `PHOTOS` pointing at `forma-photos`.
3. Add the text variable `PHOTOS_ENABLED` = `true`. Redeploy the worker.
4. To turn off again: set `PHOTOS_ENABLED` to anything else. The app goes back to "Photos stay on this phone for now" and nothing on a phone is deleted.
Also update `privacy.html` before switching on (B7 does this together with accounts).
