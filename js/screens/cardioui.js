// E4.5: cardio and steps card on Home (Prep only) with a log sheet and weekly targets.
import { html, useState } from '../lib.js';
import { store } from '../store.js';
import { Sheet } from '../ui.js';
import { prepOn, prepOf } from '../prep.js';
import { CARDIO_TYPES, cardioLabel, cleanCardio, cleanSteps, cleanTarget, progress } from '../cardio.js';

export function CardioCard({ s, today }) {
  const [open, setOpen] = useState(false);
  if (!prepOn(s)) return null;
  const p = progress(s, today), w = p.week, t = p.target;
  const types = Object.keys(w.byType).map((k) => cardioLabel(k).split(' (')[0] + ' ' + w.byType[k]);
  return html`<div class="card tint mt16" id="cardio-card"><div class="eyebrow">Cardio and steps</div>
    <div class="small mt8" id="cardio-week">This week: ${w.minutes} min cardio${t.minutes ? ' of ' + t.minutes : ''} · ${w.steps.toLocaleString()} steps${t.steps ? ' of ' + t.steps.toLocaleString() : ''}</div>
    ${types.length > 0 && html`<div class="tiny mt8" id="cardio-types">${types.map((x, i) => html`${i ? ' ' : ''}<span class="u-nw">${x}${i < types.length - 1 ? ' ·' : ''}</span>`)}</div>`}
    ${(p.minutes != null || p.steps != null) && html`<div class="mt8" style="height:8px;border-radius:4px;background:var(--line,#ddd);overflow:hidden" role="progressbar" aria-label="Weekly cardio target" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${p.minutes != null ? p.minutes : p.steps}><div id="cardio-bar" style=${'height:100%;background:var(--accent,#D77723);width:' + (p.minutes != null ? p.minutes : p.steps) + '%'}></div></div>`}
    <button class="btn ghost block mt12" id="cardio-open" style="min-height:48px" onClick=${() => setOpen(true)}>Log cardio or steps</button>
    ${open && html`<${CardioSheet} s=${s} today=${today} onClose=${() => setOpen(false)} />`}
  </div>`;
}
function CardioSheet({ s, today, onClose }) {
  const tg = prepOf(s.profile).cardioTarget || {};
  const [type, setType] = useState('liss'), [min, setMin] = useState(''), [steps, setSteps] = useState(s.steps && s.steps[today] != null ? String(s.steps[today]) : '');
  const [tm, setTm] = useState(tg.minutes ? String(tg.minutes) : ''), [ts, setTs] = useState(tg.steps ? String(tg.steps) : '');
  const save = () => store.update((d) => {
    const c = cleanCardio({ date: today, type, minutes: min });
    if (c) { if (!Array.isArray(d.cardio)) d.cardio = []; d.cardio.push(c); }
    const n = cleanSteps(steps);
    if (n !== null) { if (!d.steps || typeof d.steps !== 'object') d.steps = {}; d.steps[today] = n; }
    d.profile.prep = { ...prepOf(d.profile), cardioTarget: cleanTarget({ minutes: tm, steps: ts }) };
  });
  const lab = 'display:block';
  return html`<${Sheet} title="Cardio and steps" onClose=${onClose}>
    <label class="small" style=${lab} for="cd-type">Cardio type</label>
    <select id="cd-type" class="input" style="min-height:48px" value=${type} onChange=${(e) => setType(e.target.value)}>${CARDIO_TYPES.map((x) => html`<option value=${x.id}>${x.label}</option>`)}</select>
    <label class="small mt12" style=${lab} for="cd-min">Minutes</label>
    <input id="cd-min" class="input" type="number" inputmode="numeric" min="1" max="600" value=${min} onInput=${(e) => setMin(e.target.value)} style="min-height:48px" />
    <label class="small mt12" style=${lab} for="cd-steps">Steps today (typed in)</label>
    <input id="cd-steps" class="input" type="number" inputmode="numeric" min="0" max="100000" value=${steps} onInput=${(e) => setSteps(e.target.value)} style="min-height:48px" />
    <div class="eyebrow mt16">Weekly targets (your own)</div>
    <label class="small mt8" style=${lab} for="cd-tmin">Cardio minutes per week</label>
    <input id="cd-tmin" class="input" type="number" inputmode="numeric" value=${tm} onInput=${(e) => setTm(e.target.value)} style="min-height:48px" />
    <label class="small mt12" style=${lab} for="cd-tsteps">Steps per week</label>
    <input id="cd-tsteps" class="input" type="number" inputmode="numeric" value=${ts} onInput=${(e) => setTs(e.target.value)} style="min-height:48px" />
    <button class="btn block mt16" id="cd-save" onClick=${() => { save(); onClose(); }}>Save</button></${Sheet}>`;
}
