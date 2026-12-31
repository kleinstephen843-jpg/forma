// E4.6: daily checklist card on Home (Prep only): her own items and amounts, ticked daily, with a 7-day view.
import { html, useState } from '../lib.js';
import { store } from '../store.js';
import { Sheet } from '../ui.js';
import { prepOn } from '../prep.js';
import { cleanItem, itemsOf, tickedOn, setTick, sevenDays } from '../checklist.js';

export function ChecklistCard({ s, today }) {
  const [open, setOpen] = useState(false);
  if (!prepOn(s)) return null;
  const items = itemsOf(s), got = new Set(tickedOn(s, today)), week = sevenDays(s, today);
  const tick = (id) => store.update((d) => setTick(d, today, id, !got.has(id)));
  return html`<div class="card tint mt16" id="checklist-card"><div class="eyebrow">Daily checklist</div>
    ${!items.length && html`<div class="small mt8" id="checklist-empty">Add your own water, sodium or supplements, with your own amounts.</div>`}
    ${items.map((i) => html`<label class="row mt8" style="min-height:48px;gap:12px;align-items:center"><input type="checkbox" class="chk-item" data-id=${i.id} checked=${got.has(i.id)} onChange=${() => tick(i.id)} style="width:24px;height:24px;flex:none" /><span>${i.name}${i.amount ? ' · ' + i.amount : ''}</span></label>`)}
    ${items.length > 0 && html`<div class="mt12 small" id="checklist-week" aria-label="Last 7 days">Last 7 days: ${week.map((w) => w.done + '/' + w.total).join('  ')}</div>`}
    <button class="btn ghost block mt12" id="checklist-edit" style="min-height:48px" onClick=${() => setOpen(true)}>Edit my list</button>
    ${open && html`<${ChecklistSheet} s=${s} onClose=${() => setOpen(false)} />`}
  </div>`;
}
function ChecklistSheet({ s, onClose }) {
  const [name, setName] = useState(''), [amount, setAmount] = useState('');
  const items = itemsOf(s);
  const add = () => { const it = cleanItem({ name, amount }); if (!it) return; store.update((d) => { d.checklist = [...itemsOf(d), it]; }); setName(''); setAmount(''); };
  const del = (id) => store.update((d) => { d.checklist = itemsOf(d).filter((i) => i.id !== id); });
  return html`<${Sheet} title="My checklist" onClose=${onClose}>
    ${items.map((i) => html`<div class="row u-wrap mt8" style="min-height:48px;align-items:center"><span style="flex:1 1 9em;min-width:min-content;overflow-wrap:normal">${i.name}${i.amount ? ' · ' + i.amount : ''}</span><button class="btn ghost chk-del u-nw" style="margin-left:auto" data-id=${i.id} aria-label=${'Remove ' + i.name} onClick=${() => del(i.id)}>Remove</button></div>`)}
    <label class="small mt12" style="display:block" for="ck-name">Name (your own, e.g. water, salt, a supplement)</label>
    <input id="ck-name" class="input" value=${name} onInput=${(e) => setName(e.target.value)} style="min-height:48px" maxlength="40" />
    <label class="small mt12" style="display:block" for="ck-amount">Amount (your own)</label>
    <input id="ck-amount" class="input" value=${amount} onInput=${(e) => setAmount(e.target.value)} style="min-height:48px" maxlength="30" />
    <button class="btn block mt16" id="ck-add" onClick=${add}>Add to my list</button>
    <button class="btn ghost block mt12" id="ck-done" onClick=${onClose}>Done</button></${Sheet}>`;
}
