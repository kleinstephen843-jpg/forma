// "Log a walk or other activity" sheet: pick a type, minutes, how it felt. Edit and delete in the same sheet.
import { html, useState } from '../lib.js';
import { useStore, store } from '../store.js';
import { Sheet, toast } from '../ui.js';
import { ymd, addDays, fmtDate } from '../calc.js';
import { ACTIVITY_TYPES, FELT, typeOf, cleanActivity, activitiesNewestFirst } from '../activities.js';

export function ActivitySheet({ onClose, editId = null }) {
  const s = useStore();
  const editing = editId && (s.activities || []).find((a) => a.id === editId);
  const [id, setId] = useState(editing ? editing.id : null);
  const cur = id && (s.activities || []).find((a) => a.id === id);
  const today = ymd(), yest = ymd(addDays(new Date(), -1));
  const [type, setType] = useState(cur?.type || 'walk');
  const [minutes, setMinutes] = useState(cur ? String(cur.minutes) : '20');
  const [felt, setFelt] = useState(cur?.felt || '');
  const [date, setDate] = useState(cur?.date || today);
  const [confirmDel, setConfirmDel] = useState(false);
  const recent = activitiesNewestFirst(s).slice(0, 5);

  function load(a) { setId(a ? a.id : null); setType(a?.type || 'walk'); setMinutes(a ? String(a.minutes) : '20'); setFelt(a?.felt || ''); setDate(a?.date || today); setConfirmDel(false); }
  function save() {
    const c = cleanActivity({ id, type, minutes, felt, date, startedAt: cur?.startedAt });
    if (!c) { toast('Please enter how many minutes', 'error'); return; }
    store.update((d) => {
      d.activities = d.activities || [];
      const i = d.activities.findIndex((x) => x.id === c.id);
      if (i >= 0) d.activities[i] = c; else d.activities.push(c);
    });
    toast(cur ? 'Activity updated' : 'Nice! Activity saved');
    if (editId) onClose(); else load(null);
  }
  function remove() {
    store.update((d) => { d.activities = (d.activities || []).filter((x) => x.id !== id); });
    toast('Activity deleted');
    if (editId) onClose(); else load(null);
  }
  return html`<${Sheet} title=${cur ? 'Edit activity' : 'Log a walk or other activity'} onClose=${onClose}>
    <div class="eyebrow">What did you do?</div>
    <div class="chips mt8">${ACTIVITY_TYPES.map((t) => html`<button class=${'chip' + (type === t.id ? ' on' : '')} style="min-height:48px" onClick=${() => setType(t.id)}>${t.emoji} ${t.label}</button>`)}</div>
    <label class="field mt16"><span>How many minutes?</span>
      <input class="input" id="act-min" type="number" inputmode="numeric" min="1" max="600" value=${minutes} onInput=${(e) => setMinutes(e.target.value)} /></label>
    <div class="chips">${[10, 20, 30, 45, 60].map((m) => html`<button class=${'chip sm' + (String(minutes) === String(m) ? ' on' : '')} style="min-height:48px" onClick=${() => setMinutes(String(m))}>${m}</button>`)}</div>
    <div class="eyebrow mt16">When?</div>
    <div class="chips mt8">${[[today, 'Today'], [yest, 'Yesterday']].map(([d, l]) => html`<button class=${'chip' + (date === d ? ' on' : '')} style="min-height:48px" onClick=${() => setDate(d)}>${l}</button>`)}
      ${date !== today && date !== yest && html`<button class="chip on" style="min-height:48px">${fmtDate(date)}</button>`}</div>
    <div class="eyebrow mt16">How did it feel? (optional)</div>
    <div class="chips mt8">${FELT.map((f) => html`<button class=${'chip' + (felt === f.id ? ' on' : '')} style="min-height:48px" onClick=${() => setFelt(felt === f.id ? '' : f.id)}>${f.label}</button>`)}</div>
    <button class="btn block mt16" id="act-save" onClick=${save}>${cur ? 'Save changes' : 'Save activity'}</button>
    ${cur && !confirmDel && html`<button class="btn ghost block mt8" id="act-del" style="min-height:48px" onClick=${() => setConfirmDel(true)}>Delete this activity</button>`}
    ${cur && confirmDel && html`<div class="card mt8"><div class="small">Delete this activity?</div><div class="grid2 mt8"><button class="btn secondary" style="min-height:48px" onClick=${() => setConfirmDel(false)}>Keep it</button><button class="btn" id="act-del-yes" style="min-height:48px" onClick=${remove}>Delete</button></div></div>`}
    ${!editId && recent.length > 0 && html`<div class="eyebrow mt24">Recent</div>
      ${recent.map((a) => html`<button class="list-item" style="width:100%;text-align:left" onClick=${() => load(a)}>
        <span class="thumb" style="font-size:1.25rem">${typeOf(a.type).emoji}</span>
        <div class="grow"><b>${typeOf(a.type).label}</b><div class="tiny">${fmtDate(a.date)} · ${a.minutes} min</div></div></button>`)}`}
  </${Sheet}>`;
}
