// HOME: today at a glance — calories, macros, today's workout, this week.
import { html } from '../lib.js';
import { BackupHomeCard, useAccount } from './accountui.js';
import { useStore, store } from '../store.js';
import { nav } from '../nav.js';
import { Icon, Ring, CountUp, MacroBar, InfoTip, toast, fitName } from '../ui.js';
import {
  ymd, greeting, isMinor, currentTargets, dayTotals, workoutForDate, joinDay, completedOn, startOfWeek, addDays, histDay,
  DOW, fmtDate, r0, activeWeeksStreak, showedUpStreak, showedUpDates, REST_PASSES_PER_WEEK, weightOut, wUnit, fmtDuration, weeklyRecap, lbToKg,
} from '../calc.js';
import { byId } from '../data/exercises.js';
import { AskCard } from './askcard.js';
import { StreakChip } from './streakui.js';
import { LevelChip, LevelUp } from './levelui.js';
import { ChallengeCard } from './challengeui.js';
import { RecoveryCard } from './recoveryui.js';
import { PrepCard, DayTypeChip } from './prepui.js';
import { CardioCard } from './cardioui.js';
import { ChecklistCard } from './checklistui.js';
import { PosingCard } from './posingui.js';
import { First30Card } from './first30ui.js';
import { CapableCard } from './capableui.js';
import { TesterCard } from './testerui.js';
import { MomentHost } from './momentsui.js';
import { RecapCard, ThenNowCard } from './recapui.js';
import { CheckinCard } from './checkinui.js';
import { targetsForDay, prepOn } from '../prep.js';
import { weekVsLast } from '../weightavg.js';
import { onDemandScreen } from '../ondemand.js';
import { trialNote } from '../premiumuse.js';
// The workout player is fetched when she taps Start (and quietly when idle), so the first screen does not download it.
const startWorkout = (...a) => import('./player.js').then((m) => m.startWorkout(...a));
import { useState, useEffect } from '../lib.js';
import { isPremium, premium, weekNoteCall } from '../premium.js';
import { tweakOptions, weekPayload, applyTweak } from '../weeknote.js';
import { bump } from '../premiumuse.js';
import { planAdaptations, applyAdaptations, undoAdaptations } from '../adapt.js';
import { nextPlanStep, routineForEdited, planNameForDate } from '../planprogress.js';
import { uid } from '../store.js';
import { todayNudge, eveningCheckin } from '../reminders.js';
import { firstWeek } from '../firstweek.js';
import { sundayPlan } from '../sundayplan.js';
import { useToday } from '../today.js';
import { healthConnected, showHealthCard } from '../health.js';
import { PRICES } from '../config.js';
import { say, greetingFor, greetingParts } from '../voice.js';
import { welcomeBack, easyRestartRoutine, restDayStretchRoutine } from '../welcomeback.js';
// Rarely used pieces are fetched only when they are needed (N2): the Premium notes, Apple Health and the two sheets.
const PremiumTour = onDemandScreen(() => import('./premiumui.js'), (m) => m.PremiumTour, '');
const TrialNote = onDemandScreen(() => import('./premiumui.js'), (m) => m.TrialNote, '');
const PlanSheet = onDemandScreen(() => import('./getplan.js'), (m) => m.PlanSheet, '');
const ActivitySheet = onDemandScreen(() => import('./activity.js'), (m) => m.ActivitySheet, '');
const HealthCard = onDemandScreen(() => import('./healthui.js'), (m) => m.HealthCard, '');
const StepsToday = onDemandScreen(() => import('./healthui.js'), (m) => m.StepsToday, '');
const BurnedRow = onDemandScreen(() => import('./healthui.js'), (m) => m.BurnedRow, '');

export function Home() {
  const s = useStore();
  const [planOpen, setPlanOpen] = useState(false);
  const [actOpen, setActOpen] = useState(false);
  const today = useToday();
  const t = targetsForDay(s, today, currentTargets(s));
  const tot = dayTotals(s.diary[today]);
  const left = t.calories - tot.calories;
  const hideN = !!s.settings.hideNumbers;
  const step = nextPlanStep(s);
  const rawRoutine = workoutForDate(s, today);
  // A scheduled plan workout (or the starter made at sign-up) is shown by the plan card instead, so a new person never sees two different Start buttons.
  const routine = step && !step.finished && (rawRoutine?.note === 'From your 4-week plan' || rawRoutine?.note === 'Made for you from your answers') ? null : rawRoutine;   // the plan card is the one clear next step on day 1
  const doneToday = completedOn(s, today);
  // Only ONE helper card at a time, so the main actions are never pushed below the fold.
  const showStarter = s.settings.starterDefaults && !s.settings.starterHintHidden;
  const showFirstMeal = !showStarter && loggedDays(s) === 0 && s.history.length === 0 && !s.settings.firstMealHintHidden;
  const recapShown = !!recapNow(s);   // on recap mornings the recap is the one helper card
  const fw = !recapShown && !showFirstMeal && !showStarter && (loggedDays(s) > 0 || s.history.length > 0 || s.settings.firstMealHintHidden) ? firstWeek(s) : null;
  const sp = !showFirstMeal && !showStarter && !fw ? sundayPlan(s) : null;
  const showGetPlan = !showFirstMeal && !showStarter && !fw && !sp && !welcomeBack(s, { doneToday: doneToday.length > 0 }) && s.profile && !s.plan && !s.settings.planCardHidden;
  const acct = useAccount();
  const showBackup = !acct?.session && !showFirstMeal && !showStarter && !fw && !sp && !showGetPlan && s.profile && !s.settings.accountCardHidden && (loggedDays(s) > 0 || s.history.length > 0);
  const units = s.profile.units;
  const lastW = [...s.weights].sort((a, b) => a.date.localeCompare(b.date)).pop();
  const wvl = prepOn(s) ? weekVsLast(s.weights, ymd(new Date())) : null;
  const wvlD = wvl ? weightOut(Math.abs(wvl.diffKg), s.profile.units) : 0;
  const wk = startOfWeek(new Date());
  const weekDone = s.history.filter((h) => histDay(h) >= ymd(wk)).length + (s.activities || []).filter((x) => x.date >= ymd(wk)).length;
  const joined = joinDay(s);   // days before she started are never planned or missed
  const plannedOn = (ds) => !(joined && ds < joined) && !!workoutForDate(s, ds);
  const weekPlanned = [0, 1, 2, 3, 4, 5, 6].filter((i) => plannedOn(ymd(addDays(wk, i)))).length;
  const joinedMidWeek = !!joined && joined > ymd(wk);

  return html`<div class="screen">
    <div class="topbar">
      <div>
        <div class="eyebrow">${fmtDate(today)}</div>
        ${(() => { const g = greetingParts(s.profile.track); return html`<h1 class="greet">${s.settings.starterDefaults && s.profile.name === 'Friend' ? g.head : html`${g.head},<br /><span class="greet-name" style=${fitName(s.profile.name)}>${s.profile.name}</span>`}</h1>
        ${g.tail && html`<p class="greet-tag">${g.tail}</p>`}`; })()}
      </div>
      <button class="icon-btn" aria-label="Profile" onClick=${() => nav.go('profile')}><${Icon} name="user" /></button>
    </div>
    <${StreakChip} s=${s} today=${today} />
    <${LevelChip} s=${s} />
    <${LevelUp} s=${s} />
    <${MomentHost} s=${s} today=${today} />
    <${ChallengeCard} s=${s} />
    <${PrepCard} s=${s} today=${today} />
    <${CardioCard} s=${s} today=${today} />
    <${ChecklistCard} s=${s} today=${today} />
    <${PosingCard} s=${s} today=${today} />
    <${First30Card} s=${s} today=${today} />
    <${TesterCard} today=${today} />
    <${CapableCard} s=${s} today=${today} />
    <${RecapCard} s=${s} today=${today} />
    <${ThenNowCard} s=${s} today=${today} />
    <${CheckinCard} s=${s} today=${today} />
    <${RecoveryCard} s=${s} today=${today} onLighter=${() => { const r = (step && !step.finished && !doneToday.length) ? routineForEdited(s, step, uid) : rawRoutine; if (r) startWorkout(r, { short: true, ...(step && !step.finished && r !== rawRoutine ? { planIdx: step.idx } : {}) }); }} />
    <${AdaptCard} />
    ${trialNote(premium(s), PRICES) && html`<${TrialNote} />`}
    ${s.settings.premiumTourPending && !s.settings.premiumTourSeen && isPremium(s) && html`<${PremiumTour} />`}
    <${Recap} s=${s} />

    ${isMinor(s.profile) && !s.settings.minorNoteSeen && html`<div class="u-p16 card tint mt16" role="status" id="minor-note">
      <div class="u-aifs row"><span class="u-fs175">🌱</span>
        <div class="grow"><div class="small">Growing bodies need plenty of food and sleep. Big changes to how you eat are best planned with a parent or doctor.</div></div></div>
      <button class="btn block mt12" onClick=${() => store.update((d) => { d.settings.minorNoteSeen = true; })}>OK</button>
    </div>`}
    ${s.profile && s.settings.nameSeen !== 'Kindstart' && html`<div class="u-p16 card tint mt16" role="status" id="rename-note">
      <div class="u-aifs row"><span class="u-fs175">👋</span>
        <div class="grow"><h3 aria-level="2">We have a new name</h3>
          <div class="u-mt4 small">Our name is now Kindstart. Everything you saved is still here.</div></div></div>
      <button class="btn block mt12" onClick=${() => store.update((d) => { d.settings.nameSeen = 'Kindstart'; })}>OK</button>
    </div>`}
    ${showStarter && html`<div class="u-p16 card tint mt16" role="status">
      <div class="u-aifs row"><span class="u-fs175">🌿</span>
        <div class="grow"><h3 aria-level="2">Using starter settings</h3>
          <div class="u-mt4 small">Make them yours in Profile whenever you like.</div></div></div>
      <div class="grid2 bw mt12">
        <button class="btn" onClick=${() => { store.update((d) => { d.settings.starterHintHidden = true; }); nav.go('profile'); }}>Personalise</button>
        <button class="btn ghost" onClick=${() => store.update((d) => { d.settings.starterHintHidden = true; })}>Not now</button>
      </div>
    </div>`}
    ${showFirstMeal && html`<div class="u-p16 card tint mt16" role="status">
      <div class="u-aifs row"><span class="u-fs175">🍽️</span>
        <div class="grow"><h3 aria-level="2">Log your first meal</h3>
          <div class="u-mt4 small">Tap the button and pick something you ate today. It takes about a minute.</div></div></div>
      <div class="grid2 bw mt12">
        <button class="btn" onClick=${() => nav.go('nutrition')}>Log a meal</button>
        <button class="btn ghost" onClick=${() => store.update((d) => { d.settings.firstMealHintHidden = true; })}>Not now</button>
      </div>
    </div>`}
    ${(() => {
      return fw && html`<div class="u-p16 card tint mt16" role="status" id="first-week">
        <div class="u-aifs row"><span class="u-fs175" aria-hidden="true">🌱</span>
          <div class="grow"><h3 aria-level="2">${fw.allDone ? 'A lovely first week' : 'Your first week'}</h3>
            <div class="u-mt4 small">${fw.allDone ? 'You have tried all three. Keep going at your own pace.' : 'Three small things to try. No rush.'}</div></div></div>
        <div class="u-g8 col mt8" style="gap:4px!important">${fw.items.map((i) => html`<div class="row" style="min-height:44px;gap:12px"><span role="img" aria-label=${i.done ? 'Done' : 'Not yet'} style="font-size:1.375rem">${i.done ? '✅' : '⚪'}</span><span style="font-size:1.0625rem;${i.done ? 'text-decoration:line-through;opacity:.7' : ''}">${i.label}</span></div>`)}</div>
        <button class="u-mh48 btn ghost block" style="margin-top:2px" onClick=${() => store.update((d) => { d.settings.firstWeekHidden = true; })}>${fw.allDone ? 'Close' : 'Hide this'}</button>
      </div>`;
    })()}
    ${(() => {
      return sp && html`<div class="u-p16 card tint mt16" role="status" id="sunday-plan">
        <div class="u-aifs row"><span class="u-fs175" aria-hidden="true">🗒️</span>
          <div class="grow"><h3 aria-level="2">Plan your week</h3>
            <div class="u-mt4 small">Sunday is a nice time to look ahead. ${sp.openDays.length === 1 ? '1 day' : sp.openDays.length + ' days'} next week ${sp.openDays.length === 1 ? 'is' : 'are'} still open. Plan as little or as much as you like.</div></div></div>
        <div class="grid2 bw mt12">
          <button class="u-mh48 btn" onClick=${() => nav.go('workouts', { tab: 'plan', date: sp.openDays[0], highlight: sp.openDays })}>Open planner</button>
          <button class="u-mh48 btn ghost" onClick=${() => store.update((d) => { d.settings.sundayPlanDismissed = ymd(); })}>Not today</button>
        </div>
        ${sp.repeat.length > 0 && html`<button class="u-mh48 btn secondary block mt8" id="repeat-week" onClick=${() => { store.update((d) => { for (const r of sp.repeat) d.schedule.dates[r.date] = r.routineId; d.settings.sundayPlanDismissed = ymd(); }); toast('Last week’s plan is set for next week'); }}>Repeat last week’s plan (${sp.repeat.length} ${sp.repeat.length === 1 ? 'workout' : 'workouts'})</button>`}
      </div>`;
    })()}
    ${showGetPlan && html`<div class="u-p16 card tint mt16">
      <div class="u-aifs row"><span class="u-fs175">🗒️</span>
        <div class="grow"><h3 aria-level="2">Get your <span class="u-nw">4-week</span> plan</h3>
          <div class="u-mt4 small">Three quick questions, then a gentle plan shaped around you. Your current workouts stay saved.</div></div></div>
      <div class="grid2 bw mt12">
        <button class="btn" onClick=${() => setPlanOpen(true)}>Make my plan</button>
        <button class="btn ghost" onClick=${() => store.update((d) => { d.settings.planCardHidden = true; })}>Not now</button>
      </div>
    </div>`}
    ${showBackup && html`<${BackupHomeCard} onHide=${() => store.update((d) => { d.settings.accountCardHidden = true; })} />`}
    ${planOpen && html`<${PlanSheet} onClose=${() => setPlanOpen(false)} />`}
    ${actOpen && html`<${ActivitySheet} onClose=${() => setActOpen(false)} />`}

    ${(() => {
      const wb = welcomeBack(s, { doneToday: doneToday.length > 0 });
      return wb && html`<div class="hero-card mt16" role="status">
        <div class="row between top"><div><h2 style="color:#FFFFFF">${say('welcomeBack', s.profile.track)}</h2>
          <div class="small mt8">Here’s an easy 10-minute workout to restart. No pressure, just a gentle start.</div></div>
          <span style="font-size:2.125rem" aria-hidden="true">🌿</span></div>
        <button class="btn white block mt16" onClick=${() => startWorkout(easyRestartRoutine(uid, s.profile))}><${Icon} name="play" size=${18} fill="currentColor" /> Start easy workout</button>
        <button class="btn ghost block mt8" style="min-height:48px;color:#FFFFFF" onClick=${() => store.update((d) => { d.settings.welcomeSeen = today; })}>Not today</button>
      </div>`;
    })()}

    ${(() => {
      if (welcomeBack(s, { doneToday: doneToday.length > 0 })) return null;
      const nudge = todayNudge(s, { today, hour: new Date().getHours(), routineToday: !!rawRoutine, doneToday: doneToday.length > 0 });
      return nudge && html`<div class="u-p14 card peach mt16" role="status">
        <div class="u-aifs row"><span class="u-fs15" aria-hidden="true">🌤️</span>
          <div class="grow"><b>${nudge.title}</b><div class="small">${nudge.text}</div></div></div>
        <button class="u-mh48 btn ghost sm mt8" onClick=${() => store.update((d) => { d.settings.nudgeSeen = today; })}>Not today</button>
      </div>`;
    })()}

    ${(() => {
      if (welcomeBack(s, { doneToday: doneToday.length > 0 })) return null;
      const ev = eveningCheckin(s, { today, hour: new Date().getHours(), doneToday: doneToday.length > 0, tomorrow: (step && !step.finished ? planNameForDate(s, ymd(addDays(new Date(), 1)), today) : workoutForDate(s, ymd(addDays(new Date(), 1)))?.name) || null });
      return ev && html`<div class="u-p14 card tint mt16" role="status">
        <div class="u-aifs row"><span class="u-fs15" aria-hidden="true">🌙</span>
          <div class="grow"><b>${ev.title}</b><div class="small">${ev.text}</div></div></div>
        <button class="u-mh48 btn ghost sm mt8" onClick=${() => store.update((d) => { d.settings.eveningSeen = today; })}>Not tonight</button>
      </div>`;
    })()}

    ${step && !step.finished && !doneToday.length && html`<div class="hero-card mt16">
      <div class="row between top"><div><div class="small">${rawRoutine?.note === 'From your 4-week plan' ? 'Today · ' + (s.plan?.name || 'your 4-week plan') : 'Next up · ' + (s.plan?.name || 'your 4-week plan')}</div>
        <h2 style="color:#FFFFFF;margin-top:4px">Week ${step.item.week} · ${step.item.name.replace(/ (?=.$)/, " ")}</h2>
        <div class="small mt8" style="font-size:min(1rem,7.5vw)">${routineForEdited(s, step, uid).exercises.length} exercises · about ${estMinutes({ exercises: routineForEdited(s, step, uid).exercises })} min</div></div>
        <span style="font-size:2.125rem">🗒️</span></div>
      <div class="small mt8">Workout ${step.idx + 1} of ${step.total}. Take your time. If you miss a day, it simply waits for you.</div>
      <button class="btn white block tc mt16" onClick=${() => startWorkout(routineForEdited(s, step, uid), { planIdx: step.idx })}><${Icon} name="play" size=${18} fill="currentColor" /> ${rawRoutine ? 'Start workout' : 'Start it today instead'}</button>
            <button class="btn ghost block mt8 short-btn" style="color:#FFFFFF" onClick=${() => startWorkout(routineForEdited(s, step, uid), { planIdx: step.idx, short: true })}>Short on time? Do the 10-minute version</button>
    </div>`}
    ${step?.finished && html`<div class="card tint mt16"><div class="row"><span class="u-fs1875">🌟</span>
      <div class="grow"><h3 aria-level="2">You finished ${(s.plan?.name || 'your 4-week plan').split(/(4-week)/).map((x, i) => i % 2 ? html`<span class="u-nw">${x}</span>` : x)}!</h3><div class="small">Wonderful work. Ready for more? Make a fresh 4-week plan, or keep going with your own workouts in Workouts.</div></div></div>
      <button id="next-plan" class="btn block tc u-mh48 mt12" onClick=${() => setPlanOpen(true)}>Make my next <span class="u-nw">4-week</span> plan</button></div>`}

    <!-- Calories -->
    <div class="mt12"><${DayTypeChip} s=${s} date=${today} /></div>
    <button id="home-nutrition" class="card" style="width:100%;text-align:left;display:block" onClick=${() => nav.go('nutrition')}>
      <div class="row between"><h3 aria-level="2">Today’s nutrition</h3><span class="link" style="white-space:nowrap">Diary ›</span></div>
      ${hideN ? html`<p id="nums-hidden-home" class="mt12" style="margin-bottom:0">${tot.calories > 0 ? 'You have logged food today. Well done.' : 'Nothing logged yet today. Add a meal when you are ready.'}</p>` : html`<div class="row mt12" style="gap:12px 18px;flex-wrap:wrap;justify-content:center">
        <${Ring} value=${tot.calories} max=${t.calories} size=${138} stroke=${13} color=${left < 0 ? 'var(--peach)' : 'var(--sage)'}>
          <div><div class="u-fs1875 big-num"><${CountUp} value=${Math.abs(r0(left))} /></div>
          <div class="tiny">${left < 0 ? 'calories past goal' : 'calories left'}</div></div>
        </${Ring}>
        <div class="col grow" style="gap:10px;min-width:min-content;white-space:nowrap">
          <div class="row between" style="gap:12px"><span class="small">Eaten</span><b>${r0(tot.calories).toLocaleString()}</b></div>
          <div class="row between" style="gap:12px"><span class="small">Target</span><b>${t.calories.toLocaleString()}</b></div>
          ${healthConnected(s) && html`<div class="divider" style="margin:2px 0"></div><${BurnedRow} />`}
        </div>
      </div>`}
      <div class="row macro-row mt16" style="gap:14px;align-items:flex-start">
        <${MacroBar} label="Protein" value=${tot.protein} target=${t.protein} color="var(--protein)" />
        <${MacroBar} label="Carbs" value=${tot.carbs} target=${t.carbs} color="var(--carbs)" />
        <${MacroBar} label="Fat" value=${tot.fat} target=${t.fat} color="var(--fat)" />
      </div>
    </button>

    ${healthConnected(s) && html`<${StepsToday} />`}
    ${!showFirstMeal && !showStarter && showHealthCard(s) && html`<${HealthCard} />`}

    <!-- Quick actions -->
    <div class="grid2 quick2 mt12">
      <button class="u-p16 card peach row" onClick=${() => nav.go('nutrition', { open: 'scan' })}>
        <span class="thumb peach" style="background:var(--thumb-bg)"><${Icon} name="camera" /></span>
        <span class="u-tl col"><b>Scan a meal</b><span class="tiny">Take a photo, get an estimate</span></span>
      </button>
      <button class="u-p16 card tint row" onClick=${() => nav.go('progress', { open: 'weight' })}>
        <span class="thumb" style="background:var(--thumb-bg)"><${Icon} name="scale" /></span>
        <span class="u-tl col"><b>Log weight</b><span class="tiny">${lastW && !(s.settings.starterDefaults && s.weights.length === 1 && Math.abs(lastW.kg - lbToKg(150)) < 0.05) ? (hideN ? 'Add when you like' : `${weightOut(lastW.kg, units)} ${wUnit(units)}`) : 'Add today'}</span>${wvl && !hideN && html`<span id="wk-avg" class="tiny">${wvlD === 0 ? 'Same as last week' : (wvl.diffKg < 0 ? '−' : '+') + wvlD + ' ' + wUnit(units) + ' vs last week'}</span>`}</span>
      </button>
    </div>

    <!-- Today's workout -->
    <div class="section-title"><h2>Today’s workout</h2><a href="#" onClick=${(e) => { e.preventDefault(); nav.go('workouts', { tab: 'plan' }); }}>Plan ›</a></div>
    ${!doneToday.length && step && !step.finished && rawRoutine && !routine ? html`<div class="small" style="margin-bottom:4px">Your plan’s next workout is at the top of this page.</div>` : doneToday.length
      ? html`<div class="card tint"><div class="row"><span class="u-fs1875">🌟</span>
          <div class="grow"><h3>${say('workoutDone', s.profile.track)}</h3><div class="small" style="color:var(--sage-d)">${doneToday[0].name} · ${fmtDuration(doneToday[0].durationSec)} · ${doneToday[0].totalSets} sets</div></div></div></div>`
      : routine
        ? html`<div class="hero-card">
            <div class="row between top"><div><div class="small">Scheduled for today</div><h2 style="color:#FFFFFF;margin-top:4px">${routine.name.replace(/ (?=.$)/, " ")}</h2>
              <div class="small mt8" style="font-size:min(1rem,7.5vw)">${routine.exercises.length} exercises · about ${estMinutes(routine)} min</div></div>
              <span style="font-size:2.125rem">💪</span></div>
            <div class="chips mt12">${routine.exercises.slice(0, 4).map((x) => html`<span class="tag" style="background:rgba(255, 255, 255, .16);color:#FFFFFF">${byId[x.exId]?.name}</span>`)}
              ${routine.exercises.length > 4 && html`<span class="tag" style="background:rgba(255, 255, 255, .16);color:#FFFFFF">+${routine.exercises.length - 4}</span>`}</div>
            <button class="btn white block mt16" onClick=${() => startWorkout(routine)}><${Icon} name="play" size=${18} fill="currentColor" /> Start workout</button>
            <button class="btn ghost block mt8 short-btn" style="color:#FFFFFF" onClick=${() => startWorkout(routine, { short: true })}>Short on time? Do the 10-minute version</button>
          </div>`
        : html`<div class="card"><div class="row"><span class="u-fs1875">🌿</span>
            <div class="grow"><h3>${say('restDay', s.profile.track)}</h3><div class="small" id="rest-note">${step && !step.finished && !doneToday.length ? 'Today is a rest day. Your next workout is at the top of this page for when you feel ready. A walk or stretch is always a good idea.' : 'Nothing scheduled. A walk or stretch is always a good idea.'}</div></div></div>
            <button class="btn block tc mt16" id="rest-stretch" onClick=${() => startWorkout(restDayStretchRoutine(uid), { noWarmup: true })}><${Icon} name="play" size=${18} fill="currentColor" /><span>Try a <span style="white-space:nowrap">5-minute</span> stretch</span></button>
            <div class="grid2 fit2 mt16">
              <button class="btn secondary sm" onClick=${() => nav.go('workouts')}>Build a workout</button>
              <button class="btn secondary sm" onClick=${() => nav.go('workouts', { tab: 'mine' })}>My workouts</button>
            </div>
            <button class="u-mh48 btn secondary block mt8" id="log-activity-home" onClick=${() => setActOpen(true)}>🚶 Log a walk or other activity</button></div>`}

    <!-- This week -->
    <div class="section-title"><h2>This week</h2><span class="small" id="week-count">${weekPlanned ? `${weekDone} of ${weekPlanned} done` : joinedMidWeek && !weekDone ? 'Your first week starts now' : `${weekDone} ${weekDone === 1 ? 'workout' : 'workouts'} done`}</span></div>
    <div class="week-strip">
      ${[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const d = addDays(wk, i), ds = ymd(d);
        const done = completedOn(s, ds).length > 0, plan = plannedOn(ds);
        return html`<button class=${'day-pill' + (ds === today ? ' today' : '')} aria-label=${DOW[d.getDay()] + ' ' + d.getDate() + (done ? ', workout done' : plan ? ', workout planned' : '')} onClick=${() => nav.go('workouts', { tab: 'plan', date: ds })}>
          ${DOW[d.getDay()][0]}<b>${d.getDate()}</b><i class=${'dot ' + (done ? 'done' : plan ? 'plan' : '')}></i></button>`;
      })}
    </div>
    <div class="grid3 f3 mt12">
      <div class="card center" style="padding:14px 6px"><div class="stat"><div class="n">${s.history.length}</div><div class="l">Workouts</div></div></div>
      <div class="card center" style="padding:14px 6px"><div class="stat"><div class="n">${activeWeeksStreak(s)}</div><div class="l">Weeks in a row</div></div></div>
      <div class="card center" style="padding:14px 6px"><div class="stat"><div class="n">${loggedDays(s)}</div><div class="l">Days of food logged</div></div></div>
    </div>
    <${ShowedUp} s=${s} wk=${wk} joinedMidWeek=${joinedMidWeek} />
    <${AskCard} />
    ${needsBackup(s) && html`<div class="u-p14 card peach mt16 row" style="flex-wrap:wrap">
      <span class="u-fs15">💾</span>
      <div class="grow" style="flex:1 1 9.5rem"><b>Back up your progress</b><div class="tiny">Your data lives only on this phone. A backup file keeps it safe if anything happens.</div></div>
      <button class="btn sm" onClick=${() => nav.go('profile', { open: 'backup' })}>Back up</button>
    </div>`}
  </div>`;
}

export function estMinutes(r) {
  const sec = r.exercises.reduce((t, x) => t + x.sets * (40 + (x.rest || 60)), 0);
  return Math.max(10, Math.round(sec / 60 / 5) * 5);
}
/** Nudge a backup every 2 weeks once there's real data worth keeping. */
function needsBackup(s) {
  const twoWeeks = 14 * 86400000;
  const hasData = s.history.length >= 2 || loggedDays(s) >= 5;
  const since = s.settings.lastBackup || s.profile?.createdAt || Date.now();
  return hasData && Date.now() - since > twoWeeks;
}
const loggedDays = (s) => Object.values(s.diary).filter((d) => dayTotals(d).calories > 0).length;

/** Kind streak card: counts any workout, food log or water. Missed days are "rest passes", never failures. */
function ShowedUp({ s, wk, joinedMidWeek }) {
  const up = showedUpDates(s), { passesLeft } = showedUpStreak(s);
  const thisWeek = [0, 1, 2, 3, 4, 5, 6].filter((i) => up.has(ymd(addDays(wk, i)))).length;
  return html`<div class="card mt12" style="padding:14px 16px">
    <div class="row"><span class="u-fs15" aria-hidden="true">🌿</span>
      <div class="grow"><b>${thisWeek ? `You showed up ${thisWeek} ${thisWeek === 1 ? 'day' : 'days'} this week` : 'A fresh week, whenever you’re ready'}</b>
        <div class="small">A workout, a meal or a glass of water all count.</div></div></div>
    ${passesLeft > 0 && !joinedMidWeek && html`<div><div class="mt8" style="color:var(--sage-d);font-weight:600">🍃 ${passesLeft === 1 ? '1 rest day' : `${passesLeft} rest days`} free this week</div>
    <div class="small">Rest days never break your weeks in a row.</div></div>`}
  </div>`;
}

/** Premium: a few kind sentences about last week, written from her real numbers, once a week. Silent if anything goes wrong. */
const asked = new Set();
function WeekNote({ s, r }) {
  const member = isPremium(s), note = s.settings.weekNote;
  const have = note && note.weekStart === r.weekStart;
  useEffect(() => {
    if (!member || have || asked.has(r.weekStart) || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
    asked.add(r.weekStart);
    weekNoteCall(weekPayload(r, s), tweakOptions(s)).then((a) => {
      if (a?.note) store.update((d) => { d.settings.weekNote = { weekStart: r.weekStart, text: String(a.note).slice(0, 700), tweak: a.tweak || '', label: (tweakOptions(d).find((o) => o.id === a.tweak) || {}).label || '' }; });
    }).catch(() => { asked.delete(r.weekStart); });
  }, [member, have, r.weekStart]);
  if (!member || !have) return null;
  const canDo = note.tweak && note.label && !note.done;
  return html`<div class="mt12" id="week-note" style="border-top:1px solid var(--line,#00000011);padding-top:12px">
    <b><span aria-hidden="true">✨</span> Your week, in words</b>
    <p class="mt8" style="margin:8px 0 0">${note.text}</p>
    ${canDo && html`<div class="mt12" style="font-weight:600">${note.label}?</div><div class="grid2 bw mt8"><button class="btn sm" id="week-do" style="min-height:48px" onClick=${() => {
      let res = null; store.update((d) => { res = applyTweak(d, note.tweak); d.settings.weekNote = { ...d.settings.weekNote, done: true }; });
      toast(res ? 'Done. You can change it any time in your plan.' : 'That day is already planned, so I left it alone.'); }}>Yes, do it</button>
      <button class="btn secondary sm" style="min-height:48px" onClick=${() => store.update((d) => { d.settings.weekNote = { ...d.settings.weekNote, done: true }; })}>Not now</button></div>
`}
  </div>`;
}

/** Premium: once a week the plan makes small, safe changes from how workouts felt, says what and why in one line, and can be undone. Silent when nothing is needed. */
function AdaptCard() {
  const s = useStore();   // its own subscription: the first-run update happens in an effect, before Home's own subscription is live
  const member = isPremium(s), wk = ymd(startOfWeek(new Date())), rec = s.settings.adapt;
  useEffect(() => {
    if (!member || s.active || s.settings.adaptChecked === wk) return;
    let n = 0;
    store.update((d) => { d.settings.adaptChecked = wk; const plan = planAdaptations(d); const r = plan.changes.length ? applyAdaptations(d, plan) : null; if (r) { d.settings.adapt = r; n = r.lines.length; } });
    if (n) bump('plan', n);
  }, [member, wk]);
  if (!member || !rec || rec.weekStart !== wk || rec.seen) return null;
  return html`<div class="card tint mt12 u-p16" id="adapt-note" role="group" aria-label="Your plan, adjusted">
    <b><span aria-hidden="true">✨</span> Your plan, adjusted</b>
    ${rec.lines.map((l) => html`<p class="mt8" style="margin:8px 0 0">${l}</p>`)}
    <div class="grid2 bw mt12"><button class="btn sm" id="adapt-ok" style="min-height:48px" onClick=${() => store.update((d) => { d.settings.adapt = { ...d.settings.adapt, seen: true }; })}>Sounds good</button>
      <button class="btn secondary sm" id="adapt-undo" style="min-height:48px" onClick=${() => { let n = 0; store.update((d) => { n = undoAdaptations(d, d.settings.adapt); d.settings.adapt = { ...d.settings.adapt, seen: true }; }); toast(n ? 'Put back the way it was.' : 'You already changed that yourself, so I left it.'); }}>Undo</button></div>
  </div>`;
}

/** Monday recap of last week. Shows Mon-Wed until she taps "Got it". Always kind, never a scorecard. */
function recapNow(s) {
  const now = new Date(), dow = (now.getDay() + 6) % 7; // Mon=0
  const r = dow <= 2 ? weeklyRecap(s, now) : null;
  return r && s.settings.recapSeen !== r.weekStart ? r : null;
}
function Recap({ s }) {
  const r = recapNow(s);
  if (!r) return null;
  const units = s.profile.units;
  const line = (icon, text) => html`<div class="row" style="gap:10px;padding:4px 0"><span aria-hidden="true">${icon}</span><span>${text}</span></div>`;
  return html`<div class="u-p16 card tint mt12">
    <h3>Last week, nicely done 🌿</h3>
    <div class="mt8">
      ${r.workouts ? line('💪', `${r.workouts} ${r.workouts === 1 ? 'workout' : 'workouts'}${r.minutes ? `, ${r.minutes} minutes moving` : ''}`) : line('💪', 'A rest week for workouts, and that is okay')}
      ${r.activities > 0 && line('🚶', `${r.activities} ${r.activities === 1 ? 'walk or activity' : 'walks and activities'}, ${r.activityMinutes} minutes`)}
      ${r.steps >= 1000 ? line('👟', `${r.steps.toLocaleString()} steps${r.runs ? ` and ${r.runs} ${r.runs === 1 ? 'run' : 'runs'}` : ''}`) : null}
      ${r.proteinDays ? line('🥚', `Protein goal reached on ${r.proteinDays} ${r.proteinDays === 1 ? 'day' : 'days'}`) : null}
      ${r.waterDays ? line('💧', `Water logged on ${r.waterDays} ${r.waterDays === 1 ? 'day' : 'days'}`) : null}
      ${r.wins.slice(0, 2).map((w) => line('⭐', `${w.name} up ${weightOut(w.gainKg, units)} ${wUnit(units)}!`))}
    </div>
    ${s.streak?.current > 1 && html`<div class="row" style="gap:10px;padding:4px 0"><span aria-hidden="true">🔥</span><span>${say('streak', s.profile.track, s.streak.current)}</span></div>`}
    <div class="small mt8">${r.tip}</div>
    <${WeekNote} s=${s} r=${r} />
    <button class="u-mh48 btn secondary sm mt12" onClick=${() => store.update((d) => { d.settings.recapSeen = r.weekStart; })}>Got it</button>
  </div>`;
}
