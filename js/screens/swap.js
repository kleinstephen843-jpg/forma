// Sheet that offers 3-4 alternatives for one move. Used by the player and the workout builder.
import { html } from '../lib.js';
import { Sheet } from '../ui.js';
import { swapOptions } from '../swap.js';
import { MUSCLES } from '../data/exercises.js';

/** onPick(newExId, always). `always` is only offered when `allowAlways` is true (player). */
export function SwapSheet({ ex, profile, taken, allowAlways = false, onPick, onClose }) {
  const opts = swapOptions(ex.id, profile, taken);
  return html`<${Sheet} title="Swap this move" onClose=${onClose}>
    <p class="sub" style="margin-top:-4px">Other moves for the same muscles: <b>${ex.primary.map((m) => MUSCLES[m].name.toLowerCase()).join(', ')}</b>. They fit your equipment and go-easy spots.</p>
    ${!opts.length && html`<div class="card flat">We could not find another one that fits right now. This one is a good choice.</div>`}
    ${allowAlways && opts.length > 0 && html`<p class="tiny" style="margin:0">“Just today” changes this workout once. “Always” keeps the new move in your saved workout.</p>`}
    ${opts.map((o) => html`<div class="card mt12" style="padding:14px">
      <b>${o.name}</b>
      <div class="tiny">${o.primary.map((m) => MUSCLES[m].name).join(', ')}${o.level ? ' · ' + o.level : ''}</div>
      <div class=${allowAlways ? 'grid2 mt12' : 'mt12'}>
        <button class="btn secondary" style="min-height:48px" onClick=${() => onPick(o.id, false)}>${allowAlways ? 'Just today' : 'Use this one'}</button>
        ${allowAlways && html`<button class="btn" style="min-height:48px" onClick=${() => onPick(o.id, true)}>Always</button>`}
      </div>
    </div>`)}
    <button class="btn ghost block mt12" onClick=${onClose}>Keep ${ex.name}</button>
  </${Sheet}>`;
}
