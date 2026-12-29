// E3.6: sleep and recovery check-in on Home and a small trend in Progress (Lift and Lock In).
import { html, useState } from '../lib.js';
import { store } from '../store.js';
import { recoveryOn, entryFor, cleanSleep, cleanSore, needsLighter, teenNote, trend } from '../recovery.js';

const SORE = ['None', 'A little', 'Some', 'Quite sore', 'Very sore'];
export function RecoveryCard({ s, today, onLighter }) {
  const [sleep, setSleep] = useState('');
  const [sore, setSore] = useState(0);
  if (!recoveryOn(s) || s.settings.recoveryHidden === today) return null;
  const e = entryFor(s, today);
  const note = teenNote(s.profile);
  if (e) {
    const light = needsLighter(s, today) && s.settings.lighterSeen !== today;
    return html`<div class="card tint mt16" id="recovery-card" role="status"><div class="eyebrow">Sleep and recovery</div>
      <div class="small mt8" id="recovery-saved">${e.sleep ? `Slept ${e.sleep} h` : ''}${e.sleep && e.sore ? ' · ' : ''}${e.sore ? `Soreness ${e.sore} of 5` : ''}</div>
      ${note && html`<div class="small mt8" id="recovery-teen">${note}</div>`}
      ${light && html`<div class="mt12"><b id="lighter-q">Swap today for a lighter version?</b>
        <div class="grid2 bw mt8"><button class="btn u-mh48" id="lighter-yes" onClick=${() => { store.update((d) => { d.settings.lighterSeen = today; }); onLighter && onLighter(); }}>Yes, lighter</button>
          <button class="btn ghost u-mh48" id="lighter-no" onClick=${() => store.update((d) => { d.settings.lighterSeen = today; })}>No, as planned</button></div></div>`}
    </div>`;
  }
  const save = () => { const sl = cleanSleep(sleep), so = cleanSore(sore); if (!sl && !so) return; store.update((d) => { if (!d.recovery || typeof d.recovery !== 'object') d.recovery = {}; d.recovery[today] = { ...(sl ? { sleep: sl } : {}), ...(so ? { sore: so } : {}) }; }); };
  return html`<div class="card tint mt16" id="recovery-card"><div class="eyebrow">Sleep and recovery</div>
    <div class="small mt8">Optional. How did you sleep, and how sore are you?</div>
    <label class="small mt12" style="display:block" for="rec-sleep">Hours slept</label>
    <input id="rec-sleep" class="input" type="number" inputmode="decimal" min="0" max="16" step="0.5" value=${sleep} onInput=${(ev) => setSleep(ev.target.value)} style="min-height:48px" />
    <div class="small mt12" id="rec-sore-l">Soreness</div>
    <div class="row u-wrap mt8" role="group" aria-labelledby="rec-sore-l" style="gap:8px">${[1, 2, 3, 4, 5].map((n) => html`<button class=${'btn sm ' + (sore === n ? '' : 'ghost')} style="min-width:48px;min-height:48px" aria-pressed=${sore === n} aria-label=${n + ', ' + SORE[n - 1]} onClick=${() => setSore(sore === n ? 0 : n)}>${n}</button>`)}</div>
    <div class="grid2 bw mt12"><button class="btn u-mh48" id="rec-save" onClick=${save}>Save</button>
      <button class="btn ghost u-mh48" id="rec-skip" onClick=${() => store.update((d) => { d.settings.recoveryHidden = today; })}>Not today</button></div>
  </div>`;
}
export function RecoveryTrend({ s, today }) {
  if (!recoveryOn(s)) return null;
  const t = trend(s, today, 14);
  const sl = t.filter((x) => x.sleep);
  const avg = sl.length ? Math.round(sl.reduce((a, x) => a + x.sleep, 0) / sl.length * 10) / 10 : null;
  return html`<div class="card" id="recovery-trend"><div class="row between u-wrap"><b class="u-nw">Sleep and recovery</b><span class="small">Last 14 days</span></div>
    ${t.length === 0 ? html`<div class="small mt8">Log how you slept from Home and a trend shows here. Entirely optional.</div>` : html`
      <div class="small mt8" id="recovery-avg">${avg ? `Average sleep ${avg} h` : 'No sleep logged yet'}</div>
      <div class="row mt8" style="align-items:flex-end;gap:4px;height:56px" role="img" aria-label=${'Sleep over the last ' + t.length + ' logged days'}>${t.map((x) => html`<div title=${x.date} style=${`flex:1;min-width:4px;border-radius:3px;background:var(--gold);height:${Math.max(8, Math.round(((x.sleep || 0) / 10) * 56))}px;opacity:${x.sleep ? 1 : .2}`}></div>`)}</div>
      <div class="tiny mt8">${t.length} day${t.length === 1 ? '' : 's'} logged. Soreness: ${t.filter((x) => x.sore).map((x) => x.sore).join(', ') || 'none logged'}.</div>`}
  </div>`;
}
