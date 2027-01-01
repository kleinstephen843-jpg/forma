// Kindstart service worker: offline app shell + runtime cache for CDN libraries.
const VERSION = 'forma-v451';
const SHELL = [
  './', './index.html', './manifest.webmanifest', './css/app.css', './privacy.html', './terms.html',
  './js/app.js', './js/theme.js', './js/source.js', './js/ondemand.js', './js/screens/askcard.js', './js/streak.js', './js/points.js', './js/screens/levelui.js', './js/friends.js', './js/screens/friendsui.js', './js/challenge.js', './js/screens/challengeui.js', './js/push.js', './js/native.js', './js/events.js', './js/screens/streakui.js', './js/errors.js', './js/lib.js', './js/vendor/preact-htm.js', './js/nav.js', './js/store.js', './js/calc.js', './js/clean.js', './js/today.js', './js/ui.js', './js/charts.js',
  './js/anatomy.js', './js/weekcard.js', './js/workoutcard.js', './js/prep.js', './js/weightavg.js', './js/cardio.js', './js/screens/cardioui.js', './js/checklist.js', './js/screens/checklistui.js', './js/first30.js', './js/screens/first30ui.js', './js/capable.js', './js/results.js', './js/recap.js', './js/screens/recapui.js', './js/moments.js', './js/screens/momentsui.js', './js/screens/capableui.js', './js/posing.js', './js/screens/posingui.js', './js/checkin.js', './js/screens/checkinui.js', './js/screens/prepui.js', './js/demos.js', './js/demo_poses.js', './js/data/gentle.js', './js/data/recipes.js', './js/data/recipes-deep.js', './js/data/recipes-more.js', './js/data/recipes-med.js', './js/data/recipes-pan.js', './js/data/recipes-week.js', './js/data/recipes-ideas.js', './js/data/recipes-tags.js', './js/screens/recipeview.js', './js/data/why.js', './js/data/resets.js', './js/programs.js', './js/library.js', './js/progression.js', './js/lifts.js', './js/measures.js', './js/recovery.js', './js/screens/recoveryui.js', './js/awake.js', './js/swap.js', './js/notes.js', './js/goalweight.js', './js/myfoods.js', './js/screens/swap.js', './js/planprogress.js', './js/milestones.js', './js/reminders.js', './js/welcomeback.js', './js/firstweek.js', './js/sundayplan.js', './js/ai.js', './js/barcode.js', './js/protein.js', './js/backup.js', './js/track.js', './js/voice.js', './js/names.js', './js/tester.js', './js/screens/testerui.js', './js/mealideas.js',
  './js/scantrust.js', './js/photos.js', './js/config.js', './js/premium.js', './js/iap.js', './js/health.js', './js/healthcalc.js', './js/screens/healthui.js', './js/screens/premiumui.js', './js/coach.js', './js/describe.js', './js/weeknote.js', './js/adapt.js', './js/fridge.js', './js/premiumuse.js', './js/screens/fridgeui.js', './js/screens/askui.js', './js/merge.js', './js/photosync.js', './js/account.js', './js/screens/accountui.js',
  './js/data/exercises.js', './js/data/videos.js', './js/data/faq.js', './js/screens/faqui.js', './js/data/exercises-lift.js', './js/data/exercises-lift2.js', './js/data/liftprograms.js', './js/liftprograms.js', './js/data/foods.js', './js/data/foods_more.js', './js/data/foods_extra.js',
  './js/screens/onboarding.js', './js/screens/getplan.js', './js/screens/programs.js', './js/screens/basics.js', './js/screens/home.js', './js/screens/nutrition.js',
  './js/screens/workouts.js', './js/screens/planner.js', './js/screens/player.js',
  './js/screens/progress.js', './js/screens/profile.js', './js/activities.js', './js/historyedit.js', './js/screens/activity.js',
  './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never cache API calls.
  if (url.hostname === 'api.anthropic.com') return;
  // Recipe videos are streamed with Range requests; let the browser handle them directly.
  if (/\/media\/recipes\//.test(url.pathname)) return;
  const isLib = /cdn\.jsdelivr\.net|esm\.sh|fonts\.(googleapis|gstatic)\.com/.test(url.hostname);
  if (url.origin === location.origin) {
    // Network first for app files so updates arrive; fall back to cache offline.
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
  } else if (isLib) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
        return res;
      }))
    );
  }
});

// E2.3: Web Push. The message carries no data: the text is fixed and warm, and the server sends at most one a day.
self.addEventListener('push', (e) => {
  e.waitUntil(self.registration.showNotification('Kindstart', { body: "Today's 10 minutes is ready.", icon: './icons/icon-192.png', tag: 'kindstart-nudge' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => (cs[0] ? cs[0].focus() : self.clients.openWindow('./'))));
});
