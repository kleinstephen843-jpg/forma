# Cloud backup: design note (not built yet)

Goal: a lost or broken phone should not lose Mom's data. Nothing here is live
today, and nothing here changes prices, purchases or the data shape.

## What already exists (so we don't build it twice)
- **Accounts + sync** (`js/account.js`, `/sync/pull`, `/sync/push` in `server/worker.js`):
  sign in with an email code; the whole `unfold:v1` data (minus device-only bits) is
  stored in KV as `data:<id>`, max 3 MB, with conflict detection (`base`/`updatedAt`).
  It is hidden until the owner has a domain and Resend set up (SETUP.md step 6).
- **Manual backup file** (`js/backup.js`): Save to Files/Notes/email, optional photos,
  3-step restore. Works today with no server. **This is her real safety net now.**

So a "cloud backup" is mostly *already designed* as account sync. What is missing:
1. The server can read the data (it is plain JSON in KV).
2. Progress photos are not backed up (too big for KV values).
3. It is tied to accounts, which are hidden until launch.

## Proposal (small, in order; stop after any step)

### Step A: Make the existing account backup private (recommended first)
Encrypt on the phone before `/sync/push`, so the server only stores ciphertext.
- Web Crypto, no library: PBKDF2 (SHA-256, 310,000 rounds, random 16-byte salt) →
  AES-GCM 256, random 12-byte IV per push.
- Stored value: `{ v: 1, salt, iv, ct }` (base64). `updatedAt` / `base` conflict logic is
  unchanged because the server never looks inside.
- **Passphrase is separate from the email code**, chosen once in a "Protect my backup"
  sheet in plain words ("Pick 4 easy words you'll remember. If you lose them, we can't
  open your backup. Your phone still has everything."). Never sent anywhere. Optionally
  kept on the phone (localStorage) so syncing is silent; needed again only on a new phone.
- Honest trade-off, shown in the UI: forgotten passphrase = backup unreadable. The manual
  backup file remains the second safety net, so the sheet nudges "Also save a file".
- Worker change **[REDEPLOY]**: only to raise `MAX_DATA_BYTES` slightly for the base64
  overhead (~+34%) and accept `{v,salt,iv,ct}` instead of a plain object. The app must
  keep working with the old worker: the old worker accepts any JSON object under 3 MB, so
  an encrypted envelope already passes. Plain data larger than ~2.2 MB would then fail on
  the old worker, so check size first and fall back to "too big, save a file" (existing
  message).
- Client reads `data.v === 1 && data.ct` → decrypt; otherwise treat as the old plain format
  (so existing synced accounts keep working and are upgraded on their next push).

### Step B: Photos (only if A is solid)
Photos are the large part. KV values max 25 MB each, but writes are slow and photos
dominate size.
- Resize on the phone to ~1000 px JPEG (~120 KB each), encrypt each with the same key,
  upload one KV value per photo (`photo:<id>:<n>`), index list stored in the encrypted
  data blob.
- Cap: 30 photos per account, with a friendly "Backup is full" message.
- Needs new worker routes `/photo/put`, `/photo/get`, `/photo/list`, `/photo/delete`
  **[REDEPLOY]**, rate-limited like `/sync/push`. Without them the app simply skips photos
  and keeps the "photos stay on this phone" note.

### Step C: Alternatives considered and rejected
- **Server-side encryption with a worker secret:** simpler, but the owner could read her
  data, and a leaked secret exposes everyone. Rejected.
- **iCloud / Google Drive:** needs native app or OAuth and keys. Revisit with the App Store
  wrapper (see `launch/APP_STORE.md` once written).
- **Tying backup to the Premium token instead of an email account:** the token is a
  bearer secret that can be shared, and has no recovery path. Accounts are the better key,
  and Premium already follows the account (`linkPremium`).

## Why not built this run
It needs the owner to finish accounts first (domain + email sending), changes the sign-in
flow's trust story, and the encryption passphrase UX must be tested on a real iPhone with
Mom. Building crypto without a way to roll it out is risk without benefit while the app is
private and the manual backup file works.

## Owner checklist before anyone builds it
1. Accounts live (SETUP.md step 6).
2. Decide: is "forgot passphrase = backup lost" acceptable? (Recommended: yes, plus the
   manual file as a fallback.)
3. Decide if photos are in scope (Step B) or stay on the phone.

## Test plan when built
- Round trip: encrypt → push → pull → decrypt equals original (unit test with Node's
  `crypto.webcrypto`).
- Wrong passphrase gives a friendly message, never a blank screen or data change.
- Old plain `data:<id>` still loads; first push upgrades it.
- Backup of a 2 MB state stays under the worker limit.
