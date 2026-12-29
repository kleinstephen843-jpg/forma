// E5.2: the First 30 days card on Home. Calm, one tap to tick, one tap to hide for good.
import { html } from '../lib.js';
import { store } from '../store.js';
import { currentDay, markDone, hide, finished } from '../first30.js';

export function First30Card({ s, today }) {
  const c = currentDay(s, today);
  if (!c) return null;
  return html`<div class="card tint mt16" id="first30-card"><div class="eyebrow">Your first 30 days · day ${c.n}</div>
    <div class="mt8"><b id="first30-title">${c.title}</b></div>
    <div class="small u-ink2 mt8" id="first30-why">${c.why}</div>
    <div class="row mt12" style="gap:8px"><button class="btn block" id="first30-done" style="min-height:48px" onClick=${() => store.update((x) => { x.first30 = markDone(x, c.n); })}>${finished({ first30: markDone(s, c.n) }) ? 'Done, that’s all 30' : 'Done'}</button>
    <button class="btn ghost block" id="first30-hide" style="min-height:48px" onClick=${() => store.update((x) => { x.first30 = hide(x); })}>I’m settled in</button></div>
    <div class="tiny u-ink2 mt8">${c.doneCount} of 30 done. Missed a day? It just waits for you.</div></div>`;
}
