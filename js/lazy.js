// Small helpers for loading a screen the first time it is needed, so the first visit downloads less.
import { html, useState, useEffect } from './lib.js';

/** Run fn when the phone is idle (a short timer where requestIdleCallback is missing, as in Safari). */
export function whenIdle(fn) {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 4000 });
  else setTimeout(fn, 1500);
}

/** A screen that is fetched on first use. Until it arrives it shows nothing (a blink on a fast phone). A failed fetch tries once more. */
export function lazyScreen(load, pick) {
  let mod = null, pending = null;
  const get = () => (pending ||= load().then((m) => (mod = pick(m)), (e) => { pending = null; throw e; }));
  function Lazy(props) {
    const [C, setC] = useState(() => mod);
    useEffect(() => { if (!mod) get().then((c) => setC(() => c), () => get().then((c) => setC(() => c), () => {})); }, []);
    return C ? html`<${C} ...${props} />` : null;
  }
  Lazy.preload = () => get().catch(() => {});
  return Lazy;
}
