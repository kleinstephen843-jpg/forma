// E5.4: the weekly check-in card (Home) and the trend (Progress). Faces are drawn in palette colours, not emoji.
import { html } from '../lib.js';
import { store } from '../store.js';
import { ymd, startOfWeek } from '../calc.js';
import { FACES, due, answer, skip, answers, trendLine } from '../capable.js';

export function Face({ v, size = 36, on }) {
  const mouth = ['M10 25 Q18 19 26 25', 'M10 24 Q18 22 26 24', 'M10 23 L26 23', 'M10 22 Q18 27 26 22', 'M9 21 Q18 31 27 21'][v - 1];
  return html`<svg viewBox="0 0 36 36" width=${size} height=${size} aria-hidden="true"><circle cx="18" cy="18" r="16" fill=${on ? 'var(--sage-soft)' : 'none'} stroke="currentColor" stroke-width="2"/><circle cx="13" cy="14" r="1.7" fill="currentColor"/><circle cx="23" cy="14" r="1.7" fill="currentColor"/><path d=${mouth} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
}
export function CapableCard({ s, today }) {
  const wk = ymd(startOfWeek(today ? new Date(today + 'T12:00:00') : new Date()));
  if (!due(s, wk)) return null;
  return html`<div class="card tint mt16" id="capable-card"><div class="eyebrow">This week</div>
    <div class="mt8"><b>How capable do you feel this week?</b></div>
    <div class="row mt12 u-wrap" style="gap:6px;justify-content:space-between">${[1, 2, 3, 4, 5].map((v) => html`<button class="btn ghost" id=${'capable-' + v} aria-label=${FACES[v - 1]} title=${FACES[v - 1]} style="flex:1;min-width:clamp(18%,(14rem + 64px - 100%)*999,30%);min-height:56px;padding:4px;display:flex;flex-direction:column;align-items:center;gap:2px" onClick=${() => store.update((x) => { x.capable = answer(x, wk, v); })}><${Face} v=${v} /><span class="tiny" style="font-size:min(.9375rem,5vw)">${FACES[v - 1]}</span></button>`)}</div>
    <div class="row mt8"><button class="link" id="capable-skip" onClick=${() => store.update((x) => { x.capable = skip(x, wk); })}>Not this week</button></div></div>`;
}
export function CapableTrend({ s }) {
  const a = answers(s); if (!a.length) return null;
  const last = a.slice(-12);
  return html`<div class="section-title"><h2>How capable you feel</h2></div><div class="card" id="capable-trend">
    <div class="row" style="gap:4px;align-items:flex-end;height:64px">${last.map((x) => html`<div style=${'flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%'} title=${FACES[x.v - 1]}><div style=${`height:${x.v * 20}%;background:var(--sage);border-radius:4px`}></div></div>`)}</div>
    <div class="tiny u-ink2 mt8">Each bar is one week, taller is more capable. Latest: ${FACES[last[last.length - 1].v - 1]}.</div>
    ${trendLine(s) && html`<div class="small mt8" id="capable-line">${trendLine(s)}</div>`}</div>`;
}
