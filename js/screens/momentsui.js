// E6.3: the full-screen big moment (one per visit to Home) and the "Big moments" history on Progress.
import { html, useState, useEffect } from '../lib.js';
import { store } from '../store.js';
import { confetti } from '../ui.js';
import { chime } from '../awake.js';
import { plan, record } from '../moments.js';
import { trackOf } from '../track.js';
import { useLevel } from './levelui.js';

const reduced = () => { try { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

export function MomentHost({ s, today }) {
  const L = useLevel(s);
  const levelPending = !!(L && typeof s.settings.levelSeen === 'number' && L.lv.index > s.settings.levelSeen);
  // Decided once per visit (when Home opens). Anything that turns up later waits for the next visit.
  const [p] = useState(() => (levelPending || !s.profile ? null : plan(s, today)));
  const [open, setOpen] = useState(true);
  useEffect(() => {
    if (!p) return;
    store.update((d) => { d.settings = d.settings || {}; record(d.settings, p); });
    if (p.show) {
      if (!reduced() && trackOf(s.profile) !== 'gentle') confetti();
      chime({ vibrate: false });   // only plays if sounds are on
    }
  }, []);
  if (!p || !p.show || !open) return null;
  const m = p.show;
  return html`<div id="moment" class="level-up" data-kind=${m.kind} role="dialog" aria-modal="true" aria-label=${m.title} style="position:fixed;inset:0;z-index:300;background:var(--bg,#fff);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px">
    <div class="eyebrow">A big moment</div>
    <h1 id="moment-title" style="margin:8px 0;font-size:min(2rem,12vw);overflow-wrap:normal">${m.title}</h1>
    ${m.lines.map((l) => html`<p>${l}</p>`)}
    <button class="btn block mt12" id="moment-ok" style="max-width:280px" autofocus onClick=${() => setOpen(false)}>Keep going</button>
  </div>`;
}

export function MomentsLog({ s }) {
  const log = Array.isArray(s.settings && s.settings.momentLog) ? s.settings.momentLog.slice(-10).reverse() : [];
  if (!log.length) return null;
  return html`<div class="card mt8" id="moments-log"><b>Big moments</b>
    ${log.map((m) => html`<div class="small mt8"><span class="u-ink2">${m.day}</span> ${m.text}</div>`)}</div>`;
}
