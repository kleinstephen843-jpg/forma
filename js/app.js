// Kindstart app shell: tabs, navigation, overlays.
import { html, render, useState, useEffect } from './lib.js';
import { store, useStore } from './store.js';
import { trackOf } from './track.js';
import { Icon, toast, confetti } from './ui.js';
import { checkPendingClaim } from './premium.js';
import { nav } from './nav.js';
import { captureSource } from './source.js';
import { capture as captureTester } from './tester.js';
import { installStreak, localDay } from './streak.js';
import { installEvents } from './events.js';
import { Onboarding } from './screens/onboarding.js';
import { Home } from './screens/home.js';
import { onDemandScreen, whenIdle } from './ondemand.js';
import { ErrorBoundary } from './errors.js';
import './account.js';
import { ConflictWatcher } from './screens/accountui.js';

// Nutrition (the food and recipe lists) is fetched the first time it is opened, and quietly when the phone is idle.
const Nutrition = onDemandScreen(() => import('./screens/nutrition.js'), (m) => m.Nutrition, 'Getting your food diary ready…');
// Workouts, Progress, Profile and the workout player are fetched the first time they are opened, and quietly when the phone is idle (Z3).
const Workouts = onDemandScreen(() => import('./screens/workouts.js'), (m) => m.Workouts, 'Getting your workouts ready…');
const Progress = onDemandScreen(() => import('./screens/progress.js'), (m) => m.Progress, 'Getting your progress ready…');
const Profile = onDemandScreen(() => import('./screens/profile.js'), (m) => m.Profile, 'Getting your profile ready…');
const Player = onDemandScreen(() => import('./screens/player.js'), (m) => m.Player, 'Getting your workout ready…');
const TABS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'nutrition', label: 'Nutrition', icon: 'bowl' },
  { id: 'workouts', label: 'Workouts', icon: 'dumbbell' },
  { id: 'progress', label: 'Progress', icon: 'chart' },
  { id: 'profile', label: 'Profile', icon: 'user' },
];

function App() {
  const state = useStore();
  { const tr = trackOf(state.profile); if (document.documentElement.getAttribute('data-track') !== tr) document.documentElement.setAttribute('data-track', tr); } // E7.1: the look follows the track
  const [route, setRoute] = useState(() => {
    const h = location.hash.slice(1);
    return TABS.some((t) => t.id === h) ? { tab: h, params: {} } : nav.state;
  });
  useEffect(() => { nav.state = route; }, []);
  useEffect(() => nav.listen(setRoute), []);

  if (!state.profile) return html`<${Onboarding} />`;
  if (state.active) return html`<${Player} />`;

  const Screen = { home: Home, nutrition: Nutrition, workouts: Workouts, progress: Progress, profile: Profile }[route.tab] || Home;
  return html`
    <div key=${route.tab + JSON.stringify(route.params || {})}>
      ${store.restored() && html`<div class="notice info" id="restored-note" role="status" style="margin:0 0 12px;border-radius:14px;align-items:center"><div style="flex:1">Your saved data could not be read, so we put back yesterday’s copy. Your recent entries from today may need adding again.</div><button class="btn ghost" style="min-height:48px" onClick=${() => store.dismissRestored()}>Got it</button></div>`}
      ${store.saveError() && html`<div class="notice err" id="storage-full" role="alert" style="margin:0 0 12px;border-radius:14px"><${Icon} name="alert" size=${18} /><div>Your phone’s storage is full, so recent changes may not be saved. Delete some progress photos or free up space on your phone.</div></div>`}
      <${Screen} params=${route.params} /></div>
    <nav class="tabbar" aria-label="Main">
      ${TABS.map((t) => html`<button class=${'tab' + (route.tab === t.id ? ' on' : '')}
          aria-current=${route.tab === t.id ? 'page' : null} onClick=${() => nav.go(t.id)}>
        <span class="pill"><${Icon} name=${t.icon} size=${24} stroke=${route.tab === t.id ? 2.2 : 1.9} /></span>
        ${t.label}
      </button>`)}
    </nav>
    <${ConflictWatcher} />`;
}

// Coming back from Stripe Checkout: finish unlocking, then tidy the address bar.
const ret = new URLSearchParams(location.search).get('premium');
if (ret) {
  history.replaceState(null, '', location.pathname + location.hash);
  if (ret === 'success') {
    toast('Payment received — unlocking Premium…');
    checkPendingClaim().then((ok) => { if (ok) window.dispatchEvent(new CustomEvent('unfold:premium-unlocked')); });
  }
}
window.addEventListener('unfold:premium-unlocked', () => { confetti(); toast('Kindstart Premium unlocked — happy scanning!'); });

try { captureSource(store); } catch {}
try { captureTester(undefined, localDay()); } catch {}
try { installStreak(store); } catch {}
try { installEvents(store); } catch {}
// Apple Health (iPhone app only): read it when the app opens and when she comes back to it.
if (window.Capacitor) import('./native.js').then(async (m) => { const { PUSH_OPEN } = await import('./config.js'); const st = store.get(); m.planNativeReminder(st.settings, { open: PUSH_OPEN, trainedToday: st.history.some((h) => h.date === new Date().toLocaleDateString('en-CA')) }); }).catch(() => {});
if (window.Capacitor) import('./health.js').then((m) => { m.refreshHealth(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') m.refreshHealth(); }); }).catch(() => {});
whenIdle(() => { Nutrition.preload(); whenIdle(() => { Workouts.preload(); Player.preload(); whenIdle(() => { Progress.preload(); Profile.preload(); import('./screens/getplan.js').catch(() => {}); import('./screens/activity.js').catch(() => {}); }); }); });
document.getElementById('app').replaceChildren(); // drop the "Kindstart" start-up logo; left in place it added a blank screen at the bottom of every page
render(html`<${ErrorBoundary}><${App} /></${ErrorBoundary}>`, document.getElementById('app'));

// expose for debugging in dev tools
window.unfold = { store, nav };
