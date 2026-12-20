// Sheet that offers 3-4 alternatives for one move. Used by the player and the workout builder.
import { html, useState } from '../lib.js';
import { Sheet } from '../ui.js';
import { swapOptions } from '../swap.js';
import { MUSCLES } from '../data/exercises.js';

/** onPick(newExId, always). `always` is only offered when `allowAlways` is true (player). */
export function SwapSheet({ ex, profile, taken, allowAlways = false, onPick, onClose }) {
  const [bodyOnly, setBodyOnly] = useState(false);
  const owned = profile.equipment && profile.equipment.length ? profile.equipment : ['none'];
  const hasGear = owned.some((q) => q !== 'none');
  // Away from home (a hotel room): show moves that need nothing, for today only. Her saved equipment never changes.
  const opts = swapOptions(ex.id, bodyOnly ? { ...profile, equipment: ['none'] } : profile, taken);
  return html`<${Sheet} title="Swap this move" onClose=${onClose}>
    <p class="u-mtn4 sub">Other moves for the same muscles: <b>${ex.primary.map((m) => MUSCLES[m].name.toLowerCase()).join(', ')}</b>. They fit your equipment and <span class="u-nw">go-easy</span> spots.</p>
    ${hasGear && html`<button class=${'btn block ' + (bodyOnly ? '' : 'secondary')} aria-pressed=${bodyOnly} onClick=${() => setBodyOnly(!bodyOnly)}>${bodyOnly ? 'Showing moves with no equipment' : 'I have no equipment today'}</button>`}
    ${!opts.length && html`<div class="card flat">We could not find another one that fits right now. This one is a good choice.</div>`}
    ${allowAlways && opts.length > 0 && html`<p class="tiny" style="margin:12px 0 0">“Just today” changes this workout once. “Always” keeps the new move in your saved workout.</p>`}
    ${opts.map((o) => html`<div class="u-p14 card mt12">
      <b>${o.name}</b>
      <div class="tiny">${o.primary.map((m) => MUSCLES[m].name).join(', ')}${o.level ? ' · ' + o.level : ''}</div>
      <div class=${allowAlways ? 'grid2 fit7 mt12' : 'mt12'}>
        <button class="u-mh48 btn secondary" onClick=${() => onPick(o.id, false)}>${allowAlways ? 'Just today' : 'Use this one'}</button>
        ${allowAlways && html`<button class="u-mh48 btn" onClick=${() => onPick(o.id, true)}>Always</button>`}
      </div>
    </div>`)}
    <button class="btn ghost block mt12" onClick=${onClose}>Keep ${ex.name}</button>
  </${Sheet}>`;
}
