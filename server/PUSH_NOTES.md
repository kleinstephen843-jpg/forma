# Design note: real web push reminders (for later, needs a worker redeploy)

Status: **not built.** Kindstart is private, so reminders today are (1) the calendar file in Profile -> Calendar reminders and (2) the Home "Today" nudge.

## Why not now
iOS only allows web push for a web app installed to the Home Screen (iOS 16.4+), and it needs a server to send the message. That means a worker change and the owner's redeploy.

## Plan when the owner is ready
1. Generate a VAPID key pair once. Keep the private key as a worker secret (never in the repo).
2. App: after she taps "Remind me" in Profile, call `registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })` and POST the subscription plus her workout days and chosen time to `/push/subscribe`. Store only that, keyed by a random device id (no name, no email).
3. Worker: a Cron Trigger runs every 15 minutes, finds subscriptions whose local time matches, and sends one short message ("Your workout is waiting whenever you are ready"). Never more than one message a day. Remove a subscription on a 410 reply.
4. Service worker: add `push` and `notificationclick` handlers that open Kindstart.
5. Controls: one switch in Profile to turn it off (calls `/push/unsubscribe`). Copy stays warm, with no guilt and no streak threats.

## Open questions for the owner
- Cloudflare cron triggers and KV are on the free plan, but check current limits before launch.
- Add a line to the privacy page about the subscription being stored.
