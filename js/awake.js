// Keeps the screen on during a workout and plays a soft two-note chime. No audio files, no network.
import { store } from './store.js';

let lock = null, ctx = null;
export const soundsOn = () => !store.get().settings.noSounds;

/** Create/resume the audio context. Only works from inside a tap on iOS, so call it from a tap handler. */
export function unlockAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {}
}

export function chime({ vibrate = true } = {}) {
  if (!soundsOn()) return;
  try {
    if (ctx && ctx.state !== 'closed') {
      [[0, 660], [0.26, 880]].forEach(([t, f]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
        const at = ctx.currentTime + t;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(0.18, at + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.45);
        o.start(at); o.stop(at + 0.5);
      });
    }
  } catch {}
  if (vibrate) { try { navigator.vibrate?.([120, 70, 120]); } catch {} }
}

async function acquire() {
  try {
    if (!('wakeLock' in navigator) || lock || document.visibilityState !== 'visible') return;
    lock = await navigator.wakeLock.request('screen');
    lock.addEventListener?.('release', () => { lock = null; });
  } catch { lock = null; }
}
function onVis() { if (document.visibilityState === 'visible') acquire(); }
let on = false;
/** Hold the screen awake while a workout is open; returns a function that lets go. */
export function keepAwake() {
  if (on) return () => {};
  on = true;
  acquire();
  document.addEventListener('visibilitychange', onVis);
  return () => {
    on = false;
    document.removeEventListener('visibilitychange', onVis);
    try { lock?.release?.(); } catch {}
    lock = null;
  };
}
