// E4.1: Prep card on Home (countdown and phase) and the Prep details sheet in Profile.
import { html, useState } from '../lib.js';
import { store } from '../store.js';
import { Sheet } from '../ui.js';
import { PHASES, phaseLabel, prepOf, prepOn, countdown, withPhase, phaseLog, validDay, cleanDivision, DAY_TYPES, dayTypeLabel, dayTypeOf, nextDayType, cleanDayTargets, lowWarning } from '../prep.js';
import { DOW } from '../calc.js';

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

/** E4.2: today's day type and targets as one button; one tap goes to the next type for today only. */
export function DayTypeChip({ s, date }) {
  if (!prepOn(s)) return null;
  const pr = prepOf(s.profile), type = dayTypeOf(pr, date);
  if (!type) return null;
  const t = cleanDayTargets(pr.days && pr.days[type]);
  const go = () => store.update((d) => { const cur = prepOf(d.profile); d.profile.prep = { ...cur, override: { date, type: nextDayType(dayTypeOf(cur, date)) } }; });
  return html`<button class="chip" id="daytype-chip" style="min-height:48px" onClick=${go} aria-label=${dayTypeLabel(type) + (t ? ': ' + t.calories + ' calories' : '') + '. Tap to switch today to the next day type.'}>${dayTypeLabel(type)}${t ? '\u00a0· ' + t.calories.toLocaleString() + '\u00a0kcal' + (t.protein ? '\u00a0· ' + t.protein + '\u00a0g\u00a0protein' : '') : ''} ⟳</button>`;
}
/** E4.2: set High, Low and Refeed targets and the weekly pattern. */
export function MacrosSheet({ s, onClose }) {
  const pr = prepOf(s.profile);
  const [days, setDays] = useState(() => { const o = {}; DAY_TYPES.forEach((d) => { o[d.id] = { ...(pr.days && pr.days[d.id]) }; }); return o; });
  const [pat, setPat] = useState(() => Array.from({ length: 7 }, (_, i) => (Array.isArray(pr.pattern) && pr.pattern[i]) || ''));
  const save = (dd = days, pp = pat) => store.update((d) => {
    const cur = prepOf(d.profile), out = {};
    DAY_TYPES.forEach((x) => { const c = cleanDayTargets(dd[x.id]); if (c) out[x.id] = c; });
    d.profile.prep = { ...cur, days: out, pattern: pp.map((v) => (DAY_TYPES.some((x) => x.id === v) ? v : '')) };
  });
  const set = (id, k, v) => setDays((o) => ({ ...o, [id]: { ...o[id], [k]: v } }));
  const setDow = (i, v) => setPat((a) => { const n = a.slice(); n[i] = v; save(days, n); return n; });
  const field = (id, k, label) => html`<label class="small" style="flex:1;min-width:calc(50% - 4px);overflow-wrap:normal;font-size:min(1rem,7vw)">${label}<input class="input" type="number" inputmode="numeric" min="0" id=${'mac-' + id + '-' + k} value=${days[id][k] || ''} onInput=${(e) => set(id, k, e.target.value)} onBlur=${() => save()} style="min-height:48px;padding:8px 10px" /></label>`;
  return html`<${Sheet} title="Macros by day type" onClose=${() => { save(); onClose(); }}>
    <p class="small">Set your own targets for each kind of day, or let your coach set them. Leave a type empty to use your usual targets.</p>
    ${DAY_TYPES.map((d) => { const w = lowWarning(days[d.id]); return html`<div class="card mt12"><b>${d.label}</b>
      <div class="row mt8" style="gap:8px;flex-wrap:wrap">${field(d.id, 'calories', 'Calories')}${field(d.id, 'protein', 'Protein\u00a0g')}${field(d.id, 'carbs', 'Carbs\u00a0g')}${field(d.id, 'fat', 'Fat\u00a0g')}</div>
      ${w && html`<p class="small mt8 low-warn" id=${'warn-' + d.id} role="status">${w}</p>`}</div>`; })}
    <div class="small mt12" id="pattern-l"><b>Weekly pattern</b></div>
    <div class="col mt8">${[1, 2, 3, 4, 5, 6, 0].map((i) => html`<label class="row between small" style="gap:8px"><span>${DOW[i]}</span><select class="input" id=${'pat-' + i} style="min-height:44px;flex:1;max-width:60%" value=${pat[i]} onChange=${(e) => setDow(i, e.target.value)}><option value="">Usual targets</option>${DAY_TYPES.map((d) => html`<option value=${d.id} selected=${pat[i] === d.id}>${d.label}</option>`)}</select></label>`)}</div>
    <button class="btn block mt12" id="mac-done" onClick=${() => { save(); onClose(); }}>Done</button></${Sheet}>`;
}
