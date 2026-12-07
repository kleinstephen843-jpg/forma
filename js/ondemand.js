// Small helpers for loading a screen the first time it is needed, so the first visit downloads less.
import { html, useState, useEffect } from './lib.js';

/** Run fn when the phone is idle (a short timer where requestIdleCallback is missing, as in Safari). */
export function whenIdle(fn) {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 4000 });
  else setTimeout(fn, 1500);
}

/** A screen that is fetched on first use. Until it arrives it shows nothing; after a moment a plain waiting line; if the fetch fails, a "Try again" button. */
export function onDemandScreen(load, pick, waitingText = 'Getting this ready…') {
  let mod = null, pending = null;
  const get = () => (pending ||= load().then((m) => (mod = pick(m)), (e) => { pending = null; throw e; }));
  function OnDemand(props) {
    const [C, setC] = useState(() => mod);
    const [late, setLate] = useState(false);
    const [failed, setFailed] = useState(false);
    const go = () => { setFailed(false); get().then((c) => setC(() => c), () => setFailed(true)); };
    useEffect(() => {
      if (mod) { setC(() => mod); return undefined; } // it arrived between the first draw and now (L12: the tab stayed blank)
      go(); const t = setTimeout(() => setLate(true), 400); return () => clearTimeout(t);
    }, []);
    if (C) return html`<${C} ...${props} />`;
    if (failed) return html`<div class="card mt16" id="ondemand-failed" role="alert"><p style="margin:0 0 12px">We could not load this just now. Your data is safe.</p><button class="btn block" style="min-height:48px" onClick=${() => { setLate(false); go(); }}>Try again</button></div>`;
    return late ? html`<p class="small mt16" id="ondemand-wait" role="status" style="text-align:center">${waitingText}</p>` : null;
  }
  OnDemand.preload = () => get().catch(() => {});
  return OnDemand;
}
