// WORKOUTS: body map, exercises, build/save/start.
import { FaqSheet } from './faqui.js';
import { html, useState } from '../lib.js';
import { useStore, store, uid } from '../store.js';
import { Icon, Empty, Sheet, Seg, Stepper, toast, Confirm, Notice, InfoTip } from '../ui.js';
import { ExerciseDemo, hasDemo } from '../demos.js';
import { BodyMap, MiniBody, VIEW_MUSCLES } from '../anatomy.js';
import { videoFor, embedUrl } from '../data/videos.js';
import { MUSCLES, GROUPS, EQUIPMENT, byId, exercisesForMuscle, hasEquipment, liftVisible, youtubeUrl } from '../data/exercises.js';
import { WHY } from '../data/why.js';
import { RESETS, resetRoutine } from '../data/resets.js';
import { DOW } from '../calc.js';
import { normalizeSS } from '../progression.js';
import { starterRoutine } from './onboarding.js';
import { startWorkout } from './player.js';
import { SwapSheet } from './swap.js';
import { swappedRow } from '../swap.js';
import { Planner } from './planner.js';
import { ProgramsSheet } from './programs.js';
import { ActivitySheet } from './activity.js';
import { BasicsSheet } from './basics.js';
import { estMinutes } from './home.js';
import { cleanText } from '../clean.js';

const LEVELS = [{ id: 'beginner', label: 'Beginner' }, { id: 'intermediate', label: 'Intermediate' }, { id: 'advanced', label: 'Advanced' }];
const LEVEL_TAG = { beginner: '', intermediate: 'gold', advanced: 'peach' };

const lastTab = () => { try { const t = localStorage.getItem('forma:workouts-tab'); return ['body', 'mine', 'plan'].includes(t) ? t : 'body'; } catch (e) { return 'body'; } };

export function Workouts({ params = {} }) {
  const s = useStore();
  // KK5: opens on the part used last (per-phone memory).
  const [tab, setTabNow] = useState(() => params.tab || lastTab());
  const setTab = (t) => { setTabNow(t); try { localStorage.setItem('forma:workouts-tab', t); } catch (e) { /* private window: fine */ } };
  const [builder, setBuilder] = useState(false);
  const [progs, setProgs] = useState(false);
  const [basics, setBasics] = useState(false);
  const [actSheet, setActSheet] = useState(false);
  const draft = s.draft;

  return html`<div class="screen">
    <div class="topbar">
      <div><div class="eyebrow">Workouts</div><h1>${tab === 'body' ? 'Build your workout' : tab === 'mine' ? 'My workouts' : 'Workout plan'}</h1></div>
    </div>
    <${Seg} value=${tab} onChange=${setTab} options=${[{ id: 'body', label: 'Body map' }, { id: 'mine', label: 'My workouts' }, { id: 'plan', label: 'Plan' }]} />
    <div class="mt16">
      ${tab === 'body' && html`<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
        <button class="btn secondary" id="quick-walk" style="flex:1 1 10em;min-height:48px;padding:6px 8px;font-size:.9375rem;min-width:0" onClick=${() => setActSheet(true)}>🚶 Log a walk</button>
        <button class="btn secondary" id="quick-past" style="flex:1 1 10em;min-height:48px;padding:6px 8px;font-size:.9375rem;min-width:0" onClick=${() => { setTab('plan'); setTimeout(() => document.getElementById('past-workouts')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120); }}>📖 Past workouts</button>
      </div><${BodyTab} />`}
      ${tab === 'mine' && html`<${MineTab} onEdit=${() => setBuilder(true)} onBrowse=${() => setTab('body')} />`}
      ${tab === 'plan' && html`<button class="card" style="width:100%;text-align:left;font:inherit;color:inherit;min-height:64px;display:flex;gap:12px;align-items:center;margin-bottom:12px" onClick=${() => setProgs(true)}>
        <span class="u-fs175">📝</span><span class="grow"><b>Programs</b><div class="small pc">Step-by-step plans for strength, balance, joints and busy days</div></span><${Icon} name="right" size=${18} /></button>
      <button class="card" id="log-activity-plan" style="width:100%;text-align:left;font:inherit;color:inherit;min-height:64px;display:flex;gap:12px;align-items:center;margin-bottom:12px" onClick=${() => setActSheet(true)}>
        <span class="u-fs175">🚶</span><span class="grow"><b>Log a walk or other activity</b><div class="small pc">Swim, bike, dance, gardening... it all counts</div></span><${Icon} name="right" size=${18} /></button>
      <button class="card" style="width:100%;text-align:left;font:inherit;color:inherit;min-height:64px;display:flex;gap:12px;align-items:center;margin-bottom:12px" onClick=${() => setBasics(true)}>
        <span class="u-fs175">🌸</span><span class="grow"><b>Posture and pelvic floor</b><div class="small pc">Short ideas and gentle moves, at your pace</div></span><${Icon} name="right" size=${18} /></button>
      <${Planner} date=${params.date} highlight=${params.highlight} />`}
    ${actSheet && html`<${ActivitySheet} onClose=${() => setActSheet(false)} />`}
    ${progs && html`<${ProgramsSheet} onClose=${() => setProgs(false)} />`}
    ${basics && html`<${BasicsSheet} onClose=${() => setBasics(false)} />`}
    </div>
    ${draft && tab !== 'plan' && html`<div class="workout-bar">
      <span class="count">${draft.exercises.length}</span>
      <div class="grow"><b>${draft.id ? 'Editing: ' + draft.name : 'New workout'}</b><div class="tiny" style="color:rgba(255, 255, 255, .7)">${draft.exercises.length ? 'Tap a muscle to add more' : 'Tap a muscle to add exercises'}</div></div>
      <button class="btn white sm" onClick=${() => setBuilder(true)}>Review</button>
    </div>`}
    ${builder && draft && html`<${BuilderSheet} onClose=${() => setBuilder(false)} onAddMore=${() => { setBuilder(false); setTab('body'); }} onSaved=${() => { setBuilder(false); setTab('mine'); }} />`}
  </div>`;
}

// ---------- Body map tab ----------
function BodyTab() {
  const s = useStore();
  const [view, setView] = useState('front');
  const [muscle, setMuscle] = useState(null);
  const [sheet, setSheet] = useState(null); // { group, muscle }
  const inDraft = new Set((s.draft?.exercises || []).flatMap((x) => byId[x.exId]?.primary || []));

  function pick(m) {
    setMuscle(m);
    setSheet({ group: MUSCLES[m].group, muscle: m });
  }
  function pickGroup(g) {
    const group = GROUPS.find((x) => x.id === g);
    const m = group.muscles.find((x) => VIEW_MUSCLES[view].includes(x)) || group.muscles[0];
    if (!VIEW_MUSCLES[view].includes(m)) setView(view === 'front' ? 'back' : 'front');
    setMuscle(m);
    setSheet({ group: g, muscle: null });
  }

  return html`<div>
    <div class="muscle-pills">${GROUPS.map((g) => html`<button class=${'chip sm' + (muscle && MUSCLES[muscle].group === g.id ? ' on' : '')} onClick=${() => pickGroup(g.id)}>${g.name}</button>`)}</div>
    <div class="card" style="padding:12px 12px 16px;position:relative">
      <div class="row between u-wrap">
        <span class="tag gray u-nw">${view === 'front' ? 'Front' : 'Back'} view</span>
        <button class="btn secondary sm u-nw" style="margin-left:auto" onClick=${() => setView(view === 'front' ? 'back' : 'front')}><${Icon} name="flip" size=${18} /> ${view === 'front' ? 'Show back' : 'Show front'}</button>
      </div>
      ${!muscle && html`<p class="small center" id="map-hint" style="margin:8px 0 0">Tap a muscle to see exercises for it</p>`}
      <div class="body-stage" key=${view} style="animation:fadeUp .35s">
        <${BodyMap} view=${view} selected=${muscle} onSelect=${pick} hint=${[...inDraft]} />
      </div>
      ${muscle && html`<p class="body-label" aria-live="polite">${MUSCLES[muscle].name}</p>`}
      ${inDraft.size > 0 && html`<div class="legend center mt8" style="justify-content:center"><span><i style="background:#F2CDAC"></i>In your new workout</span></div>`}
    </div>
    ${sheet && html`<${MuscleSheet} group=${sheet.group} muscle=${sheet.muscle} onClose=${() => setSheet(null)} />`}
  </div>`;
}

function MuscleSheet({ group, muscle: m0, onClose }) {
  const s = useStore();
  const g = GROUPS.find((x) => x.id === group);
  const [muscle, setMuscle] = useState(m0 && g.muscles.length > 1 ? m0 : null);
  const [mine, setMine] = useState(true);
  const [detail, setDetail] = useState(null);
  const owned = s.profile.equipment;
  const list = (muscle ? [muscle] : g.muscles).flatMap(exercisesForMuscle);
  const uniq = [...new Map(list.map((e) => [e.id, e])).values()];
  const shown = mine ? uniq.filter((e) => hasEquipment(e, owned) && liftVisible(e, s.profile)) : uniq;
  const hidden = uniq.length - shown.length;

  if (detail) return html`<${ExerciseSheet} ex=${detail} onBack=${() => setDetail(null)} onClose=${onClose} />`;
  return html`<${Sheet} title=${muscle ? MUSCLES[muscle].name : g.name} onClose=${onClose}>
    <p class="sub" style="margin:-6px 0 12px">${muscle ? MUSCLES[muscle].about : g.muscles.map((x) => MUSCLES[x].name).join(' · ')}</p>
    ${g.muscles.length > 1 && html`<div class="chips" style="margin-bottom:12px">
      <button class=${'chip sm' + (!muscle ? ' on' : '')} onClick=${() => setMuscle(null)}>All ${g.name.toLowerCase()}</button>
      ${g.muscles.map((x) => html`<button class=${'chip sm' + (muscle === x ? ' on' : '')} onClick=${() => setMuscle(x)}>${MUSCLES[x].name}</button>`)}
    </div>`}
    <label class="row between card flat" style="padding:10px 14px;margin-bottom:12px">
      <span class="small">Only exercises for my equipment</span>
      <input type="checkbox" checked=${mine} onChange=${(e) => setMine(e.target.checked)} style="width:22px;height:22px;accent-color:var(--sage)" />
    </label>
    ${shown.map((e) => html`<${ExCard} ex=${e} onOpen=${() => setDetail(e)} />`)}
    ${!shown.length && html`<${Empty} emoji="🔎" action="Show all exercises" onAction=${() => setMine(false)}>No exercises match your equipment.<//>`}
    ${mine && hidden > 0 && html`<p class="tiny center mt12">${hidden} more need equipment you don’t have.</p>`}
  </${Sheet}>`;
}

function ExCard({ ex, onOpen }) {
  const s = useStore();
  const added = s.draft?.exercises.some((x) => x.exId === ex.id);
  return html`<button class="ex-card" onClick=${onOpen}>
    <span class="ex-art"><${MiniBody} primary=${ex.primary} secondary=${ex.secondary} /></span>
    <span class="grow col" style="gap:3px">
      <b>${ex.name}</b>
      <span class="tiny">${ex.primary.map((m) => MUSCLES[m].name).join(', ')} · ${ex.equipment.map((q) => EQUIPMENT[q]).join(', ')}</span>
      <span class="row gap8"><span class=${'tag ' + LEVEL_TAG[ex.level]}>${ex.level}</span>${added && html`<span class="tag">✓ Added</span>`}</span>
    </span>
    <${Icon} name="right" size=${18} />
  </button>`;
}

function ExVideo({ v }) {
  const [on, setOn] = useState(false);
  return html`<div class="mt12">${on
    ? html`<iframe id="ex-video" title="Demonstration video" src=${embedUrl(v)} style="width:100%;aspect-ratio:16/9;border:0;border-radius:16px" allow="encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p class="tiny center" style="margin-top:6px">Video from ${v.channel}</p>`
    : html`<button class="btn secondary block" id="ex-video-btn" onClick=${() => setOn(true)}><${Icon} name="video" size=${20} /> Watch a short video</button><p class="tiny center" style="margin-top:6px">Loads only when you tap</p>`}</div>`;
}

export function ExerciseSheet({ ex, onBack, onClose, readOnly = false, today }) {
  const s = useStore();
  const [level, setLevel] = useState(s.profile.experience || 'beginner');
  const dose = ex.dose[level];
  const added = s.draft?.exercises.some((x) => x.exId === ex.id);
  const unit = ex.unit === 'sec' ? 'sec' : 'reps';
  const gentleOn = !!s.settings.gentle;
  const [faq, setFaq] = useState(false);

  function add() {
    store.update((st) => {
      st.draft ||= { id: null, name: 'My Workout', exercises: [] };
      st.draft.exercises.push({ uid: uid(), exId: ex.id, sets: dose.sets, reps: dose.reps, rest: dose.rest });
    });
    toast(`${ex.name} added to workout`);
  }

  return html`<${Sheet} title=${ex.name} onClose=${onClose}
      right=${onBack && html`<button class="icon-btn plain" aria-label="Back" onClick=${onBack}><${Icon} name="left" /></button>`}>
    ${hasDemo(ex.id) && html`<div class="mb12" style="margin-bottom:12px"><${ExerciseDemo} exId=${ex.id} key=${ex.id} /></div>`}
    ${gentleOn && ex.gentle && html`<div class="notice info" id="gentle-box" style="margin:0 0 12px"><${Icon} name="heart" size=${18} /><div><b>Sitting or wall version:</b> ${ex.gentle.how}<div class="small mt8">${ex.gentle.cue}</div></div></div>`}
    <div class="card" style="padding:12px;display:flex;gap:14px;align-items:center">
      <div style="width:110px;flex:none;background:var(--art-bg);border-radius:16px;padding:6px">
        <${MiniBody} primary=${ex.primary} secondary=${ex.secondary} /></div>
      <div class="u-g8 col">
        <div><div class="tiny">Main muscles</div><b>${ex.primary.map((m) => MUSCLES[m].name).join(', ')}</b></div>
        ${ex.secondary.length > 0 && html`<div><div class="tiny">Also works</div><span class="u-ink2 small">${ex.secondary.map((m) => MUSCLES[m].name).join(', ')}</span></div>`}
        <div><div class="tiny">Equipment</div><span class="u-ink2 small">${ex.equipment.map((q) => EQUIPMENT[q]).join(', ')}</span></div>
      </div>
    </div>
    ${WHY[ex.id] && html`<p class="u-mb0 mt12" id="why-move"><b>Why this move:</b> ${WHY[ex.id]}</p>`}
    <p class="u-mb0 mt12">${ex.about}</p>
    ${videoFor(ex) ? html`<${ExVideo} v=${videoFor(ex)} key=${ex.id} />` : html`<a class="btn secondary block mt12" href=${youtubeUrl(ex)} target="_blank" rel="noopener"><${Icon} name="video" size=${20} /> Watch a real-person video</a>
    <p class="tiny center" style="margin-top:6px">Opens YouTube search in a new tab</p>`}

    <h3 class="mt16" style="margin-bottom:10px">Your level</h3>
    <div class="lv"><${Seg} value=${level} onChange=${setLevel} options=${LEVELS} /></div>
    <div class="row between mt12"><span class="small">${today ? 'A usual amount for this move. Your workout today may ask for a little more or less.' : 'A good amount for your level'}</span><${InfoTip} id="reps" label="sets and reps" /></div>
    <div class="grid3 f3 mt8">
      <div class="card center" style="padding:12px 4px"><div class="stat"><div class="n">${dose.sets}</div><div class="l">set${dose.sets === 1 ? '' : 's'}</div></div></div>
      <div class="card center" style="padding:12px 4px"><div class="stat"><div class="n">${dose.reps}</div><div class="l">${unit}</div></div></div>
      <div class="card center" style="padding:12px 4px"><div class="stat"><div class="n">${dose.rest}s</div><div class="l">rest</div></div></div>
    </div>
    ${level === 'beginner' && html`<div class="notice info mt12"><${Icon} name="heart" size=${18} /><div><b>Make it easier:</b> ${ex.easier}</div></div>`}
    ${level === 'advanced' && html`<div class="notice warn mt12"><${Icon} name="flame" size=${18} /><div><b>Make it harder:</b> ${ex.harder}</div></div>`}

    ${!gentleOn && ex.gentle && html`<p class="small"><b>Sitting or wall version:</b> ${ex.gentle.how} <span class="u-ink2">${ex.gentle.cue}</span></p>`}
    <h3 class="mt24" style="margin-bottom:12px">How to do it</h3>
    <ol class="steps">${ex.steps.map((st) => html`<li>${st}</li>`)}</ol>
    <h3 class="u-mb8 mt8">Form tips</h3>
    ${ex.tips.map((tp) => html`<div class="row top" style="gap:8px;margin-bottom:8px"><span style="color:var(--sage)"><${Icon} name="check" size=${18} stroke=${2.5} /></span><span class="u-ink2 small">${tp}</span></div>`)}
    ${level !== 'beginner' && html`<p class="small"><b>Easier option:</b> ${ex.easier}</p>`}
    ${level !== 'advanced' && html`<p class="small"><b>Harder option:</b> ${ex.harder}</p>`}
    <p class="tiny">Stop if you feel sharp pain. Mild muscle effort is normal; joint pain is not.</p>
    <button class="link u-mh48" id="faq-open" onClick=${() => setFaq(true)}>Common questions ›</button>
    ${faq && html`<${FaqSheet} onClose=${() => setFaq(false)} />`}

    ${!readOnly && html`<div style="position:sticky;bottom:-24px;padding:14px 0 6px;background:linear-gradient(transparent,var(--bg) 25%)">
      <button class="btn block tc" style=${added ? 'background:var(--sage-d)' : ''} onClick=${add}>
        <${Icon} name=${added ? 'check' : 'plus'} size=${20} /> ${added ? 'Added — add again?' : 'ADD TO WORKOUT'}</button>
    </div>`}
  </${Sheet}>`;
}

// ---------- Builder ----------
function BuilderSheet({ onClose, onAddMore, onSaved }) {
  const s = useStore();
  const d = s.draft;
  const [askDiscard, setAskDiscard] = useState(false);
  const [days, setDays] = useState(() => d.id ? Object.entries(s.schedule.weekly).filter(([, id]) => id === d.id).map(([k]) => +k) : []);
  const upd = (fn) => store.update((st) => { fn(st.draft); });
  const [swapIdx, setSwapIdx] = useState(null);

  function move(i, dir) {
    upd((dr) => { const j = i + dir; if (j < 0 || j >= dr.exercises.length) return; [dr.exercises[i], dr.exercises[j]] = [dr.exercises[j], dr.exercises[i]]; dr.exercises.forEach((r) => { delete r.ss; }); });
  }
  function save() {
    if (!d.exercises.length) return;
    const id = d.id || uid();
    store.update((st) => {
      const r = { id, name: cleanText(st.draft.name, 40, 'My Workout'), exercises: st.draft.exercises, updatedAt: Date.now() };
      const i = st.routines.findIndex((x) => x.id === id);
      if (i >= 0) { const was = JSON.stringify((st.routines[i].exercises || []).map(({ uid: _u, ...x }) => x)); st.routines[i] = { ...st.routines[i], ...r }; if (was !== JSON.stringify(r.exercises.map(({ uid: _u, ...x }) => x))) st.routines[i].edited = true; }
      else st.routines.push({ ...r, createdAt: Date.now() });
      for (const k of Object.keys(st.schedule.weekly)) if (st.schedule.weekly[k] === id && !days.includes(+k)) delete st.schedule.weekly[k];
      for (const k of days) st.schedule.weekly[k] = id;
      st.draft = null;
    });
    toast('Workout saved');
    onSaved();
  }

  return html`<${Sheet} title=${d.id ? 'Edit workout' : 'New workout'} onClose=${onClose} full>
    <label class="field"><span>Workout name</span>
      <input class="input" value=${d.name} onInput=${(e) => upd((dr) => { dr.name = e.target.value; })} placeholder="e.g. Upper Body Day" /></label>

    ${!d.exercises.length && html`<${Empty} card emoji="💪">No exercises yet.<br />Tap a muscle on the body map to add some.<//>`}
    ${d.exercises.map((x, i) => {
      const ex = byId[x.exId];
      return html`<div class="b-row" key=${x.uid}>
        <div class="row">
          <span class="num">${i + 1}</span>
          <div class="grow"><b>${ex.name}</b><div class="tiny">${ex.primary.map((m) => MUSCLES[m].name).join(', ')}</div></div>
          <button class="icon-btn plain" aria-label=${'Swap ' + ex.name} onClick=${() => setSwapIdx(i)}><${Icon} name="flip" size=${19} /></button>
          <button class="icon-btn plain" aria-label="Move up" disabled=${i === 0} style=${i === 0 ? 'opacity:.25' : ''} onClick=${() => move(i, -1)}><${Icon} name="up" size=${20} /></button>
          <button class="icon-btn plain" aria-label="Move down" disabled=${i === d.exercises.length - 1} style=${i === d.exercises.length - 1 ? 'opacity:.25' : ''} onClick=${() => move(i, 1)}><${Icon} name="down" size=${20} /></button>
          <button class="u-danger icon-btn plain" aria-label="Remove" onClick=${() => upd((dr) => { dr.exercises.splice(i, 1); normalizeSS(dr.exercises); })}><${Icon} name="trash" size=${19} /></button>
        </div>
        <div class="b-controls">
          <div><div class="lbl">Sets</div><${Stepper} value=${x.sets} min=${1} max=${10} onChange=${(v) => upd((dr) => { dr.exercises[i].sets = v; })} ariaLabel="sets" /></div>
          <div><div class="lbl">${ex.unit === 'sec' ? 'Seconds' : 'Reps'}</div><${Stepper} value=${x.reps} min=${1} max=${ex.unit === 'sec' ? 300 : 100} step=${ex.unit === 'sec' ? 5 : 1} onChange=${(v) => upd((dr) => { dr.exercises[i].reps = v; })} ariaLabel="reps" /></div>
          <div><div class="lbl">Rest (s)</div><${Stepper} value=${x.rest} min=${0} max=${300} step=${15} onChange=${(v) => upd((dr) => { dr.exercises[i].rest = v; })} ariaLabel="rest seconds" /></div>
        </div>
        ${i < d.exercises.length - 1 && html`<label class="gap8 mt8 small" style="display:flex;align-items:center;min-height:48px"><input type="checkbox" class="ss-box" style="width:22px;height:22px;flex:none;accent-color:var(--sage)" aria-label=${'Superset ' + ex.name + ' with the next move'} checked=${!!x.ss} onChange=${(e) => upd((dr) => { if (e.target.checked) dr.exercises[i].ss = true; else delete dr.exercises[i].ss; normalizeSS(dr.exercises); })} /><span>Superset with the next move (one rest after the pair)</span></label>`}
      </div>`;
    })}

    ${swapIdx !== null && d.exercises[swapIdx] && html`<${SwapSheet} ex=${byId[d.exercises[swapIdx].exId]} profile=${s.profile} taken=${d.exercises.map((x) => x.exId)} onClose=${() => setSwapIdx(null)}
      onPick=${(id) => { const profile = s.profile; upd((dr) => { dr.exercises[swapIdx] = swappedRow(dr.exercises[swapIdx], id, profile); }); setSwapIdx(null); toast('Swapped'); }} />`}
    <button class="btn secondary block mt16" onClick=${onAddMore}><${Icon} name="plus" size=${18} /> Add exercises</button>

    <h3 class="mt24" style="margin-bottom:10px">Repeat every week on</h3>
    <div class="chips">${[1, 2, 3, 4, 5, 6, 0].map((k) => html`<button class=${'chip' + (days.includes(k) ? ' on' : '')}
      onClick=${() => setDays(days.includes(k) ? days.filter((x) => x !== k) : [...days, k])}>${DOW[k]}</button>`)}</div>
    <p class="tiny mt8">Optional. You can also schedule single dates in the Plan tab.</p>

    <div class="grid2 mt24">
      <button class="btn danger" onClick=${() => setAskDiscard(true)}>Discard</button>
      <button class="btn" disabled=${!d.exercises.length} onClick=${save}><${Icon} name="check" size=${18} /> Save</button>
    </div>
    ${askDiscard && html`<${Confirm} title="Discard changes?" message=${d.id ? 'Your saved workout stays as it was.' : 'This new workout will be thrown away.'}
      confirmLabel="Discard" onClose=${() => setAskDiscard(false)} onConfirm=${() => { store.update((st) => { st.draft = null; }); onClose(); }} />`}
  </${Sheet}>`;
}

// ---------- My workouts ----------
function MineTab({ onEdit, onBrowse }) {
  const s = useStore();
  const [confirm, setConfirm] = useState(null);
  const daysFor = (id) => Object.entries(s.schedule.weekly).filter(([, r]) => r === id).map(([k]) => +k).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));

  function newWorkout() {
    if (s.draft && s.draft.exercises.length) { onEdit(); return; }
    store.update((st) => { st.draft = { id: null, name: 'My Workout', exercises: [] }; });
    onBrowse();
  }
  function edit(r) {
    store.update((st) => { st.draft = { id: r.id, name: r.name, exercises: structuredClone(r.exercises) }; });
    onEdit();
  }
  function suggest() {
    const r = starterRoutine(s.profile);
    r.name = 'Full Body ' + String.fromCharCode(65 + (s.routines.length % 26));
    store.update((st) => { st.routines.push(r); });
    toast('New full-body workout added');
  }

  return html`<div>
    <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,9.5rem),1fr))">
      <button class="btn" style="white-space:nowrap" onClick=${newWorkout}><${Icon} name="plus" size=${18} /> New workout</button>
      <button class="btn secondary" style="white-space:nowrap" onClick=${suggest}><${Icon} name="sparkle" size=${18} /> Suggest one</button>
    </div>
    ${!s.routines.length && html`<${Empty} card emoji="🏋️‍♀️" action="Suggest one for me" onAction=${suggest}>No saved workouts yet. Make your own, or let us suggest a gentle start.<//>`}
    ${s.routines.map((r) => {
      const days = daysFor(r.id);
      return html`<div class="card mt12">
        <div class="row top u-wrap">
          <div class="grow" style="flex-basis:min(100%,11rem)"><h3>${r.name}</h3>
            <div class="small">${r.exercises.length} exercises · about ${estMinutes(r)} min</div>
            ${r.note && html`<div class="tiny">${r.note}</div>`}</div>
          ${days.length > 0 && html`<span class="tag">${days.map((k) => DOW[k]).join(' ')}</span>`}
        </div>
        <div class="chips mt12">${r.exercises.map((x) => html`<span class="tag gray">${byId[x.exId]?.name}</span>`)}</div>
        <div class="row mt16 gap8 u-wrap rb">
          <button class="btn sm" onClick=${() => startWorkout(r)}><${Icon} name="play" size=${16} fill="currentColor" /> Start</button>
          <button class="btn secondary sm" onClick=${() => edit(r)}><${Icon} name="edit" size=${16} /> Edit</button>
          <button class="btn secondary sm" aria-label="Duplicate" onClick=${() => { store.update((st) => { st.routines.push({ ...structuredClone(r), id: uid(), name: r.name + ' (copy)', createdAt: Date.now() }); }); toast('Duplicated'); }}><${Icon} name="copy" size=${16} /></button>
          <button class="btn danger sm" aria-label="Delete" onClick=${() => setConfirm(r)}><${Icon} name="trash" size=${16} /></button>
        </div>
      </div>`;
    })}
    <div class="section-title"><h2>Gentle 10-minute resets</h2></div>
    ${RESETS.map((r) => html`<div class="card mt12">
      <div class="row"><span class="u-fs175" aria-hidden="true">${r.emoji}</span>
        <div class="grow"><h3>${r.name}</h3><div class="small">${r.blurb}</div><div class="tiny">${r.exercises.length} gentle moves · about 10 min · every move has an easier version</div></div></div>
      <button class="u-mh48 btn secondary block mt12" onClick=${() => startWorkout(resetRoutine(r, uid))}><${Icon} name="play" size=${16} fill="currentColor" /> Start</button>
    </div>`)}
    ${s.routines.length > 0 && html`<p class="tiny center mt16">Your workout history is kept even if you delete a workout.</p>`}
    ${confirm && html`<${Confirm} title=${`Delete “${confirm.name}”?`} message="It will be removed from your schedule too. Past workout history stays."
      onClose=${() => setConfirm(null)} onConfirm=${() => store.update((st) => {
        st.routines = st.routines.filter((x) => x.id !== confirm.id);
        for (const k of Object.keys(st.schedule.weekly)) if (st.schedule.weekly[k] === confirm.id) delete st.schedule.weekly[k];
        for (const k of Object.keys(st.schedule.dates)) if (st.schedule.dates[k] === confirm.id) delete st.schedule.dates[k];
      })} />`}
  </div>`;
}
