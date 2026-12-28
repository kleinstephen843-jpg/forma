// PLAN: weekly schedule, calendar with one-off assignments, upcoming list, history.
import { html, useState } from '../lib.js';
import { useStore, store } from '../store.js';
import { nav } from '../nav.js';
import { Icon, Sheet, Empty, toast } from '../ui.js';
import {
  ymd, parseYmd, addDays, DOW, DOW_LONG, MONTHS, fmtDate, workoutForDate, joinDay, completedOn, fmtDuration, weightOut, weightIn, wUnit,
} from '../calc.js';
import { startWorkout } from './player.js';
import { editWorkout, deleteWorkout, restoreWorkout } from '../historyedit.js';
import { repeatPlanFromPlanTab } from '../sundayplan.js';
import { cleanNote, NOTE_MAX } from '../notes.js';
import { ActivitySheet } from './activity.js';
import { typeOf, activitiesOn } from '../activities.js';
import { importedActivities, workoutLine } from '../healthcalc.js';
import { planNameForDate } from '../planprogress.js';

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
  const cells = Array.from({ length: 42 }, (_, i) => addDays(first, i - offset)).filter((d, i, a) => i < 28 || a[i - i % 7].getMonth() === first.getMonth()); // no row made only of next month (W45)
  const selRoutine = workoutForDate(s, sel);
  const planName = (d) => planNameForDate(s, d, today);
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
    ${rep.length > 0 && html`<button class="u-mh48 btn secondary block" id="repeat-week-plan" style="margin-bottom:12px" onClick=${() => { store.update((d) => { for (const r of rep) d.schedule.dates[r.date] = r.routineId; }); toast('Last week’s plan is set for next week'); }}>Repeat last week’s plan (${rep.length === 1 ? rep[0].name + ', ' + DOW_LONG[parseYmd(rep[0].date).getDay()] : rep.length + ' workouts'})</button>`}
    <div class="card">
      <div class="row between">
        <button class="icon-btn plain" aria-label="Previous month" onClick=${() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><${Icon} name="left" /></button>
        <h3 class="u-nw">${MONTHS[month.getMonth()]} ${month.getFullYear()}</h3>
        <button class="icon-btn plain" aria-label="Next month" onClick=${() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><${Icon} name="right" /></button>
      </div>
      <div class="month-grid mt8">
        ${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => html`<div class="h">${d}</div>`)}
        ${cells.map((d) => {
          const ds = ymd(d), done = completedOn(s, ds).length > 0, plan = !!workoutForDate(s, ds) && !(joinDay(s) && ds < joinDay(s));
          const cls = ['c', highlight.includes(ds) && !done && !plan ? 'open' : '', d.getMonth() !== month.getMonth() ? 'out' : '', ds === today ? 'today' : '', ds === sel ? 'sel' : ''].join(' ');
          return html`<button class=${cls} onClick=${() => setSel(ds)} aria-label=${fmtDate(ds) + (done ? ', workout done' : plan ? ', workout planned' : '')}>${d.getDate()}<i class=${'dot ' + (done ? 'done' : plan ? 'plan' : '')}></i></button>`;
        })}
      </div>
      <div class="legend mt8" style="justify-content:center"><span><i style="border:2px solid var(--peach);border-radius:50%"></i>Planned</span><span><i style="background:var(--sage);border-radius:50%"></i>Completed</span>${highlight.length > 0 && html`<span><i style="border:2px solid var(--sage);border-radius:50%;background:none"></i>Still open</span>`}</div>
    </div>

    <div class="card mt12">
      <div class="eyebrow">${sel === today ? 'Today' : fmtDate(sel)}</div>
      ${selDone.map((h) => html`<button class="u-wl list-item" onClick=${() => setHist(h)}>
        <span class="thumb"><${Icon} name="check" stroke=${2.5} /></span>
        <div class="grow"><b>${h.name}</b><div class="tiny">Completed${h.short ? ' (short)' : ''} · ${fmtDuration(h.durationSec).replace(' ',' ')} · ${h.totalSets ?? (h.exercises || []).reduce((n, e) => n + (e.sets || []).filter((x) => x.done).length, 0)} sets</div></div><${Icon} name="right" size=${18} /></button>`)}
      ${activitiesOn(s, sel).map((a) => html`<button class="u-wl list-item act-row" onClick=${() => setActEdit(a.id)}>
        <span class="u-fs125 thumb peach">${typeOf(a.type).emoji}</span>
        <div class="grow"><b>${typeOf(a.type).label}</b><div class="tiny">${a.minutes} min${a.felt ? ' · ' + ({ easy: 'felt easy', good: 'felt just right', tough: 'felt tough' })[a.felt] : ''}</div></div><${Icon} name="right" size=${18} /></button>`)}
      ${importedActivities(s).filter((w) => w.date === sel).map((w) => html`<div class="u-wl list-item act-row">
        <span class="u-fs125 thumb peach">${({ run: '🏃', walk: '🚶', bike: '🚴', swim: '🏊', yoga: '🧘', dance: '💃' })[w.kind] || '✨'}</span>
        <div class="grow"><b>${workoutLine(w, s.profile.units)}</b><div class="tiny">From Apple Health</div></div></div>`)}
      ${!selDone.length && html`<h3 class="mt8">${selRoutine ? (planName(sel) || selRoutine.name) : 'Rest day'}</h3>
        <div class="small">${selRoutine ? `${selRoutine.exercises.length} exercises${override ? ' · just this day' : ' · weekly'}` : 'No workout planned'}</div>`}
      <label class="u-mb0 field mt12"><span>Plan for this day</span>
        <select class="input" value=${override || (s.schedule.weekly[parseYmd(sel).getDay()] ?? 'rest')} onChange=${(e) => assign(e.target.value)}>
          <option value="rest">Rest day</option>
          ${s.routines.map((r) => html`<option value=${r.id}>${r.name}</option>`)}
        </select></label>
      ${selRoutine && !selDone.length && sel <= today && html`<button class="btn block tc mt12" onClick=${() => startWorkout(selRoutine)}><${Icon} name="play" size=${16} fill="currentColor" /> Start ${selRoutine.name.replace(/ (?=.$)/, " ")}</button>`}
    </div>

    <div class="section-title"><h2>Weekly routine</h2><button class="link" onClick=${() => setWeekly(true)}>Edit</button></div>
    <div class="card" style="padding:6px 16px">
      ${[1, 2, 3, 4, 5, 6, 0].map((k) => {
        const r = s.routines.find((x) => x.id === s.schedule.weekly[k]);
        return html`<div class="list-item"><b style="min-width:2.6em">${DOW[k]}</b><span class=${'grow ' + (r ? '' : 'small')}>${r ? r.name : 'Rest'}</span></div>`;
      })}
    </div>

    <div class="section-title"><h2>Upcoming</h2></div>
    <div class="card" style="padding:6px 16px">
      ${!upcoming.length && html`<${Empty} emoji="🗓️" action="Plan my week" onAction=${() => setWeekly(true)}>Nothing planned in the next two weeks.<//>`}
      ${upcoming.map((u) => html`<button class="u-wl list-item" onClick=${() => { setSel(u.d); setMonth(new Date(parseYmd(u.d).getFullYear(), parseYmd(u.d).getMonth(), 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
        <span class="thumb peach"><${Icon} name="calendar" size=${20} /></span>
        <div class="grow"><b>${planName(u.d) || u.r.name}</b><div class="tiny">${u.d === today ? 'Today' : fmtDate(u.d)}</div></div><${Icon} name="right" size=${18} /></button>`)}
    </div>

    <div class="section-title" id="past-workouts"><h2>Past workouts</h2><span class="small">${s.history.length} workouts${(s.activities || []).length ? ` · ${s.activities.length} activit${s.activities.length === 1 ? "y" : "ies"}` : ""}</span></div>
    <div class="card" style="padding:6px 16px">
      ${!s.history.length && !(s.activities || []).length && html`<${Empty} emoji="📖" action="Find a workout" onAction=${() => nav.go('workouts')}>Completed workouts will appear here.<//>`}
      ${[...s.history.map((h) => ({ h, date: h.date, t: h.startedAt || 0 })), ...(s.activities || []).map((a) => ({ a, date: a.date, t: a.startedAt || 0 }))]
        .sort((x, y) => y.date.localeCompare(x.date) || y.t - x.t).slice(0, 15).map((it) => it.a
        ? html`<button class="u-wl list-item act-row" onClick=${() => setActEdit(it.a.id)}>
            <span class="u-fs125 thumb peach">${typeOf(it.a.type).emoji}</span>
            <div class="grow"><b>${typeOf(it.a.type).label}</b><div class="tiny">${fmtDate(it.a.date)} · ${it.a.minutes} min</div></div><${Icon} name="right" size=${18} /></button>`
        : html`<button class="u-wl list-item" onClick=${() => setHist(it.h)}>
            <span class="thumb"><${Icon} name="dumbbell" size=${20} /></span>
            <div class="grow"><b>${it.h.name}</b><div class="tiny">${fmtDate(it.h.date)}${it.h.short ? ' · Short' : ''} · ${fmtDuration(it.h.durationSec).replace(' ',' ')} · ${it.h.totalSets ?? (it.h.exercises || []).reduce((n, e) => n + (e.sets || []).filter((x) => x.done).length, 0)} sets</div>${it.h.note && html`<div class="tiny" style="font-style:italic">“${it.h.note}”</div>`}</div>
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
    <p class="u-mtn4 sub">Pick a workout for each day. It repeats every week.</p>
    ${[1, 2, 3, 4, 5, 6, 0].map((k) => html`<label class="field"><span>${DOW_LONG[k]}</span>
      <select class="input" value=${s.schedule.weekly[k] || 'rest'} onChange=${(e) => store.update((st) => {
        if (e.target.value === 'rest') delete st.schedule.weekly[k]; else st.schedule.weekly[k] = e.target.value;
      })}>
        <option value="rest">Rest</option>${s.routines.map((r) => html`<option value=${r.id}>${r.name}</option>`)}
      </select></label>`)}
    <button class="btn block" onClick=${onClose}>Done</button>
  </${Sheet}>`;
}

function HistorySheet({ h: h0, onClose }) {
  const s = useStore();
  const units = s.profile.units;
  const h = s.history.find((x) => x.id === h0.id) || h0;
  const [editing, setEditing] = useState(false);
  const [date, setDate] = useState(h.date);
  const [rows, setRows] = useState(() => h.exercises.map((e) => e.sets.map((x) => ({ weight: x.weight ? String(weightOut(x.weight, units)) : '', reps: String(x.reps ?? ''), done: !!x.done }))));
  const [confirmDel, setConfirmDel] = useState(false);
  const setRow = (i, j, patch) => setRows((r) => r.map((a, ii) => (ii === i ? a.map((b, jj) => (jj === j ? { ...b, ...patch } : b)) : a)));
  function save() {
    // A weight she did not touch keeps its exact saved kilograms: the box only shows it rounded to one decimal.
    const sets = rows.map((a, i) => a.map((x, j) => {
      const was = h.exercises[i]?.sets[j]?.weight;
      const same = was && String(x.weight).replace(',', '.') === String(weightOut(was, units));
      return { weight: same ? was : x.weight === '' ? 0 : weightIn(String(x.weight).replace(',', '.'), units), reps: x.reps, done: x.done };
    }));
    store.update((st) => { editWorkout(st, h.id, { date, sets }); });
    toast('Workout updated');
    setEditing(false);
  }
  function remove() {
    let removed = null;
    store.update((st) => { removed = deleteWorkout(st, h.id); });
    onClose();
    toast('Workout deleted', 'ok', { action: 'Undo', ms: 6000, onAction: () => { store.update((st) => restoreWorkout(st, removed)); toast('Workout is back'); } });
  }
  if (!editing) return html`<${Sheet} title=${h.name} onClose=${onClose}>
    <div class="small" style="margin-top:-8px">${fmtDate(h.date)} · ${fmtDuration(h.durationSec).replace(' ',' ')} · ${h.totalSets ?? (h.exercises || []).reduce((n, e) => n + (e.sets || []).filter((x) => x.done).length, 0)} sets</div>
    ${h.prs?.length > 0 && html`<div class="chips mt12">${h.prs.map((p) => html`<span class="pr-badge">🏆 ${p.name} ${weightOut(p.weight, units)} ${wUnit(units)}</span>`)}</div>`}
    <label class="field mt12"><span>Note</span><input class="input" id="history-note" maxlength=${NOTE_MAX} placeholder="Add a note, e.g. knee felt off" defaultValue=${h.note || ''}
      onBlur=${(e) => { const v = cleanNote(e.target.value); if (v !== (h.note || '')) { store.update((st) => { const x = st.history.find((q) => q.id === h.id); if (x) { if (v) x.note = v; else delete x.note; } }); toast('Note saved'); } }} /></label>
    ${h.exercises.map((e) => html`<div class="u-p14 card mt12">
      <b>${e.name}</b>
      ${e.sets.map((x, i) => html`<div class="row between small" style="padding:3px 0;color:${x.done ? 'var(--ink-2)' : 'var(--muted)'}">
        <span class="u-nw">Set ${i + 1}</span><span style="text-align:right">${x.weight ? `${weightOut(x.weight, units)} ${wUnit(units)} × ` : ''}${x.reps} ${e.unit === 'sec' ? 'sec' : 'reps'}${x.done ? ' ✓' : ' (skipped)'}</span></div>`)}
    </div>`)}
    <button class="u-mh48 btn secondary block mt16" id="fix-workout" onClick=${() => setEditing(true)}>Fix this workout</button>
  </${Sheet}>`;
  return html`<${Sheet} title=${'Fix: ' + h.name} onClose=${onClose}>
    <p class="u-mtn4 sub">Change a number, the day, or remove the whole workout. Your personal bests update to match.</p>
    <label class="field"><span>Day</span><input class="input" id="fix-date" type="date" max=${ymd()} value=${date} onInput=${(e) => e.target.value && setDate(e.target.value)} /></label>
    ${h.exercises.map((e, i) => html`<div class="u-p14 card mt12">
      <b>${e.name}</b>
      ${e.sets.map((x, j) => html`<div class="row u-wrap mt8" style="gap:8px;align-items:center">
        <span class="small u-nw" style="min-width:2.6em">Set ${j + 1}</span>
        ${e.unit !== 'sec' && html`<input class="input fix-w" aria-label=${`Set ${j + 1} weight in ${wUnit(units)}`} type="number" inputmode="decimal" placeholder=${wUnit(units)} style="flex:1 1 64px;min-width:64px;max-width:84px;min-height:48px" value=${rows[i][j].weight} onInput=${(ev) => setRow(i, j, { weight: ev.target.value })} />`}
        <input class="input fix-r" aria-label=${`Set ${j + 1} ${e.unit === 'sec' ? 'seconds' : 'reps'}`} type="number" inputmode="numeric" placeholder=${e.unit === 'sec' ? 'sec' : 'reps'} style="flex:1 1 64px;min-width:64px;max-width:84px;min-height:48px" value=${rows[i][j].reps} onInput=${(ev) => setRow(i, j, { reps: ev.target.value })} />
        <button class="u-mh48" class=${'chip sm' + (rows[i][j].done ? ' on' : '')} aria-pressed=${rows[i][j].done} onClick=${() => setRow(i, j, { done: !rows[i][j].done })}>${rows[i][j].done ? 'Done' : 'Skipped'}</button>
      </div>`)}
    </div>`)}
    <button class="btn block mt16" id="fix-save" onClick=${save}>Save changes</button>
    <button class="u-mh48 btn ghost block mt8" onClick=${() => setEditing(false)}>Cancel</button>
    ${!confirmDel && html`<button class="btn ghost block mt16" id="fix-del" style="min-height:48px;color:var(--danger)" onClick=${() => setConfirmDel(true)}>Delete this workout</button>`}
    ${confirmDel && html`<div class="card mt16"><div class="small">Delete this whole workout? You can undo for a few seconds.</div><div class="grid2 mt8"><button class="u-mh48 btn secondary" onClick=${() => setConfirmDel(false)}>Keep it</button><button class="u-mh48 btn" id="fix-del-yes" onClick=${remove}>Delete</button></div></div>`}
  </${Sheet}>`;
}
