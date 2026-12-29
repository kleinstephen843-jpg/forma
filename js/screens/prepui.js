// E4.1: Prep card on Home (countdown and phase) and the Prep details sheet in Profile.
import { html, useState } from '../lib.js';
import { store } from '../store.js';
import { Sheet } from '../ui.js';
import { PHASES, phaseLabel, prepOf, prepOn, countdown, withPhase, phaseLog, validDay, cleanDivision } from '../prep.js';

export function PrepCard({ s, today }) {
  if (!prepOn(s)) return null;
  const pr = prepOf(s.profile), c = countdown(pr, today);
  if (!c && !pr.phase) return null;
  return html`<div class="card tint mt16" id="prep-card"><div class="eyebrow">Prep</div>
    ${c && html`<div class="h2 mt8" id="prep-countdown">${c}</div>`}
    <div class="small mt8" id="prep-phase">${pr.phase ? 'Phase: ' + phaseLabel(pr.phase) : ''}${pr.phase && pr.division ? ' · ' : ''}${pr.division || ''}</div>
  </div>`;
}
export function PrepSheet({ s, today, onClose }) {
  const pr = prepOf(s.profile);
  const [date, setDate] = useState(pr.showDate || '');
  const [div, setDiv] = useState(pr.division || '');
  const save = (dt = date, dv = div) => store.update((d) => { const cur = prepOf(d.profile); const n = { ...cur, division: cleanDivision(dv) }; if (validDay(dt)) n.showDate = dt; else delete n.showDate; d.profile.prep = n; });
  const setPhase = (id) => store.update((d) => { d.profile.prep = withPhase(d.profile.prep, id, today); });
  const log = phaseLog(pr);
  return html`<${Sheet} title="Show date and phase" onClose=${onClose}>
    <label class="small" for="prep-date">Show date (optional)</label>
    <input id="prep-date" class="input" type="date" value=${date} onInput=${(e) => setDate(e.target.value)} onChange=${(e) => { setDate(e.target.value); save(e.target.value, div); }} style="min-height:48px" />
    <label class="small mt12" style="display:block" for="prep-div">Division (optional)</label>
    <input id="prep-div" class="input" type="text" maxlength="60" value=${div} onInput=${(e) => setDiv(e.target.value)} onBlur=${(e) => save(date, e.target.value)} style="min-height:48px" />
    <div class="small mt12" id="prep-phase-l">Where you are now</div>
    <div class="col mt8" role="group" aria-labelledby="prep-phase-l">${PHASES.map((p) => html`<button class=${'option' + (pr.phase === p.id ? ' on' : '')} aria-pressed=${pr.phase === p.id ? 'true' : 'false'} data-phase=${p.id} onClick=${() => setPhase(p.id)}><span class="col"><b>${p.label}</b></span></button>`)}</div>
    ${log.length > 0 && html`<div class="small mt12"><b>Phase history</b><ul id="prep-history" style="margin:6px 0 0;padding-left:18px">${log.map((x) => html`<li>${x.label}: ${x.from}${x.to ? ' to ' + x.to : ' to now'}</li>`)}</ul></div>`}
    <button class="btn block mt12" id="prep-done" onClick=${() => { save(); onClose(); }}>Done</button></${Sheet}>`;
}
