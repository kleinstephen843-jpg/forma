// START WORKOUT: guided player with sets, rest timer, next-up preview and a summary.
import { html, useState, useEffect, useRef } from '../lib.js';
import { syncPush } from '../push.js';
import { planNativeReminder } from '../native.js';
import { writeHealthWorkout } from '../health.js';
import { PUSH_OPEN, PREMIUM_API, NO_LIVE_CALLS } from '../config.js';
import { useStore, store, uid } from '../store.js';
import { Icon, Sheet, confetti, Confirm, toast, InfoTip } from '../ui.js';
import { MiniBody } from '../anatomy.js';
import { ExerciseDemo, hasDemo } from '../demos.js';
import { byId, MUSCLES } from '../data/exercises.js';
import { ymd, fmtClock, fmtDuration, personalRecords, weightOut, weightIn, wUnit } from '../calc.js';
import { ExerciseSheet } from './workouts.js';
import { suggestNext, warmupSets, afterSet, dropSet, shortMoves, shortRoutine } from '../progression.js';
import { cleanNote, lastNoteFor, NOTE_MAX } from '../notes.js';
import { FaqSheet } from './faqui.js';
import { SwapSheet } from './swap.js';
import { swapInActive, swapInRoutine } from '../swap.js';
import { chime, unlockAudio, keepAwake } from '../awake.js';
import { trackOf } from '../track.js';
import { plateLoad, DEFAULT_BAR, PLATES, lastSets } from '../lifts.js';
import { cardOn, photoAllowed, cardData, drawWorkoutCard, shareWorkoutCard } from '../workoutcard.js';
import { pointsFor, levelFor, pointsOn } from '../points.js';
import { view as viewStreak, localDay } from '../streak.js';

// Warm-up (about 3 min) and cool-down (about 2 min) built from the gentle mobility moves.
const LOWER = new Set(['quads', 'hamstrings', 'glutes', 'calves', 'adductors', 'abductors']);
export function stretchPlan(exIds, track = 'gentle') {
  // E0.2: Lift and Lock In use a short dynamic warm-up (march, arm circles, bodyweight squats). Gentle is unchanged.
  if (track === 'lift' || track === 'lockin') return {
    warm: ['standing-march', 'arm-circles', 'squat'].filter((id) => byId[id]),
    cool: ['childs-pose', 'hamstring-stretch', 'thread-the-needle'].filter((id) => byId[id]),
  };
  const prim = exIds.flatMap((id) => byId[id]?.primary || []);
  const lower = prim.filter((m) => LOWER.has(m)).length >= prim.length / 2;
  return {
    warm: ['standing-march', 'cat-cow', lower ? 'ankle-circles' : 'wall-angels', 'chest-opener'].filter((id) => byId[id]),
    cool: ['childs-pose', 'hamstring-stretch', lower ? 'hip-flexor-stretch' : 'thread-the-needle'].filter((id) => byId[id]),
  };
}
export const WARM_SEC = 45, COOL_SEC = 40;

export function startWorkout(routine, meta = {}) {
  if (meta.short) routine = shortRoutine(routine); // E2.1
  const s = store.get();
  const last = {};
  for (const h of s.history) for (const e of h.exercises) {
    const w = e.sets.filter((x) => x.done && x.weight).map((x) => x.weight);
    if (w.length) last[e.exId] = w[w.length - 1];
  }
  const ids = routine.exercises.filter((x) => byId[x.exId]).map((x) => x.exId);
  const plan = s.settings.noWarmup || meta.noWarmup || !ids.length ? null : stretchPlan(ids, trackOf(s.profile));
  store.update((st) => {
    st.active = {
      ...(plan ? { stage: 'warmup', si: 0, warm: plan.warm, cool: plan.cool, track: trackOf(s.profile) } : {}),
      id: uid(), routineId: routine.id, name: routine.name, startedAt: Date.now(), ...(meta.short ? { short: true } : {}), ...(typeof meta.planIdx === 'number' ? { planIdx: meta.planIdx } : {}), idx: 0, restUntil: null, restTotal: 0,
      exercises: routine.exercises.filter((x) => byId[x.exId]).map((x) => ({
        exId: x.exId, name: byId[x.exId].name, rest: x.rest, unit: byId[x.exId].unit, ...(x.ss ? { ss: true } : {}),
        sets: Array.from({ length: x.sets }, () => ({ reps: x.reps, weight: last[x.exId] ?? '', done: false })),
      })),
    };
  });
  window.scrollTo({ top: 0 });
}

const beep = chime;

export function Player() {
  const s = useStore();
  const a = s.active;
  const units = s.profile.units;
  const [ask, setAsk] = useState(false);
  const [info, setInfo] = useState(null);
  const [faq, setFaq] = useState(false);
  const [swap, setSwap] = useState(false);
  const [platesOpen, setPlatesOpen] = useState(false); // E1.7
  const [film, setFilm] = useState(false); // E3.5 filming mode (Lift)
  const [addW, setAddW] = useState({}); // exIds where she tapped "+ Add weight"
  const [oldOk, setOldOk] = useState(false); // she chose to keep going with a workout left from an earlier day
  const painTip = !s.settings.painTipSeen;
  const effortOn = !!s.settings.effortSets && ['lift', 'prep'].includes(trackOf(s.profile)); // E1.6
  useEffect(() => keepAwake(), []);
  // A phone call or a chat that leaves the app for a few minutes must not count as workout time (persona 58).
  useEffect(() => {
    const back = () => { if (!store.get().active?.leftAt) return; store.update((st) => { const x = st.active; if (!x?.leftAt) return; const g = Date.now() - x.leftAt; x.leftAt = null; if (g > 120000) x.pausedMs = (x.pausedMs || 0) + g; }); };
    const on = () => { if (document.hidden) store.update((st) => { if (st.active && !st.active.leftAt) st.active.leftAt = Date.now(); }); else back(); };
    back(); document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  useEffect(() => { const f = () => unlockAudio(); document.addEventListener('pointerdown', f, true); return () => document.removeEventListener('pointerdown', f, true); }, []);
  // No timer here on purpose: clocks are their own components, so typing in the set boxes is never lost.

  if (a.finished) return html`<${Summary} a=${a} units=${units} />`;
  if (a.stage === 'warmup' || a.stage === 'cooldown') return html`<${Stretch} a=${a} gentle=${!!s.settings.gentle} />`;

  const ex = a.exercises[a.idx];
  const meta = byId[ex.exId];
  const liftLast = trackOf(s.profile) === 'lift' ? lastSets(s.history, ex.exId, ymd()) : []; // E1.8: last session, set by set
  // Just my body + a move that needs no kit + never a weight entered for it: no empty "lb" column (a link brings it back).
  const bodyOnly = (s.profile?.equipment || ['none']).every((e) => e === 'none');
  const noKit = (meta?.equipment || []).every((e) => e === 'none' || e === 'mat');
  const hadWeight = ex.sets.some((x) => +x.weight > 0) || (s.history || []).some((h) => (h.exercises || []).some((e) => e.exId === ex.exId && (e.sets || []).some((x) => +x.weight > 0)));
  const hideW = bodyOnly && noKit && !hadWeight && !addW[ex.exId];
  const next = a.exercises[a.idx + 1];
  const allDone = ex.sets.every((x) => x.done);
  const activeSet = ex.sets.findIndex((x) => !x.done);
  const doneSets = a.exercises.reduce((t, e) => t + e.sets.filter((x) => x.done).length, 0);
  const totalSets = a.exercises.reduce((t, e) => t + e.sets.length, 0);

  const upd = (fn) => store.update((st) => fn(st.active));
  function toggleSet(i) {
    const wasDone = ex.sets[i].done;
    upd((st) => {
      st.exercises[st.idx].sets[i].done = !wasDone;
      const lastSetOfWorkout = !wasDone && st.idx === st.exercises.length - 1 && st.exercises[st.idx].sets.every((x) => x.done);
      if (wasDone) return;
      const nx = afterSet(st.exercises, st.idx, i); // E1.5: superset partner / drop set follow with no rest
      const restS = ex.ss && nx.idx !== st.idx ? 0 : ex.rest;
      if (nx.idx !== st.idx) st.idx = nx.idx;
      if (nx.rest && restS > 0 && !lastSetOfWorkout) { st.restUntil = Date.now() + ex.rest * 1000; st.restTotal = ex.rest; }
    });
  }
  const go = (i) => upd((st) => { st.idx = i; st.restUntil = null; });
  const doneAny = doneSets > 0;
  function wrapUp() {
    if (a.cool?.length && doneAny) { upd((st) => { st.stage = 'cooldown'; st.si = 0; st.restUntil = null; }); window.scrollTo({ top: 0 }); }
    else finish();
  }
  function finish() { upd((st) => { st.finished = true; st.endedAt = Date.now(); st.restUntil = null; }); }

  return html`<div class="player">
    <div class="row between">
      <button class="icon-btn" aria-label="End workout" onClick=${() => setAsk(true)}><${Icon} name="x" /></button>
      <div class="center"><div class="tiny" style="font-size:min(.875rem,5.5vw);overflow-wrap:anywhere">${a.name.replace(/ (?=.$)/, " ")}</div><${Elapsed} since=${a.startedAt + (a.pausedMs || 0)} /></div>
      <button class="btn secondary sm" onClick=${() => (doneSets < totalSets ? setAsk(true) : finish())}>Finish</button>
    </div>
    ${trackOf(s.profile) === 'lift' && html`<button id="film-on" class="link u-mh48" onClick=${() => setFilm(true)}>Filming mode</button>`}
    ${!oldOk && Date.now() - a.startedAt > 6 * 3600000 && html`<div class="notice info mt12" role="note"><${Icon} name="clock" size=${18} /><div class="u-f1">You started this on ${new Date(a.startedAt).toLocaleDateString(undefined, { weekday: 'long' })} and left it. Pick it up where you stopped, or save what you did.
      <div class="row gap8 mt8" style="flex-wrap:wrap"><button class="btn sm" style="min-height:48px" onClick=${() => setOldOk(true)}>Keep going</button><button class="btn secondary sm" style="min-height:48px" onClick=${() => setAsk(true)}>Save or discard</button></div></div></div>`}
    ${painTip && html`<div class="notice info mt12" role="note"><${Icon} name="heart" size=${18} /><div class="u-f1">Go at your own pace. Stop if you feel sharp pain.
      <button class="link" style="display:block;min-height:48px" onClick=${() => store.update((st) => { st.settings.painTipSeen = true; })}>Got it</button></div></div>`}
    ${!a.short && doneSets === 0 && a.exercises.length > 1 && html`<button id="make-short" class="link u-mh48" onClick=${() => store.update((st) => { const x = st.active; const m = shortMoves(x.exercises.map((e) => ({ ...e, sets: e.sets.length }))); const old = x.exercises; x.exercises = m.map((e, i) => { const o = { ...old[i], sets: old[i].sets.slice(0, e.sets) }; if (!e.ss) delete o.ss; return o; }); x.idx = 0; x.short = true; })}>Short on time? Switch to the 10-minute version</button>`}
    ${a.short && html`<div class="tiny mt8" id="short-note">10-minute version. It counts as today's workout.</div>`}
    <div class="progress-dots mt16">${a.exercises.map((e, i) => html`<i class=${e.sets.every((x) => x.done) ? 'done' : i === a.idx ? 'cur' : ''}></i>`)}</div>
    ${(() => { const ln = lastNoteFor(s.history, a.routineId, a.name); return ln && html`<div class="u-ink2 small mt8" id="last-note">Last time you wrote: “${ln.text}”</div>`; })()}
    <div class="tiny mt8">Exercise ${a.idx + 1} of ${a.exercises.length} · ${doneSets} of ${totalSets} sets done</div>

    <div class="row mt16" style="gap:14px;flex-wrap:wrap" key=${a.idx}>
      ${hasDemo(ex.exId)
        ? html`<div style="width:140px;flex:none"><${ExerciseDemo} exId=${ex.exId} key=${ex.exId} small=${true} /></div>`
        : html`<div style="width:86px;flex:none;background:var(--art-bg);border-radius:18px;padding:6px"><${MiniBody} primary=${meta.primary} secondary=${meta.secondary} /></div>`}
      <div class="grow" style="flex:1 1 9.5rem;min-width:min-content;max-width:100%">
        <h1 style="overflow-wrap:break-word;font-size:min(1.75rem,11.5vw)">${ex.name}</h1>
        <div class="small mt8">${ex.sets.length} ${ex.sets.length === 1 ? 'set' : 'sets'} × ${ex.sets[0]?.reps} ${ex.unit === 'sec' ? 'seconds' : 'reps'} · ${ex.rest}s rest ${ex.unit !== 'sec' && html`<${InfoTip} id="reps" label="sets and reps" />`}</div>
        ${(ex.ss || a.exercises[a.idx - 1]?.ss) && html`<div class="tiny mt8" id="ss-line"><b>Superset</b> with ${ex.ss ? a.exercises[a.idx + 1].name : a.exercises[a.idx - 1].name}. Do one set of each, then rest.</div>`}
        ${lastTime(s.history, ex.exId, units, ex.unit)}
        ${(s.settings.gentle || (s.profile?.trouble || []).some((x) => x !== 'none')) && meta.gentle && html`<div class="u-ink2 small mt8" id="gentle-line"><b>${s.settings.gentle ? 'Gentle' : 'Easier on you'}:</b> ${meta.gentle.how}</div>`}
        <div class="row gap8 mt8" style="flex-wrap:wrap"><button class="u-mh48 link" onClick=${() => setInfo(meta)}>How to do it ›</button><button class="u-mh48 link" id="faq-open" onClick=${() => setFaq(true)}>Common questions ›</button>
          ${!ex.sets.some((x) => x.done) && html`<button class="u-mh48 link" onClick=${() => setSwap(true)}>Swap this move ⇄</button>`}
          ${trackOf(s.profile) === 'lift' && (meta.equipment || []).includes('barbell') && html`<button class="u-mh48 link" id="plates-btn" onClick=${() => setPlatesOpen(true)}>Plates</button>`}</div>
      </div>
    </div>
    ${(() => {
      if (ex.sets.some((x) => x.done)) return null;
      const sg = suggestNext(s.history, ex.exId, { units, unit: ex.unit, targetReps: Math.min(...ex.sets.map((x) => +x.reps || 0)) });
      if (!sg || sg.kind === 'same') return null;
      const applied = ex.sets.every((x) => Math.abs((+x.weight || 0) - sg.kg) < 0.01);
      return html`<div class="card flat mt16" style="padding:10px 12px">
        <div style="font-weight:700">Try ${sg.shown} ${wUnit(units)} today</div>
        <div class="u-ink2 small">${sg.text}</div>
        ${applied ? html`<div class="tiny mt8">Added to your sets. You can change it anytime.</div>`
          : html`<button class="u-mh48 btn secondary mt8" onClick=${() => upd((x) => { x.exercises[x.idx].sets.forEach((t) => { if (!t.done) t.weight = sg.kg; }); })}>Use ${sg.shown} ${wUnit(units)}</button>`}
      </div>`;
    })()}

    ${(() => {
      // E1.4: Lift only. Before the first heavy compound move, offer warm-up sets worked out from the working weight; one tap skips.
      if (trackOf(s.profile) !== 'lift' || meta?.kind !== 'compound' || ex.sets.some((x) => x.done) || a.warmSkip) return null;
      if (a.exercises.findIndex((e) => byId[e.exId]?.kind === 'compound' && e.sets.some((x) => +x.weight > 0)) !== a.idx) return null;
      const ws = warmupSets(Math.max(...ex.sets.map((x) => +x.weight || 0)), units);
      if (!ws.length) return null;
      return html`<div class="card flat mt16" id="warmup-sets" style="padding:10px 12px">
        <div style="font-weight:700">Warm-up sets first</div>
        <div class="u-ink2 small">${ws.map((x) => `${x.shown} ${wUnit(units)} × ${x.reps}`).join(' · ')}</div>
        <button class="u-mh48 link" id="skip-warmup" onClick=${() => upd((x) => { x.warmSkip = true; })}>Skip warm-up sets</button>
      </div>`;
    })()}

    <div class="card mt16" style="padding:10px 14px">
      <div class=${'set-row' + (hideW ? ' no-w' : '')} style="padding-top:2px"><span class="tiny center">Set</span>${!hideW && html`<span class="tiny center">${wUnit(units)}</span>`}<span class="tiny center">${ex.unit === 'sec' ? 'Sec' : 'Reps'}</span><span class="tiny center">Done</span></div>
      ${ex.sets.map((st, i) => html`<div class=${'set-row' + (hideW ? ' no-w' : '') + (i === activeSet ? ' active' : '')}>
        <span class="n" title=${st.drop ? 'Drop set' : ''}>${st.drop ? 'D' : i + 1}</span>
        ${!hideW && html`<${SetField} key=${`w${a.idx}-${i}`} mode="decimal" label=${`Set ${i + 1} weight in ${wUnit(units)}`} placeholder="—"
          value=${st.weight === '' ? '' : String(weightOut(st.weight, units))}
          onCommit=${(v) => upd((x) => { x.exercises[x.idx].sets[i].weight = v === '' ? '' : weightIn(v, units); })} />`}
        <${SetField} key=${`r${a.idx}-${i}`} mode="numeric" label=${`Set ${i + 1} ${ex.unit === 'sec' ? 'seconds' : 'reps'}`} placeholder="0"
          value=${String(st.reps)}
          onCommit=${(v) => upd((x) => { x.exercises[x.idx].sets[i].reps = v === '' ? 0 : Math.round(v); })} />
        <button class=${'set-check' + (st.done ? ' on' : '')} aria-label=${st.done ? 'Mark set not done' : 'Complete set'} onClick=${() => toggleSet(i)}><${Icon} name="check" size=${22} stroke=${3} /></button>
      </div>${liftLast[i] && html`<div class="tiny last-set" data-last=${i} style="padding:0 0 4px 4px;color:var(--muted)">Last: ${liftLast[i].weight ? `${weightOut(liftLast[i].weight, units)} ${wUnit(units)} × ` : ''}${liftLast[i].reps}${ex.unit === 'sec' ? ' sec' : ''}</div>`}${effortOn && st.done && ex.unit !== 'sec' && html`<div class="row gap8 rir-row" role="group" aria-label=${`Set ${i + 1}: reps left in the tank`} style="flex-wrap:wrap;padding:2px 0 8px"><span class="tiny">Reps left</span>
        ${[0, 1, 2, 3, 4].map((n) => html`<button class=${'chip' + (st.rir === n ? ' on' : '')} data-rir=${n} aria-pressed=${st.rir === n ? 'true' : 'false'} style="min-height:36px;min-width:36px" onClick=${() => upd((x) => { const t = x.exercises[x.idx].sets[i]; if (t.rir === n) delete t.rir; else t.rir = n; })}>${n === 4 ? '4+' : n}</button>`)}</div>`}`)}
      <div class="row between mt8 u-wrap" style="row-gap:0">
        <span class="row gap8 u-wrap" style="row-gap:0"><button class="link u-nw" onClick=${() => upd((x) => { const e = x.exercises[x.idx]; const l = e.sets[e.sets.length - 1]; const { drop: _d, ...rest } = l; e.sets.push({ ...rest, done: false }); })}>+ Add set</button>
        ${ex.unit !== 'sec' && !hideW && html`<button class="link u-nw" id="add-drop" onClick=${() => upd((x) => { const e = x.exercises[x.idx]; e.sets.push(dropSet(e.sets[e.sets.length - 1], units)); })}>+ Drop set</button>`}</span>
        ${ex.sets.length > 1 && html`<button class="link u-nw" style="color:var(--muted);margin-left:auto" onClick=${() => upd((x) => { x.exercises[x.idx].sets.pop(); })}>Remove last set</button>`}
      </div>
    </div>
    ${hideW
      ? html`<div class="center mt8"><button class="u-mh48 link" id="add-weight" onClick=${() => setAddW((o) => ({ ...o, [ex.exId]: true }))}>+ Add weight</button></div>`
      : html`<p class="tiny center mt8">Weight is optional. Leave it blank for moves with no weights.</p>`}

    <div class="u-f1"></div>
    ${next
      ? html`<div class="card flat mt16 row" style="flex-wrap:wrap"><span class="tiny" style="font-weight:700">NEXT</span><b class="grow" style="min-width:min-content">${next.name}</b><span class="tiny">${next.sets.length} × ${next.sets[0]?.reps}</span></div>`
      : html`<div class="card flat mt16 row"><span class="u-fs125">🏁</span><b class="grow">Last exercise — almost there!</b></div>`}
    <div class="row mt12 gap8">
      <button class="icon-btn" aria-label="Previous exercise" disabled=${a.idx === 0} style=${a.idx === 0 ? 'opacity:.35' : ''} onClick=${() => go(a.idx - 1)}><${Icon} name="left" /></button>
      ${next
        ? html`<button class=${'btn grow ' + (allDone ? '' : 'secondary')} onClick=${() => go(a.idx + 1)}>${allDone ? 'Next exercise' : 'Skip to next'} <${Icon} name="right" size=${18} /></button>`
        : html`<button class="btn grow peach" onClick=${wrapUp}><${Icon} name="check" size=${18} /> Complete workout</button>`}
    </div>

    ${film && trackOf(s.profile) === 'lift' && html`<${FilmMode} ex=${ex} idx=${a.idx} count=${a.exercises.length} activeSet=${activeSet} restUntil=${a.restUntil} unit=${units}
      onDone=${() => activeSet >= 0 && toggleSet(activeSet)} onSkip=${() => upd((x) => { x.restUntil = null; if (allDone && next) x.idx += 1; })} onExit=${() => setFilm(false)} />`}
    ${a.restUntil && !film && html`<${RestOverlay} until=${a.restUntil} total=${a.restTotal}
      label=${allDone && next ? html`Up next: <b>${next.name}</b>` : html`Next: set ${activeSet + 1} of ${ex.name}`}
      onAdd=${() => upd((x) => { x.restUntil += 15000; x.restTotal += 15; })}
      onSkip=${() => upd((x) => { x.restUntil = null; if (allDone && next) x.idx += 1; })} />`}

    ${platesOpen && html`<${PlatesSheet} units=${units} weightKg=${+(ex.sets[activeSet >= 0 ? activeSet : ex.sets.length - 1]?.weight) || 0} bar=${s.settings.barWeight} onClose=${() => setPlatesOpen(false)} />`}
    ${swap && html`<${SwapSheet} ex=${meta} profile=${s.profile} taken=${a.exercises.map((e) => e.exId)} allowAlways=${!!a.routineId && s.routines.some((r) => r.id === a.routineId)} onClose=${() => setSwap(false)}
      onPick=${(id, always) => {
        const oldId = ex.origId || ex.exId;
        store.update((st) => {
          swapInActive(st.active, id, st.profile);
          if (always) { const r = st.routines.find((q) => q.id === st.active.routineId); if (r) swapInRoutine(r, oldId, id, st.profile); }
        });
        setSwap(false);
        toast(always ? 'Swapped. Saved in this workout.' : 'Swapped for today');
      }} />`}
    ${faq && html`<${FaqSheet} onClose=${() => setFaq(false)} />`}
    ${info && html`<${ExerciseSheet} ex=${info} readOnly today onClose=${() => setInfo(null)} />`}
    ${ask && html`<${Sheet} title="End workout?" onClose=${() => setAsk(false)}>
      <p class="u-mt0 sub">You’ve completed ${doneSets} of ${totalSets} sets.</p>
      <button class="btn block" disabled=${!doneSets} onClick=${() => { setAsk(false); finish(); }}>Save & finish</button>
      <button class="btn danger block mt8" onClick=${() => { store.update((st) => { st.active = null; }); toast('Workout discarded'); }}>Discard workout</button>
      <button class="btn ghost block mt8" onClick=${() => setAsk(false)}>Keep going</button>
    </${Sheet}>`}
  </div>`;
}

const WARM_WORDS = {
  lift: { line: 'dynamic warm-up, get loose', steps: {
    'standing-march': ['Stand tall and march in place, driving your knees up.', 'Swing your arms and build the pace.', 'Breathe steadily and get warm.'],
    'arm-circles': ['Stand tall, arms out to the sides.', 'Make big circles, 10 forward, then 10 back.', 'Keep your shoulders down and relaxed.'],
    'squat': ['Stand with feet shoulder-width apart.', 'Sit your hips back and down, chest up.', 'Drive through your feet to stand. Do 10 smooth reps.'] } },
  lockin: { line: 'short and upbeat', steps: {
    'standing-march': ['March in place, nice and bouncy.', 'Swing your arms.', 'Keep it quick and light.'],
    'arm-circles': ['Arms out wide.', 'Big circles forward, then back.', 'Easy shoulders.'],
    'squat': ['Feet shoulder-width apart.', 'Sit back and down, then stand tall.', 'Ten easy reps. You are warm.'] } },
};
const warmWords = (t) => WARM_WORDS[t] || { line: 'nice and easy, no rushing', steps: {} };

/** One timed warm-up / cool-down move at a time. Skippable at any point. */
function Stretch({ a, gentle }) {
  const warm = a.stage === 'warmup';
  const list = (warm ? a.warm : a.cool) || [];
  const secs = warm ? WARM_SEC : COOL_SEC;
  const i = Math.min(a.si || 0, list.length - 1);
  const meta = byId[list[i]];
  const last = i >= list.length - 1;
  const upd = (fn) => store.update((st) => st.active && fn(st.active));
  const leave = () => { window.scrollTo({ top: 0 }); upd(leaveFn); };
  const leaveFn = (st) => {
    if (warm) { st.stage = 'main'; st.si = 0; } else { st.finished = true; st.endedAt = Date.now(); st.restUntil = null; }
  };
  const next = () => { window.scrollTo({ top: 0 }); if (last) leave(); else upd((st) => { st.si = i + 1; }); };
  const mins = warm ? 3 : 2;
  return html`<div class="player">
    <div class="row between">
      <button class="icon-btn" aria-label=${warm ? 'Skip warm-up' : 'Skip cool-down'} onClick=${leave}><${Icon} name="x" /></button>
      <div class="center"><div class="tiny">${a.name}</div><b>${warm ? 'Warm-up' : 'Cool-down'} · about ${mins} minutes</b></div>
      <span style="width:48px"></span>
    </div>
    <div class="progress-dots mt16">${list.map((_, k) => html`<i class=${k < i ? 'done' : k === i ? 'cur' : ''}></i>`)}</div>
    <div class="tiny mt8">Move ${i + 1} of ${list.length} · ${warmWords(a.track).line}</div>
    <div class="center mt16" key=${list[i]}>
      ${hasDemo(meta.id)
        ? html`<div style="width:200px;margin:0 auto"><${ExerciseDemo} exId=${meta.id} key=${meta.id} small=${true} /></div>`
        : html`<div style="width:120px;margin:0 auto"><${MiniBody} primary=${meta.primary} secondary=${meta.secondary} /></div>`}
      <h1 class="u-fs175 mt12">${meta.name}</h1>
    </div>
    <div class="card mt16">
      ${gentle && meta.gentle
        ? html`<div><b>Gentle:</b> ${meta.gentle.how}</div>`
        : html`<ol style="margin:0;padding-left:1.2em">${(warm && warmWords(a.track).steps[meta.id] || meta.steps).slice(0, 3).map((t) => html`<li style="margin:4px 0">${t}</li>`)}</ol>`}
      <p class="u-mb0 tiny mt8">Stop if you feel sharp pain.</p>
    </div>
    <${StretchClock} key=${list[i] + i + a.stage} secs=${secs} />
    <div class="u-f1"></div>
    <button class="btn block mt16" onClick=${next}>${last ? (warm ? 'Start workout' : 'Finish') : 'Next move'} <${Icon} name="right" size=${18} /></button>
    <button class="btn ghost block mt8" onClick=${leave}>${warm ? 'Skip warm-up' : 'Skip cool-down'}</button>
  </div>`;
}

/** Gentle countdown for one stretch; a soft beep at zero, never forces her on. */
function StretchClock({ secs }) {
  const [t0] = useState(Date.now());
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);
  const left = Math.max(0, secs - Math.floor((now - t0) / 1000));
  const fired = useRef(false);
  useEffect(() => { if (left === 0 && !fired.current) { fired.current = true; beep(); } }, [left]);
  return html`<div class="center mt16" role="timer" aria-live="off">
    <div style="font-family:var(--serif);font-size:3rem;font-variant-numeric:tabular-nums">${fmtClock(left)}</div>
    <div class="small">${left === 0 ? 'Lovely. Tap Next when you’re ready.' : 'Take your time'}</div>
  </div>`;
}

/** "Last time: 12.5 lb × 10 · 3 sets" from the most recent workout that included this exercise. */
function lastTime(history, exId, units, unit) {
  for (let i = history.length - 1; i >= 0; i--) {
    const e = history[i].exercises.find((x) => x.exId === exId);
    const done = e?.sets.filter((x) => x.done) || [];
    if (!done.length) continue;
    const best = done.reduce((a, b) => (+b.weight > +a.weight || (+b.weight === +a.weight && b.reps > a.reps) ? b : a));
    const w = +best.weight ? `${weightOut(best.weight, units)} ${wUnit(units)} × ` : '';
    return html`<div class="tag gray mt8">Last time: ${w}${best.reps} ${unit === 'sec' ? 'sec' : 'reps'} · ${done.length} set${done.length > 1 ? 's' : ''}</div>`;
  }
  return null;
}

/** Small self-ticking clock so only this text re-renders each second. */
function Elapsed({ since }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  return html`<b style="font-variant-numeric:tabular-nums">${fmtClock((now - since) / 1000)}</b>`;
}

/** E3.5: a big, clean screen for filming a set: set counter, lift, rest timer, nothing small. Exit puts everything back. */
function FilmMode({ ex, idx, count, activeSet, restUntil, unit, onDone, onSkip, onExit }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  useEffect(() => keepAwake(), []);
  const left = restUntil ? Math.ceil((restUntil - now) / 1000) : 0;
  useEffect(() => { if (restUntil && now >= restUntil) { if (Date.now() - restUntil < 4000) beep(); store.update((st) => { if (st.active) st.active.restUntil = null; }); } }, [now >= restUntil, restUntil]);
  const resting = restUntil && left > 0;
  const total = ex.sets.length, cur = activeSet >= 0 ? activeSet + 1 : total;
  const set = ex.sets[activeSet >= 0 ? activeSet : total - 1] || {};
  return html`<div id="film-mode" class="film-mode" role="dialog" aria-label="Filming mode">
    <div class="film-lift">${ex.name}</div>
    ${resting ? html`<div id="film-rest" class="film-big" role="timer">${fmtClock(left)}</div><div class="film-sub">Rest</div>`
      : html`<div id="film-count" class="film-big">Set ${cur} <span class="u-nw">of ${total}</span></div><div class="film-sub">${set.reps || ''} ${ex.unit === 'sec' ? 'sec' : 'reps'}${+set.weight > 0 ? html` · <span class="u-nw">${weightOut(set.weight, unit)} ${wUnit(unit)}</span>` : ''}</div>`}
    <div class="film-btns">
      ${resting ? html`<button class="btn white" onClick=${onSkip}>Skip rest</button>`
        : activeSet >= 0 ? html`<button id="film-done" class="btn white" onClick=${onDone}>Set done</button>` : null}
      <button id="film-off" class="btn secondary" onClick=${onExit}>Exit filming mode</button>
    </div>
  </div>`;
}

/** Full-screen rest countdown; beeps and closes itself when time is up. */
function RestOverlay({ until, total, label, onAdd, onSkip }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  const over = now >= until;
  useEffect(() => {
    if (over) { if (Date.now() - until < 4000) beep(); store.update((st) => { if (st.active) st.active.restUntil = null; }); }
  }, [over]);
  if (over) return null;
  return html`<div class="rest-overlay" role="timer" aria-live="polite">
    <div class="eyebrow" style="color:rgba(255, 255, 255, .75)">Rest <${InfoTip} id="rest" /></div>
    <${RestRing} left=${(until - now) / 1000} total=${total} />
    <div class="center" style="color:rgba(255, 255, 255, .85)">${label}</div>
    <div class="row gap8">
      <button class="btn white sm" onClick=${onAdd}>+15s</button>
      <button class="btn white sm" onClick=${onSkip}>Skip rest</button>
    </div>
  </div>`;
}

/**
 * Weight / reps box. Keeps what she types locally and saves on every keystroke,
 * so nothing is lost if the screen updates, she taps ✓ right away, or the app is closed.
 */
function SetField({ value, onCommit, mode, label, placeholder }) {
  const [text, setText] = useState(value);
  const focused = useRef(false);
  useEffect(() => { if (!focused.current) setText(value); }, [value]);
  function onInput(e) {
    let v = e.target.value.replace(',', '.').replace(mode === 'numeric' ? /[^0-9]/g : /[^0-9.]/g, '');
    const dot = v.indexOf('.');
    if (dot >= 0) v = v.slice(0, dot + 1) + v.slice(dot + 1).replace(/\./g, '');
    setText(v);
    if (v === '') onCommit('');
    else if (!Number.isNaN(parseFloat(v))) onCommit(parseFloat(v));
  }
  return html`<input class="input" type="text" inputmode=${mode} enterkeyhint="done" autocomplete="off"
    aria-label=${label} placeholder=${placeholder} value=${text}
    onFocus=${(e) => { focused.current = true; e.target.select(); }}
    onBlur=${() => { focused.current = false; setText(value); }}
    onInput=${onInput} onKeyDown=${(e) => e.key === 'Enter' && e.target.blur()} />`;
}

function RestRing({ left, total }) {
  const size = 220, stroke = 12, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const pct = total > 0 ? Math.max(0, left / total) : 0;
  return html`<div class="ring-wrap" style=${`width:${size}px;height:${size}px`}>
    <svg width=${size} height=${size} style="transform:rotate(-90deg)">
      <circle cx=${size / 2} cy=${size / 2} r=${r} fill="none" stroke="rgba(255, 255, 255, .18)" stroke-width=${stroke} />
      <circle cx=${size / 2} cy=${size / 2} r=${r} fill="none" stroke="#FFFFFF" stroke-width=${stroke} stroke-linecap="round"
        stroke-dasharray=${c} stroke-dashoffset=${c * (1 - pct)} style="transition:stroke-dashoffset .5s linear" />
    </svg>
    <div class="ring-label"><div style="font-family:var(--serif);font-size:min(4rem,${Math.round(size * 0.3)}px);font-variant-numeric:tabular-nums">${fmtClock(Math.min(total, Math.ceil(left)))}</div></div>
  </div>`;
}

function Summary({ a, units }) {
  const s = store.get();
  const [effort, setEffort] = useState(null);
  const [note, setNote] = useState('');
  const before = personalRecords(s.history);
  const duration = Math.max(0, Math.round(((a.endedAt || Date.now()) - a.startedAt - (a.pausedMs || 0)) / 1000));
  const exercises = a.exercises.map((e) => ({ ...e, sets: e.sets.map((x) => ({ ...x, weight: x.weight === '' ? 0 : +x.weight })) }));
  const totalSets = exercises.reduce((t, e) => t + e.sets.filter((x) => x.done).length, 0);
  const movesDone = exercises.filter((e) => e.sets.some((x) => x.done)).length;
  const volume = exercises.reduce((t, e) => t + e.sets.filter((x) => x.done).reduce((u, x) => u + x.weight * x.reps, 0), 0);
  const after = personalRecords([{ date: ymd(), exercises }]);
  const prs = Object.values(after).filter((p) => p.weight > 0 && (!before[p.exId] || p.weight > before[p.exId].weight));
  const muscles = [...new Set(exercises.filter((e) => e.sets.some((x) => x.done)).flatMap((e) => byId[e.exId]?.primary || []))];

  const [share, setShare] = useState(false);
  const cardInfo = cardData({ name: a.name.replace(/ (?=.$)/, ' '), durationSec: duration, totalSets, volumeOut: volume > 0 ? weightOut(volume, units) : 0, unit: wUnit(units), prs, level: pointsOn(s) ? levelFor(pointsFor(s).total).name : '', dayStreak: viewStreak(s.streak, localDay(new Date())).current });
  const savedOnce = useRef(false);
  useEffect(() => { confetti(); }, []);
  function done() {
    store.update((st) => {
      if (st.history.some((h) => h.id === a.id)) { st.active = null; return; } // a second quick tap must not save it twice
      st.history.push({
        id: a.id, routineId: a.routineId, name: a.name, date: ymd(new Date(a.startedAt)),
        startedAt: a.startedAt, endedAt: a.endedAt, durationSec: duration, totalSets, volume, exercises, ...(effort ? { effort } : {}), ...(cleanNote(note) ? { note: cleanNote(note) } : {}), ...(typeof a.planIdx === 'number' ? { planIdx: a.planIdx } : {}), ...(a.short ? { short: true } : {}),
        prs: prs.map((p) => ({ exId: p.exId, name: p.name, weight: p.weight, reps: p.reps })),
      });
      st.active = null;
    });
    if (!savedOnce.current) { savedOnce.current = true; toast('Workout saved to your history'); syncPush(store.get().settings, { trained: ymd(new Date(a.startedAt)), open: PUSH_OPEN, api: NO_LIVE_CALLS ? '' : PREMIUM_API }); planNativeReminder(store.get().settings, { open: PUSH_OPEN, trainedToday: true }); writeHealthWorkout({ startedAt: a.startedAt, endedAt: a.endedAt }); }
  }

  return html`<div class="player" style="justify-content:flex-start">
    <div class="center" style="padding-top:6vh">
      <div class="finish-pop" style="font-size:4rem">🌟</div>
      <h1 style="font-size:2.25rem">Well done!</h1>
      <p class="sub">You finished <b>${a.name.replace(/ (?=.$)/, " ")}</b></p>
    </div>
    <div class="grid3 f3 mt24">
      <div class="card center" style="padding:14px 10px;min-width:min-content"><div class="stat"><div class="n u-nw" style="font-size:1.5rem;line-height:1.192">${fmtDuration(duration)}</div><div class="l">Time</div></div></div>
      <div class="card center" style="padding:14px 4px"><div class="stat"><div class="n">${totalSets}</div><div class="l">Sets</div></div></div>
      ${volume > 0 && Math.round(weightOut(volume, units)) > 0
        ? html`<div class="card center" style="padding:14px 4px"><div class="stat"><div class="n">${Math.round(weightOut(volume, units)).toLocaleString()}</div><div class="l">${wUnit(units)} lifted</div></div></div>`
        : html`<div class="card center" style="padding:14px 4px"><div class="stat"><div class="n">${movesDone}</div><div class="l">${movesDone === 1 ? 'Move' : 'Moves'}</div></div></div>`}
    </div>
    ${prs.length > 0 && html`<div class="card mt12" style="background:var(--gold-soft)">
      <div class="row"><span class="u-fs15">🏆</span><h3 aria-level="2">New personal best${prs.length > 1 ? 's' : ''}!</h3></div>
      ${prs.map((p) => html`<div class="row between mt8"><span>${p.name}</span><span class="pr-badge">${weightOut(p.weight, units)} ${wUnit(units)} × ${p.reps}</span></div>`)}
    </div>`}
    <div class="card mt12">
      <h3 aria-level="2">Muscles worked</h3>
      <div class="chips mt8">${muscles.map((m) => html`<span class="tag peach">${MUSCLES[m].name}</span>`)}</div>
      <div class="divider"></div>
      ${exercises.map((e) => html`<div class="row between u-wrap" style="padding:4px 0"><span class="u-ink2 small">${e.name}</span>
        <span class="small" style="white-space:nowrap;margin-left:auto">${e.sets.filter((x) => x.done).length} of ${e.sets.length} sets</span></div>`)}
    </div>
    <div class="card mt12" role="group" aria-label="How hard did that feel?">
      <h3 aria-level="2">How hard did that feel?</h3>
      <div class="u-g8 row mt8" style="flex-wrap:wrap">
        ${[['easy', 'Easy'], ['just-right', 'Just right'], ['tough', 'Tough']].map(([id, label]) => html`<button key=${id} class=${'btn grow ' + (effort === id ? '' : 'secondary')} style="white-space:nowrap;padding-left:10px;padding-right:10px;min-width:max-content" aria-pressed=${effort === id} onClick=${() => setEffort(effort === id ? null : id)}>${label}</button>`)}
      </div>
      <p class="tiny mt8">Just for you. It helps pick your next workout.</p>
    </div>
    <label class="card mt12" style="display:block"><h3 aria-level="2">A note for next time <span class="tiny" style="font-weight:400">(optional)</span></h3>
      <input class="input mt8" id="workout-note" maxlength=${NOTE_MAX} placeholder="e.g. knee felt off, used 8 lb" value=${note} onInput=${(e) => setNote(e.target.value)} /></label>
    ${cardOn(s.profile) && html`<button class="btn secondary block mt12" id="share-workout" style="min-height:52px" onClick=${() => setShare(true)}>Share this workout</button>`}
    ${share && html`<${WorkoutCardSheet} s=${s} data=${cardInfo} onClose=${() => setShare(false)} />`}
    <div class="u-f1"></div>
    <button class="btn block mt24" onClick=${done}>Save & close</button>
  </div>`;
}

/** E3.4: the share card. No weight, food or photos unless she adds a photo herself (never under 18). */
function WorkoutCardSheet({ s, data, onClose }) {
  const ref = useRef(null);
  const [photo, setPhoto] = useState(null);
  useEffect(() => { if (ref.current) drawWorkoutCard(ref.current, data, photo); }, [photo]);
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    try { setPhoto(await createImageBitmap(f)); } catch { toast('That photo could not be opened'); }
  };
  const go = async () => { const r = await shareWorkoutCard(ref.current); if (r === 'downloaded') toast('Saved. You can post it from your photos.'); };
  return html`<${Sheet} title="Share this workout" onClose=${onClose}>
    <canvas ref=${ref} id="workout-card" aria-label="Your workout picture" style="width:100%;max-width:320px;display:block;margin:0 auto;border-radius:16px"></canvas>
    <p class="small center mt8">Name, time, sets and what you lifted. No body weight or food.${photoAllowed(s.profile) ? ' A photo goes on only if you add one.' : ''}</p>
    ${photoAllowed(s.profile) && html`<label class="btn secondary block mt12" style="min-height:52px">${photo ? 'Change photo' : 'Add a photo (optional)'}<input type="file" accept="image/*" id="card-photo" style="display:none" onChange=${pick} /></label>`}
    <button class="btn block mt12" style="min-height:52px" onClick=${go}>Share</button>
  </${Sheet}>`;
}

/** E1.7: what goes on each side of the bar for the weight in the active set. The bar weight is changeable and remembered. */
function PlatesSheet({ units, weightKg, bar, onClose }) {
  const u = units === 'metric' ? 'metric' : 'imperial';
  const barShown = bar > 0 ? bar : DEFAULT_BAR[u];
  const shown = weightKg > 0 ? weightOut(weightKg, units) : 0;
  const r = plateLoad(shown, units, barShown);
  const bars = u === 'metric' ? [15, 20] : [35, 45];
  return html`<${Sheet} title="Plates" onClose=${onClose}>
    <div id="plates-sheet">
      ${shown > 0 ? html`
        <p class="small">For ${shown} ${wUnit(units)} with a ${barShown} ${wUnit(units)} bar, put this on <b>each side</b>:</p>
        ${r.belowBar ? html`<p class="u-ink2 mt8">That is lighter than the bar. Use a lighter bar or add weight.</p>`
          : r.perSide.length ? html`<div class="card flat mt8" style="padding:10px 14px" id="plates-list">${r.perSide.map((x) => html`<div class="row between"><b>${x.plate} ${wUnit(units)}</b><span>× ${x.count}</span></div>`)}</div>`
          : html`<p class="u-ink2 mt8">Just the bar.</p>`}
        ${r.left > 0 && html`<p class="tiny mt8">The plates you usually have cannot make this exactly: ${r.left} ${wUnit(units)} per side is left over.</p>`}`
        : html`<p class="small">Type a weight for this set and the plates will show here.</p>`}
      <div class="tiny mt16">Bar weight</div>
      <div class="row gap8 mt8" style="flex-wrap:wrap" role="group" aria-label="Bar weight">${bars.map((n) => html`<button class=${'chip' + (barShown === n ? ' on' : '')} data-bar=${n} aria-pressed=${barShown === n ? 'true' : 'false'} style="min-height:44px" onClick=${() => store.update((st) => { st.settings.barWeight = n; })}>${n} ${wUnit(units)}</button>`)}</div>
      <p class="tiny mt12">Plates: ${PLATES[u].join(', ')} ${wUnit(units)}.</p>
    </div>
  </${Sheet}>`;
}
