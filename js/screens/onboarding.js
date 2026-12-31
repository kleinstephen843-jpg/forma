// First-run onboarding: a few friendly questions → personalized targets + a starter workout.
import { html, useState, useRef } from '../lib.js';
import { store, uid } from '../store.js';
import { Icon, NumInput, Seg } from '../ui.js';
import { cleanText } from '../clean.js';
import { pe, GOALS, goalLabel, ACTIVITY, suggestTargets, lbToKg, CM_PER_IN, ymd, DOW } from '../calc.js';
import { EXERCISES, hasEquipment } from '../data/exercises.js';
import { buildProgram, easyStart, planHeading } from '../programs.js';
import { SignInSheet, useAccountsEnabled } from './accountui.js';
import { signedIn } from '../account.js';
import { onDemandScreen } from '../ondemand.js';
import { PURCHASES_OPEN } from '../config.js';
const PlanOffer = onDemandScreen(() => import('./premiumui.js'), (m) => m.PlanOffer, '');
import { nav } from '../nav.js';
import { startFirst30 } from '../first30.js';
import { startCapable } from '../capable.js';
import { asksNudge, NUDGE_HOURS } from '../push.js';
import { TRACKS, suggestTrack, trackLabel, minutesForTrack } from '../track.js';

export const EQUIP_OPTIONS = [
  { id: 'none', label: 'Just my body', emoji: '🧘' },
  { id: 'dumbbells', label: 'Dumbbells', emoji: '🏋️' },
  { id: 'bands', label: 'Resistance bands', emoji: '➰' },
  { id: 'bench', label: 'A bench', emoji: '🪑' },
  { id: 'kettlebell', label: 'Kettlebell', emoji: '🔔' },
  { id: 'gym', label: 'A full gym', emoji: '🏢' },
];
export const DIETS = ['No preference', 'Vegetarian', 'Vegan', 'Pescatarian', 'Mediterranean', 'Gluten-free', 'Dairy-free', 'Lower carb', 'High protein'];
export const FOCUS = [
  { id: 'stronger', label: 'Get stronger', sub: 'Feel capable in everyday life', emoji: '💪' },
  { id: 'joints', label: 'Joints and balance', sub: 'Move easily and feel steady', emoji: '🌿' },
  { id: 'tone', label: 'Tone up', sub: 'Shape and firm up', emoji: '✨' },
  { id: 'lose', label: 'Lose weight', sub: 'Gently, at a pace you can keep', emoji: '🍃' },
  { id: 'energy', label: 'More energy', sub: 'Feel livelier through the day', emoji: '☀️' },
];
export const TROUBLE = [
  { id: 'knees', label: 'Knees', emoji: '🦵' },
  { id: 'back', label: 'Lower back', emoji: '🧍‍♀️' },
  { id: 'shoulders', label: 'Shoulders', emoji: '🙆‍♀️' },
  { id: 'hips', label: 'Hips', emoji: '🚶‍♀️' },
  { id: 'wrists', label: 'Wrists', emoji: '🤲' },
  { id: 'none', label: 'None of these', emoji: '👍' },
];
export const MINUTES = [10, 20, 30, 45];
export const minutesFor = (track) => minutesForTrack(track, MINUTES);
export const FEELINGS = [
  { id: 'nervous', label: 'A bit nervous', sub: 'I’d like to start slowly', emoji: '🌤️' },
  { id: 'curious', label: 'Curious', sub: 'Not sure where to begin', emoji: '🙂' },
  { id: 'ready', label: 'Ready to go', sub: 'I’m motivated', emoji: '🌞' },
];
export const EXPERIENCE = [
  { id: 'beginner', label: 'New to this', sub: 'Little or no strength training', emoji: '🌱' },
  { id: 'intermediate', label: 'Some experience', sub: 'I’ve worked out on and off', emoji: '🌿' },
  { id: 'advanced', label: 'Experienced', sub: 'I train regularly', emoji: '🌳' },
];

/** Build a balanced full-body starter workout from the equipment she has. */
export function starterRoutine(profile) {
  const owned = profile.equipment || ['none'];
  const level = profile.experience || 'beginner';
  const pick = (ids) => ids.map((id) => EXERCISES.find((e) => e.id === id)).find((e) => e && hasEquipment(e, owned));
  const slots = [
    ['leg-press', 'goblet-squat', 'squat'],
    (easyStart(profile) ? ['machine-chest-press', 'db-chest-press', 'wall-pushup', 'pushup'] : ['machine-chest-press', 'db-chest-press', 'pushup']),
    ['seated-row', 'db-row', 'band-pull-apart', 'superman'],
    ['rdl', 'hip-thrust', 'glute-bridge'],
    ['shoulder-press', 'lateral-raise', 'band-pull-apart', 'bird-dog'],
    ['dead-bug', 'plank'],
  ];
  const chosen = [...new Set(slots.map(pick).filter(Boolean))];
  return {
    id: uid(),
    name: 'Full Body Starter',
    note: 'Made for you from your answers',
    exercises: chosen.map((e) => ({ uid: uid(), exId: e.id, sets: e.dose[level].sets, reps: e.dose[level].reps, rest: e.dose[level].rest })),
    createdAt: Date.now(), updatedAt: Date.now(),
  };
}

const WHY = {
  plan: 'Built from your answers. Nothing is locked in: change anything later.',
  about: 'We use your age and sex only to estimate how much energy your body needs.',
  body: 'Height and weight help us set calorie and protein targets that fit you.',
  goal: 'Your goal shapes your calorie target. You can change it any time.',
  focus: 'This helps us choose which exercises to show you first.',
  feeling: 'So we can set a pace that feels right for you.',
  trouble: 'So we can lean on gentler moves for anything that bothers you.',
  level: 'Experience keeps first workouts doable; daily movement changes how many calories your body uses.',
  equipment: 'So we only suggest moves you can do with what you have.',
  days: 'So your plan fits the days and time you really have.',
  diet: 'So the foods we suggest fit how you like to eat.',
};
export function Onboarding() {
  const [step, setStep] = useState(0);
  const [signIn, setSignIn] = useState(false);
  const accountsOn = useAccountsEnabled();
  const [f, setF] = useState({
    name: '', sex: 'female', age: '', units: 'imperial',
    ft: '', inch: '', cm: '', weight: '',
    experience: 'beginner', goals: [], activity: 'light',
    equipment: ['none'], workoutDays: [1, 3, 5], diet: ['No preference'],
    focuses: [], trouble: [], minutes: 30, feelings: [], track: null, nudge: 18,
  });
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const toggle = (k, v, single = null) => setF((s) => {
    let arr = s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v];
    if (single && v === single) arr = s[k].includes(v) ? [] : [single];
    else if (single) arr = arr.filter((x) => x !== single);
    return { ...s, [k]: arr };
  });

  // Several goals and focuses can be picked; the first one picked leads (calorie target, plan shape).
  const pick = (k, v) => setF((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));
  f.goal = f.goals[0] || '';
  f.focus = f.focuses[0] || '';
  f.feeling = f.feelings[0] || '';
  const heightCm = f.units === 'metric' ? Number(f.cm) : (Number(f.ft) * 12 + Number(f.inch || 0)) * CM_PER_IN;
  const weightKg = f.units === 'metric' ? Number(f.weight) : lbToKg(Number(f.weight));
  const profile = {
    name: cleanText(f.name, 40), sex: f.sex, age: Number(f.age), heightCm, weightKg, units: f.units,
    experience: f.experience, goal: f.goal || 'health', goals: f.goals.length ? [...f.goals] : ['health'], activity: f.activity,
    equipment: f.equipment.length ? f.equipment : ['none'], workoutDays: [...f.workoutDays].sort(), diet: f.diet,
    focus: f.focus || undefined, focuses: f.focuses.length ? [...f.focuses] : undefined, trouble: f.trouble.filter((x) => x !== 'none'), minutes: Number(f.minutes) || 30, feeling: f.feeling || undefined, feelings: f.feelings.length ? [...f.feelings] : undefined,
  };
  profile.track = f.track || suggestTrack(f);
  const profileNow = profile;
  const t = suggestTargets(profile);

  const steps = [
    {
      key: 'welcome', valid: true, render: () => html`
        <div class="center" style="padding-top:8vh">
          <img src="icons/icon.svg" alt="" width="96" height="96" style="margin:0 auto 22px;border-radius:24px;box-shadow:var(--shadow)" />
          <h1 style="font-size:min(2.5rem,13vw)">Welcome to Kindstart</h1>
          <p class="sub" style="font-size:1.0625rem;max-width:320px;margin:14px auto 0">Your personal space for workouts, meals and progress. Let’s set it up together — it takes about 2 minutes, and you can skip anything.</p>
          <div class="u-tl notice info mt24"><${Icon} name="lock" size=${18} /><div>Everything you enter stays private on this phone.</div></div>
          <div class="u-tl notice info mt12"><${Icon} name="heart" size=${18} /><div>Please check with your doctor before starting a new exercise program.</div></div>
        </div>`,
    },
    {
      key: 'name', valid: f.name.trim().length > 0, title: 'What should we call you?', render: () => html`
        <input class="input" autofocus aria-label="First name" placeholder="Your first name" value=${f.name} onInput=${(e) => set('name', e.target.value)} />`,
    },
    {
      key: 'about', valid: Number(f.age) >= 13 && Number(f.age) <= 100, title: 'A little about you',
      render: () => html`
        <label class="field"><span>Age</span><${NumInput} value=${f.age} onChange=${(v) => set('age', v)} placeholder="e.g. 48" unit="years" ariaLabel="Age" /></label>
        <label class="field"><span>Sex (for the calorie estimate)</span>
          <${Seg} value=${f.sex} onChange=${(v) => set('sex', v)} options=${[{ id: 'female', label: 'Female' }, { id: 'male', label: 'Male' }]} /></label>
        ${Number(f.age) >= 1 && Number(f.age) < 13 && html`<p id="under13" role="alert" class="small" style="margin:8px 0 0">Kindstart is for people 13 and older. Ask a parent about apps made for kids your age.</p>`}`,
    },
    {
      key: 'body', valid: heightCm > 120 && heightCm < 230 && weightKg > 30 && weightKg < 300, title: 'Height & weight',
      sub: 'You can update your weight any time in Progress.', render: () => html`
        <div class="mt8" style="margin-bottom:16px"><${Seg} value=${f.units} onChange=${(v) => set('units', v)}
          options=${[{ id: 'imperial', label: 'lb / ft' }, { id: 'metric', label: 'kg / cm' }]} /></div>
        ${f.units === 'imperial'
          ? html`<label class="field"><span>Height</span><div class="grid2">
              <${NumInput} value=${f.ft} onChange=${(v) => set('ft', v)} placeholder="5" unit="ft" ariaLabel="Feet" />
              <${NumInput} value=${f.inch} onChange=${(v) => set('inch', v)} placeholder="5" unit="in" ariaLabel="Inches" /></div></label>`
          : html`<label class="field"><span>Height</span><${NumInput} value=${f.cm} onChange=${(v) => set('cm', v)} placeholder="165" unit="cm" ariaLabel="Height" /></label>`}
        <label class="field"><span>Current weight</span><${NumInput} value=${f.weight} onChange=${(v) => set('weight', v)}
          placeholder=${f.units === 'metric' ? '68' : '150'} unit=${f.units === 'metric' ? 'kg' : 'lb'} ariaLabel="Weight" /></label>`,
    },
    {
      key: 'goal', valid: f.goals.length > 0, title: 'What are your goals?', sub: 'Pick all that fit. The first one you pick sets your calorie target. You can change it later.',
      render: () => GOALS.map((g) => html`<button class=${'option' + (f.goals.includes(g.id) ? ' on' : '')} aria-pressed=${f.goals.includes(g.id) ? 'true' : 'false'} onClick=${() => pick('goals', g.id)}>
        <span class="emoji">${g.emoji}</span><span class="col"><b>${goalLabel(g, { age: f.age })}</b><span class="small">${g.sub}${f.goals.length > 1 && f.goals[0] === g.id ? ' · Main goal' : ''}</span></span>
        <span class="check"><${Icon} name="check" size=${14} stroke=${3} /></span></button>`),
    },
    {
      key: 'focus', valid: true, skip: true, title: 'What do you want most?', sub: 'Pick as many as you like. We’ll shape your plan around them.',
      render: () => FOCUS.map((g) => html`<button class=${'option' + (f.focuses.includes(g.id) ? ' on' : '')} aria-pressed=${f.focuses.includes(g.id) ? 'true' : 'false'} onClick=${() => pick('focuses', g.id)}>
        <span class="emoji">${g.emoji}</span><span class="col"><b>${g.label}</b><span class="small">${g.sub}</span></span>
        <span class="check"><${Icon} name="check" size=${14} stroke=${3} /></span></button>`),
    },
    {
      key: 'feeling', valid: true, skip: true, title: 'How do you feel about exercise right now?', sub: 'Pick any that fit. There’s no wrong answer.',
      render: () => FEELINGS.map((g) => html`<button class=${'option' + (f.feelings.includes(g.id) ? ' on' : '')} aria-pressed=${f.feelings.includes(g.id) ? 'true' : 'false'} onClick=${() => pick('feelings', g.id)}>
        <span class="emoji">${g.emoji}</span><span class="col"><b>${g.label}</b><span class="small">${g.sub}</span></span>
        <span class="check"><${Icon} name="check" size=${14} stroke=${3} /></span></button>`),
    },
    {
      key: 'trouble', valid: true, skip: true, title: 'Anything we should go easy on?', sub: 'Choose any that bother you.',
      render: () => html`<div class="grid2 fit2">${TROUBLE.map((g) => html`
        <button class=${'option' + (f.trouble.includes(g.id) ? ' on' : '')} style="flex-direction:column;align-items:flex-start;margin:0"
          onClick=${() => toggle('trouble', g.id, 'none')}>
          <span class="emoji">${pe(g.emoji, f.sex)}</span><b>${g.label}</b></button>`)}</div>`,
    },
    {
      key: 'level', skip: true, valid: true, title: 'A bit more about you', sub: 'Two quick ones. Skip if you like.',
      render: () => html`
        <h2 style="margin:0 0 8px">Your fitness experience</h2>
        ${EXPERIENCE.map((g) => html`<button class=${'option' + (f.experience === g.id ? ' on' : '')} onClick=${() => set('experience', g.id)}>
          <span class="emoji">${g.emoji}</span><span class="col"><b>${g.label}</b><span class="small">${g.sub}</span></span>
          <span class="check"><${Icon} name="check" size=${14} stroke=${3} /></span></button>`)}
        <h2 style="margin:22px 0 4px">How active is a normal day?</h2>
        <div class="u-mb8 small">Not counting workouts.</div>
        ${ACTIVITY.map((g, i) => html`<button class=${'option' + (f.activity === g.id ? ' on' : '')} onClick=${() => set('activity', g.id)}>
          <span class="emoji">${pe(["🛋️", "🚶‍♀️", "🧺", "🏃‍♀️"][i], f.sex)}</span><span class="col"><b>${g.label}</b><span class="small">${g.sub}</span></span>
          <span class="check"><${Icon} name="check" size=${14} stroke=${3} /></span></button>`)}`,
    },
    {
      key: 'equipment', skip: true, valid: f.equipment.length > 0, title: 'What equipment do you have?', sub: 'Choose all that apply.',
      render: () => html`<div class="grid2 scanbtns">${EQUIP_OPTIONS.map((g) => html`
        <button class=${'option' + (f.equipment.includes(g.id) ? ' on' : '')} style="flex-direction:column;align-items:flex-start;margin:0"
          onClick=${() => toggle('equipment', g.id)}>
          <span class="emoji">${g.emoji}</span><b>${g.label}</b></button>`)}</div>`,
    },
    {
      key: 'days', valid: f.workoutDays.length > 0, title: 'Which days suit you for workouts?', sub: '2–4 days a week is a great start.',
      render: () => html`<div class="chips">${[1, 2, 3, 4, 5, 6, 0].map((d) => html`
        <button class=${'chip' + (f.workoutDays.includes(d) ? ' on' : '')} style="min-width:64px;min-height:48px" onClick=${() => toggle('workoutDays', d)}>${DOW[d]}</button>`)}</div>
        <h2 style="margin:26px 0 6px">How long each time?</h2>
        <div class="chips">${minutesFor(profile.track).map((m) => html`
          <button class=${'chip' + (f.minutes === m ? ' on' : '')} style="min-width:76px;min-height:48px" onClick=${() => set('minutes', m)}>${m} min</button>`)}</div>`,
    },
    {
      key: 'diet', skip: true, valid: f.diet.length > 0, title: 'Any eating preferences?',
      render: () => html`<div class="chips">${DIETS.map((d) => html`
        <button class=${'chip' + (f.diet.includes(d) ? ' on' : '')} onClick=${() => toggle('diet', d, 'No preference')}>${d}</button>`)}</div>`,
    },
    {
      key: 'summary', valid: true, title: `You’re all set, ${f.name.trim() || 'friend'}`,
      sub: 'Here are your suggested daily targets. You can adjust them any time in Profile.',
      render: () => html`
        <div class="hero-card">
          <div class="small">Daily calories</div>
          <div class="big-num" style="font-size:3rem;margin:6px 0">${t.calories.toLocaleString()}</div>
          <div class="small">Your body uses about ${t.tdee.toLocaleString()} calories on a typical day.
            ${f.goal === 'lose' ? ' Your goal is a little lower, so the change stays gentle.' : f.goal === 'muscle' ? ' Your goal is a little higher, to help build muscle.' : ''}</div>
        </div>
        <div class="grid3 f3 mt12">
          ${[['Protein', t.protein, 'var(--protein)'], ['Carbs', t.carbs, 'var(--carbs)'], ['Fat', t.fat, 'var(--fat)']].map(([l, v, c]) => html`
            <div class="card center" style="padding:14px 8px"><div class="small">${l}</div>
              <div class="stat"><span class="n" style=${`color:${c}`}>${v}</span><span class="small">g</span></div></div>`)}
        </div>
        <div class="card tint mt12"><div class="row"><span class="u-fs15">🗓️</span>
          <div class="small" style="color:var(--sage-d)">We’ll also create a <b>Full Body Starter</b> workout using your equipment and add it to your ${[...f.workoutDays].sort().map((d) => DOW[d]).join(', ')} schedule.</div></div></div>
        <div class="card mt12" id="setup-track"><div class="row between"><div class="small">Your track: <b>${trackLabel(profile.track).replace(' ', ' ')}</b></div>
          <button class="link" id="track-change" style="flex:none" onClick=${() => set('track', TRACKS[(TRACKS.findIndex((x) => x.id === profile.track) + 1) % 3].id)}>Change</button></div>
          <div class="tiny u-mt4">${(TRACKS.find((x) => x.id === profile.track) || TRACKS[0]).sub}</div></div>
        ${asksNudge(profile.track) && html`<div class="card mt12" id="setup-nudge"><b>When should we nudge you?</b>
          <div class="chips mt8" role="group" aria-label="Nudge time">
            <button class=${'chip' + (f.nudge === 'off' ? ' on' : '')} style="min-height:48px" aria-pressed=${f.nudge === 'off'} onClick=${() => set('nudge', 'off')}>No reminders</button>
            ${NUDGE_HOURS.map((h) => html`<button class=${'chip' + (f.nudge === h ? ' on' : '')} style="min-height:48px" aria-pressed=${f.nudge === h} onClick=${() => set('nudge', h)}>${((h + 11) % 12) + 1}:00 ${h < 12 ? 'AM' : 'PM'}</button>`)}</div>
          <div class="tiny mt8">You can change this any time in Profile.</div></div>`}
        <p class="tiny mt16">Targets use the Mifflin-St Jeor formula and your activity level. They’re a starting point, not medical advice — check with your doctor if you have health conditions.</p>`,
    },
    {
      key: 'plan', valid: true, title: `Your plan is ready, ${f.name.trim() || 'friend'}`,
      sub: profile.track === 'lift' || profile.track === 'lockin' ? planHeading(profile.track) + '.' : `A gentle 4-week start${f.focuses.length ? ': ' + f.focuses.map((id) => ((FOCUS.find((x) => x.id === id) || {}).label || '').toLowerCase()).filter(Boolean).join(', ').replace(/, (?=[^,]*$)/, ' and ') : ''}.`,
      render: () => {
        const prog = buildProgram(profile);
        const w1 = prog.weeks[0];
        const nm = (id) => (EXERCISES.find((e) => e.id === id) || {}).name || id;
        return html`
          <div class="u-g8 grid2 fit2">${prog.weeks.map((w) => html`
            <div class=${'card' + (w.week === 1 ? ' tint' : '')} style="padding:12px;margin:0">
              <div class="small"><b>Week ${w.week}</b>${w.week === 1 ? ' · this week' : ''}</div>
              <div class="u-mt4 small">${w.note}</div></div>`)}</div>
          <h2 style="margin:22px 0 8px">This week</h2>
          ${w1.workouts.map((wk, i) => html`<div class="card mt8"><b>${wk.name}</b>
            <div class="u-mt4 small">${wk.exercises.map((x) => nm(x.exId)).join(' · ')}</div>
            <div class="tiny" style="margin-top:6px">${wk.exercises.length} moves · about ${prog.minutes} min${f.workoutDays[i] != null ? ' · ' + DOW[[...f.workoutDays].sort()[i]] : ''}</div></div>`)}
          ${accountsOn && html`<div class="card tint mt12" id="setup-account"><b>Keep your progress safe</b>
            <div class="small u-mt4">${signedIn() ? 'Your free account is ready. ✓' : 'Create your free account so your information is always there, even on a new phone.'}</div>
            ${!signedIn() && html`<button class="btn secondary block mt8 u-mh48" onClick=${() => setSignIn(true)}>Create my free account</button>
            <div class="tiny center mt8">Not now is fine: tap “Start using Kindstart” below. You can do it later in Profile.</div>`}</div>`}
          ${PURCHASES_OPEN && html`<${PlanOffer} onFree=${() => finish()} onPremium=${() => { finish(); nav.go('profile', { open: 'premium' }); }} />`}
          <div class="card mt12"><div class="small"><b>${t.calories.toLocaleString()} calories</b> a day is your starting point, based on your body and goal.</div>
            <div class="small" style="margin-top:8px"><b>${t.protein} g protein</b> a day helps you keep and build strength.</div></div>`;
      },
    },
  ];
  const cur = steps[step];
  const last = step === steps.length - 1;

  // "Show me around": gentle defaults, all editable later in Profile.
  function skipSetup() {
    const d = { ...f, name: f.name.trim() || 'Friend', age: 55, ft: 5, inch: 4, weight: 150, units: 'imperial' };
    const hcm = (5 * 12 + 4) * CM_PER_IN, wkg = lbToKg(150);
    const pr = {
      name: d.name, sex: d.sex, age: 55, heightCm: hcm, weightKg: wkg, units: 'imperial',
      experience: 'beginner', track: 'gentle', goal: 'health', activity: 'light', equipment: ['none'], workoutDays: [1, 3, 5],
      diet: ['No preference'], trouble: [], minutes: 20, focus: 'stronger',
    };
    finish(pr);
    store.update((x) => { x.settings = { ...(x.settings || {}), starterDefaults: true }; });
  }
  // New phone: a saved backup file brings everything back from the first screen.
  const fileRef = useRef();
  const [restoreErr, setRestoreErr] = useState('');
  async function restoreFile(e) {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    try {
      const [{ parseBackup }, { putPhoto }] = await Promise.all([import('../backup.js'), import('../photos.js')]); // only loaded if she taps it
      const { state, photos } = parseBackup(await file.text());
      const { premium, pendingClaim } = store.get().settings || {};
      for (const id in photos) await putPhoto(id, photos[id]);
      store.replace({ ...state, settings: { ...state.settings, premium, pendingClaim } });
    } catch { setRestoreErr('That file doesn’t look like a Kindstart backup. Pick the .json file you saved, or start fresh below.'); }
  }
  function finish(over) {
    const profile = over && over.name ? over : profileNow;
    const routine = starterRoutine(profile);
    store.update((s) => {
      s.profile = { ...profile, createdAt: Date.now() };
      s.targets = { auto: true, ...suggestTargets(profile) };
      s.weights = [{ date: ymd(), kg: profile.weightKg }];
      s.routines = [routine];
      s.plan = { ...buildProgram(profile), startedAt: Date.now() };
      if (!over && (profile.track || 'gentle') === 'gentle') s.first30 = startFirst30(ymd()), s.capable = startCapable();   // E5.2: new Gentle people get the First 30 days card
      s.schedule = { weekly: Object.fromEntries(profile.workoutDays.map((d) => [d, routine.id])), dates: {} };
      if (!over && asksNudge(profile.track)) { // E2.3: Lock In / Lift choose their nudge time (or none); Gentle is untouched
        if (f.nudge === 'off') s.settings.nudgeOff = true; else if (Number.isInteger(f.nudge)) s.settings.reminderHour = f.nudge;
      }
    });
  }

  return html`<div class="screen" style="padding-bottom:190px;min-height:100dvh">
    ${step > 0 && html`<div class="row between" style="margin-bottom:22px">
      <button class="icon-btn" aria-label="Back" onClick=${() => setStep(step - 1)}><${Icon} name="left" /></button>
      <div class="bar" style="flex:1;margin-left:12px"><i style=${`width:${(step / (steps.length - 1)) * 100}%;background:var(--sage)`}></i></div>
    </div>`}
    <div key=${cur.key} style="animation:fadeUp .35s">
      ${cur.title && html`<h1 class="h1fit" style=${`margin-bottom:${cur.sub ? 8 : 14}px`}>${cur.title}</h1>`}
      ${cur.sub && html`<p class="sub" style="margin:0 0 22px">${cur.sub}</p>`}
      ${WHY[cur.key] && html`<p class="why">${WHY[cur.key]}</p>`}
      ${!cur.sub && !WHY[cur.key] && cur.title && html`<div style="height:14px"></div>`}
      ${cur.render()}
    </div>
    <div style="position:fixed;left:50%;transform:translateX(-50%);bottom:0;width:100%;max-width:520px;padding:16px 16px calc(20px + var(--safe-b));background:linear-gradient(transparent,var(--bg) 24px)">
      ${cur.skip && html`<button class="u-mb8 btn ghost block" onClick=${() => setStep(step + 1)}>Skip this one</button>`}
      <button class="btn block" disabled=${!cur.valid} onClick=${() => (last ? finish() : setStep(step + 1))}>
        ${step === 0 ? 'Get started' : last ? 'Start using Kindstart' : 'Continue'} <${Icon} name="right" size=${18} /></button>
      ${step === 0 && html`<button class="btn ghost block mt8" onClick=${skipSetup}>Skip setup, show me around</button>`}
      ${step === 0 && html`<input ref=${fileRef} type="file" accept="application/json,.json" hidden onChange=${restoreFile} />
        <button class="btn ghost block mt8" id="ob-restore" onClick=${() => fileRef.current.click()}>I have a backup file</button>
        ${restoreErr && html`<p class="small" role="alert" style="margin:8px 0 0">${restoreErr}</p>`}`}
      ${step === 0 && accountsOn && html`<button class="btn ghost block mt8" onClick=${() => setSignIn(true)}>I already have an account</button>`}
    </div>
    ${signIn && html`<${SignInSheet} onClose=${() => setSignIn(false)} />`}
  </div>`;
}
