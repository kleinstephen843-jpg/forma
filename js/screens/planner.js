// PLAN: weekly schedule, calendar with one-off assignments, upcoming list, history.
import { html, useState } from '../lib.js';
import { useStore, store } from '../store.js';
import { nav } from '../nav.js';
import { Icon, Sheet, Empty, toast } from '../ui.js';
import {
  ymd, parseYmd, addDays, DOW, DOW_LONG, MONTHS, fmtDate, workoutForDate, completedOn, fmtDuration, weightOut, wUnit,
} from '../calc.js';
import { startWorkout } from './player.js';
import { repeatPlanFromPlanTab } from '../sundayplan.js';
import { ActivitySheet } from './activity.js';
import { typeOf, activitiesOn } from '../activities.js';

export function Planner({ date: initial, highlight = [] }) {
  const s = useStore();
  const today = ymd();
  const [sel, setSel] = useState(initial || today);
  const [month, setMonth] = useState(() => { const d = parseYmd(initial || today); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [weekly, setWeekly] = useState(false);
  const [hist, setHist] = useState(null);
  const [actEdit, setActEdit] = useState(null);

  const first = new Date(month);
  const offset = (first.getDay() + 6) % 7; // Monday start
  const cells = Array.from({ length: 42 }, (_, i) => addDays(first, i - offset));
  const selRoutine = workoutForDate(s, sel);
  const selDone = completedOn(s, sel);
  const override = s.schedule.dates[sel];
  const upcoming = Array.from({ length: 14 }, (_, i) => ymd(addDays(new Date(), i)))
    .map((d) => ({ d, r: workoutForDate(s, d) })).filter((x) => x.r && !completedOn(s, x.d).length).slice(0, 5);

  function assign(val) {
    store.update((st) => {
      const weeklyId = st.schedule.weekly[parseYmd(sel).getDay()];
      if (val === (weeklyId || 'rest')) delete st.schedule.dates[sel];
      else st.schedule.dates[sel] = val;
    });
    toast('Plan updated');
  }

  const rep = repeatPlanFromPlanTab(s);
  return html`<div>
    ${rep.length > 0 && html`<button class="btn secondary block" id="repeat-week-plan" style="min-height:48px;margin-bottom:12px" onClick=${() => { store.update((d) => { for (const r of rep) d.schedule.dates[r.date] = r.routineId; }); toast('Last week’s plan is set for next week'); }}>Repeat last week’s plan (${rep.length} ${rep.length === 1 ? 'workout' : 'workouts'})</button>`}
    <div class="card">
      <div class="row between">
        <button class="icon-btn plain" aria-label="Previous month" onClick=${() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><${Icon} name="left" /></button>
        <h3>${MONTHS[month.getMonth()]} ${month.getFullYear()}</h3>
        <button class="icon-btn plain" aria-label="Next month" onClick=${() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><${Icon} name="right" /></button>
      </div>
      <div class="month-grid mt8">
        ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => html`<div class="h">${d}</div>`)}
        ${cells.map((d) => {
          const ds = ymd(d), done = completedOn(s, ds).length > 0, plan = !!workoutForDate(s, ds);
          const cls = ['c', highlight.includes(ds) && !done && !plan ? 'open' : '', d.getMonth() !== month.getMonth() ? 'out' : '', ds === today ? 'today' : '', ds === sel ? 'sel' : ''].join(' ');
          return html`<button class=${cls} onClick=${() => setSel(ds)} aria-label=${fmtDate(ds)}>${d.getDate()}<i class=${'dot ' + (done ? 'done' : plan ? 'plan' : '')}></i></button>`;
        })}
      </div>
      <div class="legend mt8" style="justify-content:center"><span><i style="background:var(--peach);border-radius:50%"></i>Planned</span><span><i style="background:var(--sage);border-radius:50%"></i>Completed</span>${highlight.length > 0 && html`<span><i style="border:2px solid var(--sage);border-radius:50%;background:none"></i>Still open</span>`}</div>
    </div>

    <div class="card mt12">
      <div class="eyebrow">${sel === today ? 'Today' : fmtDate(sel)}</div>
      ${selDone.map((h) => html`<button class="list-item" style="width:100%;text-align:left" onClick=${() => setHist(h)}>
        <span class="thumb"><${Icon} name="check" stroke=${2.5} /></span>
        <div class="grow"><b>${h.name}</b><div class="tiny">Completed · ${fmtDuration(h.durationSec)} · ${h.totalSets} sets</div></div><${Icon} name="right" size=${18} /></button>`)}
      ${activitiesOn(s, sel).map((a) => html`<button class="list-item act-row" style="width:100%;text-align:left" onClick=${() => setActEdit(a.id)}>
        <span class="thumb peach" style="font-size:1.25rem">${typeOf(a.type).emoji}</span>
        <div class="grow"><b>${typeOf(a.type).label}</b><div class="tiny">${a.minutes} min${a.felt ? ' · ' + ({ easy: 'felt easy', good: 'felt just right', tough: 'felt tough' })[a.felt] : ''}</div></div><${Icon} name="right" size=${18} /></button>`)}
      ${!selDone.length && html`<h3 class="mt8">${selRoutine ? selRoutine.name : 'Rest day'}</h3>
        <div class="small">${selRoutine ? `${selRoutine.exercises.length} exercises${override ? ' · just this day' : ' · weekly'}` : 'No workout planned'}</div>`}
      <label class="field mt12" style="margin-bottom:0"><span>Plan for this day</span>
        <select class="input" value=${override || (s.schedule.weekly[parseYmd(sel).getDay()] ?? 'rest')} onChange=${(e) => assign(e.target.value)}>
          <option value="rest">Rest day</option>
          ${s.routines.map((r) => html`<option value=${r.id}>${r.name}</option>`)}
        </select></label>
      ${selRoutine && !selDone.length && sel <= today && html`<button class="btn block mt12" onClick=${() => startWorkout(selRoutine)}><${Icon} name="play" size=${16} fill="currentColor" /> Start ${selRoutine.name}</button>`}
    </div>

    <div class="section-title"><h2>Weekly routine</h2><button class="link" onClick=${() => setWeekly(true)}>Edit</button></div>
    <div class="card" style="padding:6px 16px">
      ${[1, 2, 3, 4, 5, 6, 0].map((k) => {
        const r = s.routines.find((x) => x.id === s.schedule.weekly[k]);
        return html`<div class="list-item"><b style="width:44px">${DOW[k]}</b><span class=${'grow ' + (r ? '' : 'small')}>${r ? r.name : 'Rest'}</span></div>`;
      })}
    </div>

    <div class="section-title"><h2>Upcoming</h2></div>
    <div class="card" style="padding:6px 16px">
      ${!upcoming.length && html`<${Empty} emoji="🗓️" action="Plan my week" onAction=${() => setWeekly(true)}>Nothing planned in the next two weeks.<//>`}
      ${upcoming.map((u) => html`<button class="list-item" style="width:100%;text-align:left" onClick=${() => { setSel(u.d); setMonth(new Date(parseYmd(u.d).getFullYear(), parseYmd(u.d).getMonth(), 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
        <span class="thumb peach"><${Icon} name="calendar" size=${20} /></span>
        <div class="grow"><b>${u.r.name}</b><div class="tiny">${u.d === today ? 'Today' : fmtDate(u.d)}</div></div><${Icon} name="right" size=${18} /></button>`)}
    </div>

    <div class="section-title"><h2>History</h2><span class="small">${s.history.length} workouts${(s.activities || []).length ? ` · ${s.activities.length} other` : ""}</span></div>
    <div class="card" style="padding:6px 16px">
      ${!s.history.length && !(s.activities || []).length && html`<${Empty} emoji="📖" action="Find a workout" onAction=${() => nav.go('workouts')}>Completed workouts will appear here.<//>`}
      ${[...s.history.map((h) => ({ h, date: h.date, t: h.startedAt || 0 })), ...(s.activities || []).map((a) => ({ a, date: a.date, t: a.startedAt || 0 }))]
        .sort((x, y) => y.date.localeCompare(x.date) || y.t - x.t).slice(0, 15).map((it) => it.a
        ? html`<button class="list-item act-row" style="width:100%;text-align:left" onClick=${() => setActEdit(it.a.id)}>
            <span class="thumb peach" style="font-size:1.25rem">${typeOf(it.a.type).emoji}</span>
            <div class="grow"><b>${typeOf(it.a.type).label}</b><div class="tiny">${fmtDate(it.a.date)} · ${it.a.minutes} min</div></div><${Icon} name="right" size=${18} /></button>`
        : html`<button class="list-item" style="width:100%;text-align:left" onClick=${() => setHist(it.h)}>
            <span class="thumb"><${Icon} name="dumbbell" size=${20} /></span>
            <div class="grow"><b>${it.h.name}</b><div class="tiny">${fmtDate(it.h.date)} · ${fmtDuration(it.h.durationSec)} · ${it.h.totalSets} sets</div></div>
            ${it.h.prs?.length > 0 && html`<span class="tag gold">🏆 ${it.h.prs.length}</span>`}</button>`)}
    </div>

    ${weekly && html`<${WeeklySheet} onClose=${() => setWeekly(false)} />`}
    ${actEdit && html`<${ActivitySheet} editId=${actEdit} onClose=${() => setActEdit(null)} />`}
    ${hist && html`<${HistorySheet} h=${hist} onClose=${() => setHist(null)} />`}
  </div>`;
}

function WeeklySheet({ onClose }) {
  const s = useStore();
  return html`<${Sheet} title="Weekly routine" onClose=${onClose}>
    <p class="sub" style="margin-top:-4px">Pick a workout for each day. It repeats every week.</p>
    ${[1, 2, 3, 4, 5, 6, 0].map((k) => html`<label class="field"><span>${DOW_LONG[k]}</span>
      <select class="input" value=${s.schedule.weekly[k] || 'rest'} onChange=${(e) => store.update((st) => {
        if (e.target.value === 'rest') delete st.schedule.weekly[k]; else st.schedule.weekly[k] = e.target.value;
      })}>
        <option value="rest">Rest</option>${s.routines.map((r) => html`<option value=${r.id}>${r.name}</option>`)}
      </select></label>`)}
    <button class="btn block" onClick=${onClose}>Done</button>
  </${Sheet}>`;
}

function HistorySheet({ h, onClose }) {
  const s = useStore();
  const units = s.profile.units;
  return html`<${Sheet} title=${h.name} onClose=${onClose}>
    <div class="small" style="margin-top:-8px">${fmtDate(h.date)} · ${fmtDuration(h.durationSec)} · ${h.totalSets} sets</div>
    ${h.prs?.length > 0 && html`<div class="chips mt12">${h.prs.map((p) => html`<span class="pr-badge">🏆 ${p.name} ${weightOut(p.weight, units)} ${wUnit(units)}</span>`)}</div>`}
    ${h.exercises.map((e) => html`<div class="card mt12" style="padding:14px">
      <b>${e.name}</b>
      ${e.sets.map((x, i) => html`<div class="row between small" style="padding:3px 0;color:${x.done ? 'var(--ink-2)' : 'var(--muted)'}">
        <span>Set ${i + 1}</span><span>${x.weight ? `${weightOut(x.weight, units)} ${wUnit(units)} × ` : ''}${x.reps} ${e.unit === 'sec' ? 'sec' : 'reps'} ${x.done ? '✓' : '(skipped)'}</span></div>`)}
    </div>`)}
  </${Sheet}>`;
}
