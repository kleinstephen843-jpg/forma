// E6.2: Monthly recap. A Home card on the first open of a new month (dismissible) and a row on Progress to open it again.
import { html, useState } from '../lib.js';
import { Sheet } from '../ui.js';
import { store } from '../store.js';
import { recapFor, recapDue, shareRecap, thenNowFor, thenNowDue } from '../recap.js';

function RecapSheet({ r, onClose }) {
  const [note, setNote] = useState('');
  return html`<${Sheet} title=${'Your ' + r.label} onClose=${onClose}>
    <div id="recap-cards" tabindex="0" role="region" aria-label="Swipe to see your month" style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px">
      ${r.cards.map((c, i) => html`<div class="card" data-recap=${c.id} style="flex:0 0 100%;scroll-snap-align:center;min-height:200px;box-sizing:border-box;text-align:center">
        <div class="eyebrow">${c.title}</div>
        ${c.big && html`<div class="n" style="font-size:3.2em;font-weight:700;margin-top:12px">${c.big}</div>`}
        ${c.lines.map((l) => html`<div class="mt8">${l}</div>`)}
        <div class="tiny u-ink2 mt16">${i + 1} of ${r.cards.length}${i < r.cards.length - 1 ? ', swipe for more' : ''}</div></div>`)}
    </div>
    <button class="btn block mt16" id="recap-share" onClick=${async () => { const x = await shareRecap(r.share); setNote(x === 'downloaded' ? 'Picture saved. It shows only counts.' : ''); }}>Share a picture</button>
    <div class="tiny u-ink2 mt8">The picture shows only counts. No weight, food or photos.</div>
    ${note && html`<div class="small mt8" role="status">${note}</div>`}
    <button class="btn ghost block mt12" id="recap-done" onClick=${onClose}>Done</button></${Sheet}>`;
}
const seen = (r) => store.update((d) => { d.settings = d.settings || {}; d.settings.recapSeen = r.key; });

export function RecapCard({ s, today }) {
  const [open, setOpen] = useState(false);
  if (!recapDue(s, today)) return null;
  const r = recapFor(s, today);
  return html`<div class="card tint mt16" id="recap-card"><div class="eyebrow">New month</div>
    <div class="mt8"><b>Your ${r.label} in a few cards</b></div>
    <div class="row mt12" style="gap:12px"><button class="btn" id="recap-open" style="min-height:48px" onClick=${() => setOpen(true)}>Take a look</button>
      <button class="link" id="recap-dismiss" onClick=${() => seen(r)}>Not now</button></div>
    ${open && html`<${RecapSheet} r=${r} onClose=${() => { setOpen(false); seen(r); }} />`}</div>`;
}
export function RecapRow({ s, today }) {
  const [open, setOpen] = useState(false);
  const r = recapFor(s, today); if (!r) return null;
  return html`<div class="card mt8" id="recap-row"><div class="row between u-wrap"><b>${r.label} recap</b>
    <button class="btn ghost" id="recap-reopen" style="min-height:48px;margin-left:auto" onClick=${() => setOpen(true)}>Open</button></div>
    ${open && html`<${RecapSheet} r=${r} onClose=${() => setOpen(false)} />`}</div>`;
}

/** E6.4: once a month, "4 weeks ago vs now". Only shows good or neutral news; one tap hides it for the month. */
export function ThenNowCard({ s, today }) {
  if (!thenNowDue(s, today) || recapDue(s, today)) return null;
  const r = thenNowFor(s, today);
  return html`<div class="card tint mt16" id="thennow-card"><div class="eyebrow">${r.title}</div>
    ${r.lines.map((l) => html`<div class="mt8">${l}</div>`)}
    <button class="link mt8" id="thennow-dismiss" style="min-height:48px" onClick=${() => store.update((d) => { d.settings = d.settings || {}; d.settings.thenNowSeen = r.key; })}>Got it</button></div>`;
}
