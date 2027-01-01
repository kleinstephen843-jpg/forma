// PROFILE: personal info, goals & targets, AI scanner setup, units, backup, reset.
import { html, useState, useRef, useEffect } from '../lib.js';
import { PremiumPanel } from './premiumui.js';
import { AskCard } from './askcard.js';
import { AccountPanel } from './accountui.js';
import { FriendsPanel } from './friendsui.js';
import { lastError } from '../errors.js';
import { signedIn } from '../account.js';
import { useStore, store } from '../store.js';
import { nav } from '../nav.js';
import { storedCounts } from '../calc.js';
import { startFirst30 } from '../first30.js';
import { startCapable } from '../capable.js';
import { buildBackup, parseBackup, photoSizeMB } from '../backup.js';
import { allPhotos, putPhoto } from '../photos.js';
import { TRACKS, trackOf, trackLabel } from '../track.js';
import { Icon, Sheet, NumInput, Seg, toast, Confirm, Notice, InfoTip, fitName } from '../ui.js';
import { clampNum, cleanText } from '../clean.js';
import {
  GOALS, goalLabel, isMinor, calorieFloor, MINOR_FLOOR_NOTE, ACTIVITY, suggestTargets, currentTargets, latestProfile, heightLabel, weightOut, wUnit, CM_PER_IN, lbToKg, DOW, ymd,
} from '../calc.js';
import { buildIcs, workoutDays } from '../reminders.js';
import { nativeRemindersAvailable, enableNativeReminders, disableNativeReminders, planNativeReminder } from '../native.js';
import { asksNudge, nudgePlan, NUDGE_HOURS, canOfferPush, enablePush, disablePush, syncPush } from '../push.js';
import { PUSH_OPEN, PREMIUM_API, NO_LIVE_CALLS } from '../config.js';
import { HealthProfile } from './healthui.js';
import { PrepSheet, MacrosSheet } from './prepui.js';
import { prepOn, phaseLabel, prepOf, PREP_SAFETY } from '../prep.js';
import { EQUIP_OPTIONS, DIETS, EXPERIENCE } from './onboarding.js';

const Row = ({ icon, label, value, onClick }) => html`<button class="u-wl list-item" onClick=${onClick}>
  <span class="thumb" style="width:40px;height:40px;border-radius:12px"><${Icon} name=${icon} size=${20} /></span>
  <span class="grow"><b>${label}</b>${value && html`<div class="tiny">${value}</div>`}</span><${Icon} name="right" size=${18} /></button>`;
const THEME_LABEL = { auto: 'Match my phone', light: 'Light', dark: 'Dark' };

export function Profile({ params = {} }) {
  const s = useStore();
  const p = s.profile;
  const [sheet, setSheet] = useState(params.open === 'backup' ? 'backup' : null);
  const [theme, setThemeState] = useState(() => (window.KindstartTheme ? window.KindstartTheme.get() : 'auto'));
  const setTheme = (v) => { if (window.KindstartTheme) window.KindstartTheme.set(v); setThemeState(v); };
  useEffect(() => {
    if (params.open === 'premium') document.getElementById('premium')?.scrollIntoView({ behavior: 'smooth' });
  }, []);
  const t = currentTargets(s);
  const lp = latestProfile(s);
  const goal = GOALS.find((g) => g.id === p.goal);

  return html`<div class="screen">
    <div class="topbar"><div><div class="eyebrow">Profile</div><h1 style=${fitName(p.name, '2.125rem')}>${p.name}</h1></div></div>

    <div class="hero-card">
      <div class="row between u-wrap" style="align-items:flex-start;gap:12px"><div style="min-width:0"><div class="small">Goal</div><h2 style="color:#FFFFFF">${goal?.emoji} ${goal && goalLabel(goal, p)}</h2></div>
        <button class="btn white sm" style="flex:none;white-space:nowrap" onClick=${() => setSheet('edit')}>Edit</button></div>
      <div class="grid3 mt16">
        <div><div class="small">Age</div><b>${p.age}</b></div>
        <div><div class="small">Height</div><b>${heightLabel(p.heightCm, p.units)}</b></div>
        <div><div class="small">Weight</div><b>${s.settings.hideNumbers ? 'Hidden' : weightOut(lp.weightKg, p.units) + ' ' + wUnit(p.units)}</b></div>
      </div>
    </div>

    <div class="section-title"><h2>Daily targets</h2><button class="link" onClick=${() => setSheet('targets')}>Adjust</button></div>
    <div class="card">
      ${s.settings.hideNumbers ? '' : html`<div class="row between u-wrap"><span class="small">Calories</span><b class="u-fs125">${t.calories.toLocaleString()} kcal</b></div>`}
      <div class=${'grid3 f3 center' + (s.settings.hideNumbers ? '' : ' mt12')}>
        <div><div class="tiny">Protein</div><b style="color:var(--protein-text)">${t.protein} g</b></div>
        <div><div class="tiny">Carbs</div><b style="color:var(--carbs-text)">${t.carbs} g</b></div>
        <div><div class="tiny">Fat</div><b style="color:var(--fat-text)">${t.fat} g</b></div>
      </div>
      <div class="tiny mt12">${s.targets.auto !== false ? 'Calculated for you · updates when you log a new weight' : 'Custom targets'}</div>
    </div>

    <${AccountPanel} />
    <${FriendsPanel} s=${s} />


    <div class="section-title"><h2>Settings</h2></div>
    <div class="card" style="padding:4px 16px">
      <${Row} icon="ruler" label="Units" value=${p.units === 'metric' ? 'Kilograms & centimeters' : 'Pounds & feet/inches'} onClick=${() => setSheet('units')} />
      <${Row} icon=${theme === 'dark' ? 'moon' : 'sun'} label="Appearance" value=${THEME_LABEL[theme] || THEME_LABEL.auto} onClick=${() => setSheet('theme')} />
      <button class="list-item" style="width:100%;text-align:left;min-height:56px;border-top:1px solid var(--line);background:none;border-left:0;border-right:0;border-bottom:0;font:inherit;color:inherit" role="switch" aria-checked=${!!s.settings.gentle}
        onClick=${() => store.update((st) => { st.settings.gentle = !st.settings.gentle; })}>
        <span class="grow"><b>Gentle mode</b><div class="small">Show easier chair or wall versions first</div></span>
        <span style=${'flex:none;width:52px;height:30px;border-radius:15px;position:relative;background:' + (s.settings.gentle ? 'var(--sage)' : 'var(--line)')}><span style=${'position:absolute;top:3px;width:24px;height:24px;border-radius:50%;background:#FFFFFF;transition:left .15s;left:' + (s.settings.gentle ? '25px' : '3px')}></span></span>
      </button>
      <button class="list-item" style="width:100%;text-align:left;min-height:56px;border-top:1px solid var(--line);background:none;border-left:0;border-right:0;border-bottom:0;font:inherit;color:inherit" role="switch" aria-checked=${!s.settings.noWarmup}
        onClick=${() => store.update((st) => { st.settings.noWarmup = !st.settings.noWarmup; })}>
        <span class="grow"><b>Warm-up and <span class="u-nw">cool-down</span></b><div class="small">A few easy stretches before and after workouts</div></span>
        <span style=${'flex:none;width:52px;height:30px;border-radius:15px;position:relative;background:' + (!s.settings.noWarmup ? 'var(--sage)' : 'var(--line)')}><span style=${'position:absolute;top:3px;width:24px;height:24px;border-radius:50%;background:#FFFFFF;transition:left .15s;left:' + (!s.settings.noWarmup ? '25px' : '3px')}></span></span>
      </button>
      ${['lift', 'prep'].includes(trackOf(p)) && html`<button class="list-item" id="effort-sets" style="width:100%;text-align:left;min-height:56px;border-top:1px solid var(--line);background:none;border-left:0;border-right:0;border-bottom:0;font:inherit;color:inherit" role="switch" aria-checked=${!!s.settings.effortSets}
        onClick=${() => store.update((st) => { st.settings.effortSets = !st.settings.effortSets; })}>
        <span class="grow"><b>Reps left in the tank</b><div class="small">Note how many reps you had left after each set</div></span>
        <span style=${'flex:none;width:52px;height:30px;border-radius:15px;position:relative;background:' + (s.settings.effortSets ? 'var(--sage)' : 'var(--line)')}><span style=${'position:absolute;top:3px;width:24px;height:24px;border-radius:50%;background:#FFFFFF;transition:left .15s;left:' + (s.settings.effortSets ? '25px' : '3px')}></span></span>
      </button>`}
      <button class="list-item" style="width:100%;text-align:left;min-height:56px;border-top:1px solid var(--line);background:none;border-left:0;border-right:0;border-bottom:0;font:inherit;color:inherit" role="switch" aria-checked=${!s.settings.noSounds}
        onClick=${() => store.update((st) => { st.settings.noSounds = !st.settings.noSounds; })}>
        <span class="grow"><b>Sounds</b><div class="small">A soft chime when a rest is over</div></span>
        <span style=${'flex:none;width:52px;height:30px;border-radius:15px;position:relative;background:' + (!s.settings.noSounds ? 'var(--sage)' : 'var(--line)')}><span style=${'position:absolute;top:3px;width:24px;height:24px;border-radius:50%;background:#FFFFFF;transition:left .15s;left:' + (!s.settings.noSounds ? '25px' : '3px')}></span></span>
      </button>
      <button class="list-item" style="width:100%;text-align:left;min-height:56px;border-top:1px solid var(--line);background:none;border-left:0;border-right:0;border-bottom:0;font:inherit;color:inherit" id="hide-nums" role="switch" aria-checked=${!!s.settings.hideNumbers}
        onClick=${() => store.update((st) => { st.settings.hideNumbers = !st.settings.hideNumbers; })}>
        <span class="grow"><b>Hide calorie and weight numbers</b><div class="small">Meals and progress without the figures</div></span>
        <span style=${'flex:none;width:52px;height:30px;border-radius:15px;position:relative;background:' + (!!s.settings.hideNumbers ? 'var(--sage)' : 'var(--line)')}><span style=${'position:absolute;top:3px;width:24px;height:24px;border-radius:50%;background:#FFFFFF;transition:left .15s;left:' + (!!s.settings.hideNumbers ? '25px' : '3px')}></span></span>
      </button>
      <${HealthProfile} Row=${Row} />
      <${Row} icon="calendar" label="Calendar reminders" value="Add your workout days to your phone’s calendar" onClick=${() => setSheet('calendar')} />
      <${Row} icon="download" label="Back up & restore" value="Save a copy of your data" onClick=${() => setSheet('backup')} />
      <${Row} icon="heart" label="Tell us what to improve" value="Write a note and send it in a message" onClick=${() => setSheet('feedback')} />
      <${Row} icon="info" label="About Kindstart" value="Who made it, and how it works" onClick=${() => setSheet('about')} />
      <${Row} icon="lock" label="Privacy" value=${signedIn() ? 'On this phone + your account backup' : 'Your data stays on this phone'} onClick=${() => setSheet('privacy')} />
    </div>

    <div class="card mt12" style="padding:4px 16px">
      <div class="list-item"><span class="grow small">Equipment</span><span class="small" style="color:var(--ink-2);text-align:right">${(p.equipment || []).map((e) => EQUIP_OPTIONS.find((o) => o.id === e)?.label).join(', ')}</span></div>
      <div class="list-item nw-row"><span class="grow small nw-wide">Workout days</span><span class="u-ink2 small" style="text-align:right;min-width:0">${(p.workoutDays || []).map((d) => DOW[d]).join(', ')}</span></div>
      <div class="list-item"><span class="grow small">Eating style</span><span class="small" style="color:var(--ink-2);text-align:right">${[].concat(p.diet || []).join(', ')}</span></div>
      <button class="list-item u-mh48" id="track-row" style="width:100%;text-align:left;background:none;border:0;font:inherit;color:inherit" onClick=${() => setSheet('track')}><span class="grow small">Track</span><span class="u-ink2 small">${trackLabel(trackOf(p))}</span></button>
      ${trackOf(p) === 'gentle' && html`<button class="list-item u-mh48 nw-row" id="first30-row" style="width:100%;text-align:left;background:none;border:0;font:inherit;color:inherit" onClick=${() => { store.update((x) => { x.first30 = startFirst30(ymd()); }); toast('Your first 30 days start today. Look on Home.'); }}><span class="grow small nw-wide">Start my first 30 days</span><span class="u-ink2 small" style="text-align:right;min-width:0">${s.first30 && !s.first30.hidden ? 'On Home' : 'One small thing a day'}</span></button>`}
      ${trackOf(p) === 'gentle' && html`<button class="list-item u-mh48" id="capable-row" style="width:100%;text-align:left;background:none;border:0;font:inherit;color:inherit" onClick=${() => { store.update((x) => { x.capable = x.capable && !x.capable.off ? { ...x.capable, off: true } : { ...(x.capable || startCapable()), off: false }; }); toast(s.capable && !s.capable.off ? 'Weekly check-in is off.' : 'Weekly check-in is on. Look on Home.'); }}><span class="grow"><span class="small">Weekly "how capable do you feel"</span></span><span class="u-ink2 small">${s.capable && !s.capable.off ? 'On' : 'Off'}</span></button>`}
      ${prepOn(s) && html`<button class="list-item u-mh48" id="prep-row" style="width:100%;text-align:left;background:none;border:0;font:inherit;color:inherit" onClick=${() => setSheet('prep')}><span class="grow small">Show date and phase</span><span class="u-ink2 small">${phaseLabel(prepOf(p).phase) || 'Not set'}</span></button>`}
      ${prepOn(s) && html`<button class="list-item u-mh48" id="macros-row" style="width:100%;text-align:left;background:none;border:0;font:inherit;color:inherit" onClick=${() => setSheet('macros')}><span class="grow small">Macros by day type</span><span class="u-ink2 small">${Object.keys(prepOf(p).days || {}).length ? Object.keys(prepOf(p).days).length + ' set' : 'Not set'}</span></button>`}
      ${['lockin', 'lift'].includes(trackOf(p)) && html`<label class="list-item u-mh48" id="points-row"><span class="grow small">Show levels and points</span><input type="checkbox" style="width:22px;height:22px;flex:none;accent-color:var(--sage)" checked=${!s.settings.hidePoints} aria-label="Show levels and points" onChange=${(e) => store.update((st) => { st.settings.hidePoints = !e.target.checked; })} /></label>`}
      <div class="list-item"><span class="grow small">Experience</span><span class="u-ink2 small">${EXPERIENCE.find((x) => x.id === p.experience)?.label}</span></div>
    </div>

    <div class="section-title" id="premium"><h2>Premium</h2></div>
    <${PremiumPanel} />
    <${AskCard} />
    <button class="u-danger btn ghost block mt24" onClick=${() => setSheet('reset')}>Erase all data</button>
    <p class="tiny center"><a href="privacy.html" target="_blank" rel="noopener">Privacy policy</a> · <a href="terms.html" target="_blank" rel="noopener">Terms of service</a></p>
    <p class="tiny center">Kindstart · v1.1 · Not medical advice. Check with a doctor before starting a new exercise or diet plan.</p>

    ${sheet === 'edit' && html`<${EditProfileSheet} onClose=${() => setSheet(null)} />`}
    ${sheet === 'targets' && html`<${TargetsSheet} onClose=${() => setSheet(null)} />`}
    ${sheet === 'units' && html`<${Sheet} title="Units" onClose=${() => setSheet(null)}>
      <${Seg} value=${p.units} onChange=${(v) => store.update((st) => { st.profile.units = v; })} options=${[{ id: 'imperial', label: 'lb / ft / in' }, { id: 'metric', label: 'kg / cm' }]} />
      <p class="tiny mt12">Your data is stored precisely, so switching back and forth loses nothing.</p>
      <button class="btn block mt12" onClick=${() => setSheet(null)}>Done</button></${Sheet}>`}
    ${sheet === 'macros' && html`<${MacrosSheet} s=${s} onClose=${() => setSheet(null)} />`}
    ${sheet === 'prep' && html`<${PrepSheet} s=${s} today=${ymd()} onClose=${() => setSheet(null)} />`}
    ${sheet === 'track' && html`<${Sheet} title="Your track" onClose=${() => setSheet(null)}>
      ${TRACKS.filter((t) => !(t.id === 'prep' && isMinor(p) && trackOf(p) !== 'prep')).map((t) => html`<button class=${'option' + (trackOf(p) === t.id ? ' on' : '')} aria-pressed=${trackOf(p) === t.id ? 'true' : 'false'} data-track=${t.id} onClick=${() => { store.update((st) => { st.profile.track = t.id; }); if (t.id === 'prep' && !s.settings.prepSafetySeen) setSheet('prepsafety'); }}>
        <span class="col"><b>${t.label}</b><span class="small">${t.sub}</span></span><span class="check"><${Icon} name="check" size=${14} stroke=${3} /></span></button>`)}
      ${trackOf(p) === 'prep' && html`<div id="prep-help" class="mt12"><b class="small">Prep safety</b>${PREP_SAFETY.map((l) => html`<p class="tiny mt12">${l}</p>`)}</div>`}
      ${isMinor(p) && html`<p class="tiny mt12" id="prep-minor">Prep is for adults. It will be here when you turn 18.</p>`}
      <p class="tiny mt12">Switching never changes anything you have logged.</p>
      <button class="btn block mt12" onClick=${() => setSheet(null)}>Done</button></${Sheet}>`}
    ${sheet === 'prepsafety' && html`<${Sheet} title="Before you start Prep" onClose=${() => { store.update((st) => { st.settings.prepSafetySeen = true; }); setSheet(null); }}>
      ${PREP_SAFETY.map((l) => html`<p class="small mt12">${l}</p>`)}
      <button class="btn block mt12" id="prep-safety-ok" onClick=${() => { store.update((st) => { st.settings.prepSafetySeen = true; }); setSheet(null); }}>I understand</button></${Sheet}>`}
    ${sheet === 'theme' && html`<${Sheet} title="Appearance" onClose=${() => setSheet(null)}>
      <${Seg} value=${theme} onChange=${setTheme} options=${[{ id: 'auto', label: 'Match my phone' }, { id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' }]} />
      <p class="tiny mt12">${theme === 'auto' ? 'Kindstart follows your phone: light by day or dark when your phone is dark.' : theme === 'dark' ? 'Kindstart stays dark, whatever your phone is set to.' : 'Kindstart stays light, whatever your phone is set to.'} This choice is saved on this phone.</p>
      <button class="btn block mt12" onClick=${() => setSheet(null)}>Done</button></${Sheet}>`}
    ${sheet === 'calendar' && html`<${CalendarSheet} onClose=${() => setSheet(null)} />`}
    ${sheet === 'feedback' && html`<${FeedbackSheet} onClose=${() => setSheet(null)} />`}
    ${sheet === 'backup' && html`<${BackupSheet} onClose=${() => setSheet(null)} />`}
    ${sheet === 'about' && html`<${Sheet} title="About Kindstart" onClose=${() => setSheet(null)}>
      <p><b>Why Kindstart exists.</b> Kindstart was made for my mom, who wanted one simple, kind place for her workouts and meals. If it works for her, it should work for you.</p>
      <p><b>How the food scanner works.</b> When you scan a meal, an AI makes its best guess at what is on the plate. It can be off, so every guess is yours to check and change before you save it.</p>
      <p><b>Where your data lives.</b> Your diary, workouts, weight and photos are saved on this phone. Nobody else can see them.</p>
      <ul class="small" id="keeps-list" style="margin:-4px 0 12px;padding-left:20px">
        <li>Kept on your phone: your food diary, workouts, weight, measurements and photos.</li>
        <li>Sent out only if you choose: a photo you scan (to guess the meal), or a backup if you sign in.</li>
        <li>Never sold, and never shown to anyone else.</li>
      </ul>
      <p><b>Not medical advice.</b> Kindstart is a wellness app. Talk to your doctor before starting a new exercise or eating plan.</p>
      <!-- TODO-OWNER: at launch, replace this line with a real contact email link -->
      <p><b>Say hello.</b> Questions or ideas? Tell the person who set up Kindstart for you. They’d love to hear it.</p>
      <hr style="border:0;border-top:1px solid var(--line);margin:16px 0" />
      <p class="small">Kindstart · v1.1. If something ever looks off, close and reopen Kindstart first.</p>
      <p class="tiny">${lastError() ? 'Last problem this session: ' + lastError().message : 'No problems this session.'}</p>
      <button class="btn block" onClick=${() => setSheet(null)}>Done</button></${Sheet}>`}
    ${sheet === 'privacy' && html`<${Sheet} title="Privacy" onClose=${() => setSheet(null)}>
      ${signedIn()
        ? html`<p>Your Kindstart data is on this phone <b>and backed up to your Kindstart account</b>, so you can use it on other devices. Progress photos stay only on this phone. You can delete your account any time in Profile.</p>`
        : html`<p>Everything you put in Kindstart stays <b>on this phone</b>: your profile, diary, workouts, weight, measurements and progress photos. If you make an account, a backup is also kept there.</p>`}
      <p><b>Two things leave your phone.</b></p>
      <ul class="small"><li>A meal photo you scan with Premium goes to Kindstart’s server, then to Anthropic’s Claude AI to guess the meal. It is not saved.</li>
        <li>Subscriptions are handled by Stripe. Stripe keeps your email and payment details. Kindstart never sees your card.</li></ul>
      ${(() => { const c = storedCounts(s); const row = (n, one, many) => html`<div class="row between" style="padding:8px 0"><span>${n === 1 ? one : many}</span><b>${n}</b></div>`;
        return html`<div class="card flat" id="stored-counts" style="padding:4px 14px"><div class="eyebrow" style="padding:10px 0 0">What is saved on this phone</div>
          ${row(c.foods, 'Food logged', 'Foods logged')}${row(c.workouts, 'Workout finished', 'Workouts finished')}${row(c.weighIns, 'Weigh-in', 'Weigh-ins')}${row(c.photos, 'Progress photo', 'Progress photos')}</div>`; })()}
      <p class="small">Because data lives on this phone, clearing your browser data or deleting the app removes it. Use <b>Back up & restore</b> now and then.</p>
      <button class="btn block" onClick=${() => setSheet(null)}>Got it</button></${Sheet}>`}
    ${sheet === 'reset' && html`<${Confirm} title="Erase everything?" message="This permanently deletes your profile, diary, workouts, history and measurements from this phone. It cannot be undone."
      confirmLabel="Erase all data" onClose=${() => setSheet(null)} onConfirm=${() => { store.reset(); indexedDB.deleteDatabase('unfold-photos');
        // Erasing means erasing: the Ask Kindstart chat and the pre-sync spare copy live in their own keys.
        try { localStorage.removeItem('forma:ask'); localStorage.removeItem('forma:backup-before-sync'); } catch {} }} />`}
  </div>`;
}

function EditProfileSheet({ onClose }) {
  const s = useStore();
  const p = s.profile;
  const imperial = p.units !== 'metric';
  const totalIn = Math.round(p.heightCm / CM_PER_IN);
  const [f, setF] = useState({
    ...p, ft: Math.floor(totalIn / 12), inch: totalIn % 12, cm: Math.round(p.heightCm),
  });
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const toggle = (k, v) => setF((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));
  const heightCm = imperial ? (Number(f.ft) * 12 + Number(f.inch || 0)) * CM_PER_IN : Number(f.cm);
  const formOk = Number(f.age) >= 13 && Number(f.age) <= 100 && heightCm > 120 && heightCm < 230;
  function save() {
    if (!formOk) return;
    const goalChanged = f.goal !== s.profile.goal && s.targets.auto === false;
    store.update((st) => {
      st.profile = { ...st.profile, name: cleanText(f.name, 40, st.profile.name), age: Math.round(Number(f.age)), sex: f.sex, heightCm,
        goal: f.goal, goals: [f.goal, ...((s.profile.goals || []).filter((x) => x !== f.goal))], activity: f.activity, experience: f.experience,
        equipment: f.equipment.length ? f.equipment : ['none'], workoutDays: [...f.workoutDays].sort(), diet: f.diet.length ? f.diet : ['No preference'] };
    });
    if (goalChanged) toast('Profile updated. Your calorie goal is custom, so it stayed the same.', 'ok', { action: 'Update', ms: 8000, onAction: () => store.update((st) => { st.targets = { auto: true, ...suggestTargets(latestProfile(st)) }; }) });
    else toast('Profile updated');
    onClose();
  }
  return html`<${Sheet} title="Edit profile" onClose=${onClose} full>
    <label class="field"><span>Name</span><input class="input" value=${f.name} onInput=${(e) => set('name', e.target.value)} /></label>
    <div class="grid2 fit2">
      <label class="field"><span>Age</span><${NumInput} value=${f.age} onChange=${(v) => set('age', v)} unit="yrs" ariaLabel="Age" /></label>
      <label class="field"><span>Sex (for calories)</span><select class="input" value=${f.sex} onChange=${(e) => set('sex', e.target.value)}><option value="female">Female</option><option value="male">Male</option></select></label>
    </div>
    ${imperial
      ? html`<label class="field"><span>Height</span><div class="grid2"><${NumInput} value=${f.ft} onChange=${(v) => set('ft', v)} unit="ft" ariaLabel="Feet" /><${NumInput} value=${f.inch} onChange=${(v) => set('inch', v)} unit="in" ariaLabel="Inches" /></div></label>`
      : html`<label class="field"><span>Height</span><${NumInput} value=${f.cm} onChange=${(v) => set('cm', v)} unit="cm" ariaLabel="Height" /></label>`}
    <button class="btn secondary block u-mb8" id="edit-weight" onClick=${() => { save(); nav.go('progress', { open: 'weight' }); }}>Update my weight</button>
    <label class="field"><span>Goal</span><select class="input" value=${f.goal} onChange=${(e) => set('goal', e.target.value)}>${GOALS.map((g) => html`<option value=${g.id}>${goalLabel(g, { age: f.age })}</option>`)}</select></label>
    <label class="field"><span>Daily activity</span><select class="input" value=${f.activity} onChange=${(e) => set('activity', e.target.value)}>${ACTIVITY.map((g) => html`<option value=${g.id}>${g.label}</option>`)}</select></label>
    <label class="field"><span>Experience</span><select class="input" value=${f.experience} onChange=${(e) => set('experience', e.target.value)}>${EXPERIENCE.map((g) => html`<option value=${g.id}>${g.label}</option>`)}</select></label>
    <div class="field"><span class="small u-fl">Equipment</span>
      <div class="chips">${EQUIP_OPTIONS.map((o) => html`<button class=${'chip sm' + ((f.equipment || []).includes(o.id) ? ' on' : '')} onClick=${() => toggle('equipment', o.id)}>${o.label}</button>`)}</div></div>
    <div class="field"><span class="small u-fl">Preferred workout days</span>
      <div class="chips">${[1, 2, 3, 4, 5, 6, 0].map((d) => html`<button class=${'chip sm' + ((f.workoutDays || []).includes(d) ? ' on' : '')} onClick=${() => toggle('workoutDays', d)}>${DOW[d]}</button>`)}</div></div>
    <div class="field"><span class="small u-fl">Eating style</span>
      <div class="chips">${DIETS.map((d) => html`<button class=${'chip sm' + ([].concat(f.diet || []).includes(d) ? ' on' : '')} onClick=${() => toggle('diet', d)}>${d}</button>`)}</div></div>
    ${!formOk && html`<p class="tiny">Please check your age (13–100) and height.</p>`}
    <button class="btn block mt12" disabled=${!formOk} onClick=${save}>Save changes</button>
  </${Sheet}>`;
}

function TargetsSheet({ onClose }) {
  const s = useStore();
  const sug = suggestTargets(latestProfile(s));
  const [auto, setAuto] = useState(s.targets.auto !== false);
  const [f, setF] = useState(auto ? sug : s.targets);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v === '' ? '' : Math.round(v) }));
  const macroCal = (+f.protein || 0) * 4 + (+f.carbs || 0) * 4 + (+f.fat || 0) * 9;
  const floor = calorieFloor(latestProfile(s));
  function save() {
    store.update((st) => { st.targets = auto ? { auto: true, ...sug } : { auto: false, calories: Math.max(floor, Math.round(clampNum(f.calories, 500, 6000, 0, 2000))), protein: Math.round(clampNum(f.protein, 0, 500, 0)), carbs: Math.round(clampNum(f.carbs, 0, 1000, 0)), fat: Math.round(clampNum(f.fat, 0, 500, 0)) }; });
    toast('Targets saved'); onClose();
  }
  return html`<${Sheet} title="Daily targets" onClose=${onClose}>
    <${Seg} value=${auto ? 'auto' : 'custom'} onChange=${(v) => { setAuto(v === 'auto'); if (v === 'auto') setF(sug); }}
      options=${[{ id: 'auto', label: 'Recommended' }, { id: 'custom', label: 'Custom' }]} />
    ${auto ? html`<div class="card mt12">
        ${s.settings.hideNumbers ? '' : html`<div class="row between u-wrap"><span>Calories <${InfoTip} id="calories" /></span><b class="u-nw" style="margin-left:auto">${sug.calories.toLocaleString()} kcal</b></div>`}
        <div class=${'row between' + (s.settings.hideNumbers ? '' : ' mt8')}><span>Protein <${InfoTip} id="protein" /></span><b>${sug.protein} g</b></div>
        <div class="row between mt8"><span>Carbs</span><b>${sug.carbs} g</b></div>
        <div class="row between mt8"><span>Fat</span><b>${sug.fat} g</b></div>
        <div class="divider"></div>
        <div class="tiny">${s.settings.hideNumbers ? 'Your numbers are hidden. Your calorie goal is still worked out for you and used quietly in the background. These are estimates from your age, height, weight, activity and goal.' : html`Your body uses about ${sug.bmr.toLocaleString()} calories at rest and about ${sug.tdee.toLocaleString()} calories on a typical day. These are estimates from your age, height, weight, activity and goal.`}</div>
      </div>`
      : html`<div class="mt12">
        <label class="field"><span>Calories</span><${NumInput} value=${f.calories} onChange=${set('calories')} unit="kcal" ariaLabel="Calories" /></label>
        <div class="grid3">
          <label class="field"><span>Protein</span><${NumInput} value=${f.protein} onChange=${set('protein')} unit="g" ariaLabel="Protein" /></label>
          <label class="field"><span>Carbs</span><${NumInput} value=${f.carbs} onChange=${set('carbs')} unit="g" ariaLabel="Carbs" /></label>
          <label class="field"><span>Fat</span><${NumInput} value=${f.fat} onChange=${set('fat')} unit="g" ariaLabel="Fat" /></label>
        </div>
        ${floor > 0 && html`<p class="tiny" id="minor-floor">${MINOR_FLOOR_NOTE} Lowest allowed for you: ${floor.toLocaleString()} kcal.</p>`}
        <p class="tiny">Protein, carbs and fat add up to ${Math.round(macroCal)} calories${Math.abs(macroCal - f.calories) > 50 ? `, which is ${Math.round(macroCal - f.calories) > 0 ? 'more' : 'less'} than your calorie goal` : ', right on your goal ✓'}.</p>
      </div>`}
    <button class="btn block mt12" disabled=${!auto && !(f.calories >= 500 && f.calories <= 6000)} onClick=${save}>Save</button>
  </${Sheet}>`;
}

function BackupSheet({ onClose }) {
  const fileRef = useRef();
  const [err, setErr] = useState(null);
  const [withPhotos, setWithPhotos] = useState(true);
  const [busy, setBusy] = useState(false);
  const [mb, setMb] = useState(0);
  const photoCount = store.get().photos?.length || 0;
  useEffect(() => { if (photoCount) allPhotos().then((p) => setMb(photoSizeMB(p))).catch(() => {}); }, []);
  async function exportData(share) {
    setBusy(true); setErr(null);
    try {
      let photosFailed = false;
      const photos = withPhotos && photoCount ? await allPhotos().catch(() => { photosFailed = true; return null; }) : null;
      const data = buildBackup(store.get(), photos);
      const name = `forma-backup-${ymd()}.json`;
      const file = new File([JSON.stringify(data)], name, { type: 'application/json' });
      if (share && navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: 'My Kindstart backup' }); }
        catch (e) { if (e?.name === 'AbortError') { setBusy(false); return; } throw e; }
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file); a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      }
      store.update((st) => { st.settings.lastBackup = Date.now(); });
      toast(photosFailed ? 'Backup saved ✓ (your photos could not be included this time)' : 'Backup saved ✓');
    } catch { setErr('Couldn’t make the backup just now. Your data is safe. Please try again.'); }
    setBusy(false);
  }
  async function importData(e) {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    try {
      const { state, photos } = parseBackup(await f.text());
      const { premium, pendingClaim } = store.get().settings;
      for (const id in photos) await putPhoto(id, photos[id]);
      store.replace({ ...state, settings: { ...state.settings, premium, pendingClaim } });
      toast('Data restored'); onClose();
    } catch { setErr('That file doesn’t look like a Kindstart backup. Pick the .json file you saved, and try again.'); }
  }
  const canShare = typeof navigator !== 'undefined' && !!navigator.share;
  return html`<${Sheet} title="Back up & restore" onClose=${onClose}>
    <p class="u-mtn4">Save a copy of your profile, diary, workouts and progress, so a lost or new phone never means starting over. Your Premium access stays on this phone.</p>
    ${photoCount > 0 && html`<label class="row" style="min-height:48px;gap:10px">
      <input type="checkbox" checked=${withPhotos} onChange=${(e) => setWithPhotos(e.target.checked)} style="width:22px;height:22px;accent-color:var(--sage,#6F6F6F)" />
      <span class="grow">Include my ${photoCount} progress ${photoCount === 1 ? 'photo' : 'photos'}${mb >= 1 ? html` <span class="small">(about ${mb} MB, a bigger file)</span>` : ''}</span></label>`}
    <button class="btn block tc mt8" disabled=${busy} onClick=${() => exportData(canShare)}><${Icon} name="download" size=${18} /> ${canShare ? 'Save my backup (Files, Notes or email)' : 'Download my backup'}</button>
    ${canShare && html`<button class="btn secondary block mt8" disabled=${busy} onClick=${() => exportData(false)}>Download as a file instead</button>`}
    <h3 class="mt12" style="margin-bottom:4px">Getting it back</h3>
    <ol class="small" style="margin:0 0 8px 18px;padding:0;line-height:1.5">
      <li>Open Kindstart on your phone, then <b>Profile</b>, then <b>Back up & restore</b>.</li>
      <li>Tap <b>Restore from a backup</b>.</li>
      <li>Pick your <b>forma-backup</b> file from Files, iCloud Drive or wherever you saved it.</li>
    </ol>
    <input ref=${fileRef} type="file" accept="application/json,.json" hidden onChange=${importData} />
    <button class="btn secondary block tc" onClick=${() => fileRef.current.click()}><${Icon} name="upload" size=${18} /> Restore from a backup</button>
    ${err && html`<div class="mt12"><${Notice} kind="err">${err}</${Notice}></div>`}
    <p class="tiny mt12">Restoring replaces what’s currently in the app, so only do it on a new phone or if something went missing.</p>
  </${Sheet}>`;
}

const TIMES = [[7, 0], [8, 0], [9, 0], [10, 0], [12, 0], [15, 0], [17, 0], [18, 0], [19, 0]];
const timeLabel = ([h, m]) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;

/** E2.3: "When should we nudge you?" (Lock In, Lift, Prep). A time, or no reminders. Real push only when PUSH_OPEN is on. */
function NudgeBlock() {
  const s = useStore();
  const plan = nudgePlan(s.settings);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const api = NO_LIVE_CALLS ? '' : PREMIUM_API;
  const setHour = (h) => { store.update((st) => { st.settings.nudgeOff = false; st.settings.reminderHour = h; }); planNativeReminder(store.get().settings, { open: PUSH_OPEN }); syncPush(store.get().settings, { hour: h, open: PUSH_OPEN, api }); };
  const setOff = async () => { store.update((st) => { st.settings.nudgeOff = true; }); disableNativeReminders({ open: PUSH_OPEN }); if (s.settings.pushOn) { await disablePush(s.settings, { api }); store.update((st) => { st.settings.pushOn = false; }); } };
  const native = nativeRemindersAvailable(PUSH_OPEN);
  async function turnOnNative() {
    setBusy(true); setMsg('');
    const r = await enableNativeReminders(s.settings, { open: PUSH_OPEN });
    setBusy(false);
    if (r.ok) { store.update((st) => { st.settings.nativeNudgeOn = true; st.settings.nudgeOff = false; }); await planNativeReminder(store.get().settings, { open: PUSH_OPEN, trainedToday: store.get().history.some((h) => h.date === ymd()) }); toast('Reminders are on'); }
    else setMsg(r.reason === 'denied' ? 'No problem. You can turn reminders on later in your phone’s settings.' : 'Reminders could not be turned on right now. Your calendar reminder still works.');
  }
  async function turnOffNative() { store.update((st) => { st.settings.nativeNudgeOn = false; }); await disableNativeReminders({ open: PUSH_OPEN }); toast('Reminders are off'); }
  async function turnOn() {
    setBusy(true); setMsg('');
    const r = await enablePush(s.settings, { open: PUSH_OPEN, api, today: undefined });
    setBusy(false);
    if (r.ok) { store.update((st) => { st.settings.pushOn = true; st.settings.pushId = r.id; st.settings.nudgeOff = false; }); toast('Reminders are on'); }
    else setMsg(r.reason === 'denied' ? 'No problem. You can turn reminders on later in your phone’s settings.' : 'Reminders could not be turned on right now. Your calendar reminder still works.');
  }
  async function turnOff() { await disablePush(s.settings, { api }); store.update((st) => { st.settings.pushOn = false; }); toast('Reminders are off'); }
  const hl = (h) => timeLabel([h, 0]);
  return html`<div id="nudge-block" class="mb12">
    <b>When should we nudge you?</b>
    <div class="chips mt8" role="group" aria-label="Nudge time">
      <button class=${'chip u-mh48' + (plan.off ? ' on' : '')} aria-pressed=${plan.off} onClick=${setOff}>No reminders</button>
      ${NUDGE_HOURS.map((h) => html`<button class=${'chip u-mh48' + (!plan.off && plan.hour === h ? ' on' : '')} aria-pressed=${!plan.off && plan.hour === h} onClick=${() => setHour(h)}>${hl(h)}</button>`)}</div>
    ${native && !plan.off && html`<div class="mt12">
      ${s.settings.nativeNudgeOn
        ? html`<div class="row between u-wrap"><span class="small" style="flex:1 1 9em">Reminders are on. One a day at most, never on a day you trained.</span><button class="link" style="flex:none;margin-left:auto" onClick=${turnOffNative}>Turn off</button></div>`
        : html`<button class="btn block tc" disabled=${busy} onClick=${turnOnNative}><${Icon} name="sparkle" size=${18} /> Turn on reminders</button>`}
      ${msg && html`<p class="tiny mt8" role="status">${msg}</p>`}</div>`}
    ${!native && canOfferPush(PUSH_OPEN) && !plan.off && html`<div class="mt12">
      ${s.settings.pushOn
        ? html`<div class="row between u-wrap"><span class="small" style="flex:1 1 9em">Reminders are on. One a day at most, never on a day you trained.</span><button class="link" style="flex:none;margin-left:auto" onClick=${turnOff}>Turn off</button></div>`
        : html`<button class="btn block tc" disabled=${busy} onClick=${turnOn}><${Icon} name="sparkle" size=${18} /> Turn on reminders</button>`}
      ${msg && html`<p class="tiny mt8" role="status">${msg}</p>`}</div>`}
    ${!((native && s.settings.nativeNudgeOn) || (!native && canOfferPush(PUSH_OPEN) && s.settings.pushOn)) || plan.off ? html`<p class="tiny mt8">Until reminders are on, the calendar below does the reminding.</p>` : null}
  </div>`;
}

/** Gives her a calendar file with repeating workout-day reminders. Her phone's Calendar does the reminding. */
function CalendarSheet({ onClose }) {
  const s = useStore();
  const days = workoutDays(s);
  const saved = TIMES.findIndex((x) => x[0] === s.settings.reminderHour);
  const [t, setT] = useState(saved >= 0 ? saved : 2);
  const PICKS = [['Morning', 2], ['Lunch', 4], ['Evening', 7]];
  const pick = (i) => { setT(i); store.update((st) => { st.settings.reminderHour = TIMES[i][0]; }); };
  async function add() {
    const ics = buildIcs(s, { hour: TIMES[t][0], minute: TIMES[t][1], url: location.origin + location.pathname.replace(/[^/]*$/, '') });
    if (!ics) return;
    const file = new File([ics], 'forma-workouts.ics', { type: 'text/calendar' });
    try {
      if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Kindstart workout days' }); onClose(); return; }
    } catch (e) { if (e?.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = 'forma-workouts.ics';
    document.body.appendChild(a); a.click(); a.remove();
    toast('Calendar file saved. Open it to add the reminders.');
  }
  return html`<${Sheet} title="Calendar reminders" onClose=${onClose}>
    ${asksNudge(trackOf(s.profile)) && html`<${NudgeBlock} />`}
    ${days.length
      ? html`<p>Your phone’s Calendar can remind you on your workout days. This adds a repeating event for each one, with a nudge 10 minutes before.</p>
        <div class="chips">${days.map((d) => html`<span class="tag">${DOW[d.dow]}</span>`)}</div>
        <div class="mt12"><b>What time suits you?</b></div>
        <div class="chips mt8" role="group" aria-label="Reminder time">${PICKS.map(([n, i]) => html`<button class="u-mh48" class=${'chip' + (t === i ? ' on' : '')} aria-pressed=${t === i} onClick=${() => pick(i)}>${n} · ${timeLabel(TIMES[i])}</button>`)}</div>
        <label class="field mt12"><span>Or pick another time</span>
          <select class="input" value=${t} onChange=${(e) => pick(Number(e.target.value))}>${TIMES.map((x, i) => html`<option value=${i}>${timeLabel(x)}</option>`)}</select></label>
        <button class="btn block tc" onClick=${add}><${Icon} name="calendar" size=${18} /> Add to my calendar</button>
        <h3 class="u-mb8 mt16">Getting reminders on iPhone</h3>
        <ol class="small" style="padding-left:22px;margin:0;line-height:1.6">
          <li>Keep Kindstart handy: in Safari tap Share, then <b>Add to Home Screen</b>.</li>
          <li>Tap <b>Add to my calendar</b> above, then <b>Add All</b> in the window that opens.</li>
          <li>Let Calendar alert you: Settings, then Notifications, then Calendar, then turn on <b>Allow Notifications</b>.</li>
        </ol>
        <p class="tiny mt12">You choose what to keep. Delete the events in Calendar any time. Nothing leaves your phone.</p>`
      : html`<p>You haven’t picked workout days yet. Choose them in Workouts, under Plan, then come back here.</p>
        <button class="btn block" onClick=${() => { onClose(); nav.go('workouts', { tab: 'plan' }); }}>Open Plan</button>`}
  </${Sheet}>`;
}

/** A note to the person who made Kindstart. Nothing is sent by the app: she picks Messages (or any app) herself, so there is no address, account or tracking. */
function FeedbackSheet({ onClose }) {
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  async function send() {
    const body = ('Kindstart feedback:\n' + text.trim()).slice(0, 2000);
    try { if (navigator.share) { await navigator.share({ text: body }); onClose(); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(body); setNote('Copied. Paste it into a message to the person who gave you Kindstart.'); }
    catch { setNote('Please select the words above, copy them and paste them into a message.'); }
  }
  return html`<${Sheet} title="Tell us what to improve" onClose=${onClose}>
    <p class="small u-mt0">Anything at all: something confusing, something you wish it did, something you love. Write it here, then send it in a message to the person who gave you Kindstart.</p>
    <label class="field"><span>Your note</span><textarea id="fb-text" class="input" rows="6" maxlength="1500" placeholder="Type here" value=${text} onInput=${(e) => setText(e.target.value)}></textarea></label>
    <button class="u-mh48 btn block mt12" id="fb-send" disabled=${text.trim().length < 3} onClick=${send}>Send in a message</button>
    ${note && html`<${Notice} kind="info"><span role="status">${note}</span></${Notice}>`}
    <p class="tiny mt12" style="margin-bottom:0">Kindstart does not send this anywhere by itself. You choose where it goes.</p>
  </${Sheet}>`;
}
