// Shared UI: icons, sheet, toast, rings, steppers.
import { html, render, useState, useEffect, useRef } from './lib.js';

// ---------- Icons (24px stroke) ----------
const P = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  bowl: 'M3 11h18a9 9 0 0 1-18 0zM7 7c0-1.5 1-2.5 2-3M12 7c0-2 1-3 2.5-4M17 7c0-1 .5-2 1.5-2.5M8 20h8',
  dumbbell: 'M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  user: 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  camera: 'M3 8a2 2 0 0 1 2-2h2.5L9 4h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  image: 'M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  x: 'M6 6l12 12M18 6 6 18',
  check: 'M4.5 12.5l5 5L20 7',
  right: 'M9 5l7 7-7 7',
  left: 'M15 5l-7 7 7 7',
  down: 'M5 9l7 7 7-7',
  up: 'M5 15l7-7 7 7',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  play: 'M7 4.5v15l13-7.5z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  flame: 'M12 21c4 0 7-2.8 7-6.8 0-4.4-4-6.7-4.5-10.7C11.5 5.5 10 8 10 10.5 8.5 9.8 8 8.5 8 7.5 6 9.3 5 11.6 5 14.2 5 18.2 8 21 12 21z',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.5v.5',
  alert: 'M12 3 2 20h20zM12 10v4M12 17v.5',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  scale: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8.5 10a5 5 0 0 1 7 0M12 10l1.5-2',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  sunrise: 'M3 18h18M6 14a6 6 0 0 1 12 0M12 3v4M4.5 8.5l1.5 1.5M19.5 8.5 18 10M8 21h8',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  apple: 'M12 7c-1.5-1.2-4-1.4-5.6.2C4.3 9.3 5 14 7 17c1.2 1.8 2.6 3.2 5 2.2 2.4 1 3.8-.4 5-2.2 2-3 2.7-7.7.6-9.8C16 5.6 13.5 5.8 12 7zM12 7c0-2 1-3.5 3-4',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3',
  flip: 'M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  upload: 'M12 20V9M7 14l5-5 5 5M5 4h14',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  key: 'M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M13.2 6.3 20 13v3h-3v2h-2l-2.5-2.5',
  ruler: 'M3 17 17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
  lock: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  cloud: 'M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 10a4 4 0 0 0 1 8z',
  video: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  pause: 'M8 5v14M16 5v14',
  skip: 'M5 5l10 7-10 7zM19 5v14',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  copy: 'M8 8h12v12H8zM4 16V4h12',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
};
export function Icon({ name, size = 22, stroke = 2, fill = 'none', style = '' }) {
  return html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill=${fill} stroke="currentColor"
    stroke-width=${stroke} stroke-linecap="round" stroke-linejoin="round" style=${style} aria-hidden="true">
    <path d=${P[name] || ''} /></svg>`;
}

// ---------- Toast ----------
let toastHost;
/** opts: { action: 'Undo', onAction: fn, ms: 6000 } adds one big tap-able button (used for Undo). */
export function toast(msg, kind = 'ok', opts = null) {
  if (!toastHost) { toastHost = document.createElement('div'); document.body.appendChild(toastHost); }
  const close = () => { clearTimeout(toast._t); render(null, toastHost); };
  render(html`<div class=${'toast ' + (kind === 'error' ? 'error' : '')} role="status">
    <${Icon} name=${kind === 'error' ? 'alert' : 'check'} size=${18} /> ${msg}
    ${opts?.action && html`<button class="toast-action" onClick=${() => { close(); opts.onAction?.(); }}>${opts.action}</button>`}</div>`, toastHost);
  clearTimeout(toast._t);
  toast._t = setTimeout(() => render(null, toastHost), opts?.ms || 2600);
}

// ---------- Confetti ----------
export function confetti() {
  const host = document.createElement('div');
  host.className = 'confetti';
  const colors = ['#6F6F6F', '#E8AA73', '#E3B956', '#8F8F8F', '#ECB88A'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%';
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = Math.random() * 0.6 + 's';
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    host.appendChild(p);
  }
  document.body.appendChild(host);
  setTimeout(() => host.remove(), 3600);
}

// ---------- Sheet (bottom drawer) ----------
// The phone's back swipe closes the top sheet instead of leaving the app. Each open sheet adds one
// history step; closing a sheet any other way (X, backdrop, Done) quietly takes its step back.
const sheetStack = [];
let skipPops = 0;
let popHooked = false;
function hookPop() {
  if (popHooked) return;
  popHooked = true;
  window.addEventListener('popstate', () => {
    if (skipPops > 0) { skipPops--; return; }
    const top = sheetStack.pop();
    if (top) top.close.current?.();
  });
}
function useBackClose(onClose) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    hookPop();
    const entry = { close };
    sheetStack.push(entry);
    try { history.pushState({ formaSheet: sheetStack.length }, ''); } catch {}
    return () => {
      const i = sheetStack.indexOf(entry);
      if (i < 0) return; // already closed by the back swipe
      sheetStack.splice(i, 1);
      skipPops++;
      try { history.back(); } catch { skipPops--; }
    };
  }, []);
}
/** A sheet just closed: a second quick tap (double-tap) must not land on whatever is under it, such as a tab (persona 33). */
function tapShield() {
  const d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.className = 'tap-shield';
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;background:transparent'; document.body.appendChild(d); setTimeout(() => d.remove(), 350);
}
let lastTap = null; // Safari does not focus tapped buttons: WK3
if (typeof document !== 'undefined') document.addEventListener('pointerdown', (e) => { lastTap = e.target.closest?.('button,a,[role=button]'); }, true);
export function Sheet({ title, onClose, children, full = false, right = null }) {
  useBackClose(onClose);
  const box = useRef(); const born = useRef(performance.now());
  useEffect(() => {
    born.current = performance.now(); // a second quick tap (double-tap) must not land on the backdrop of a sheet that just opened and close it (persona 33)
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    // Screen readers and keyboards: the sheet takes the focus as it opens and hands it back as it closes (LB10).
    // Never back to a typing box: that would pop the phone keyboard up again.
    const ae = document.activeElement; const was = ae && ae !== document.body && !box.current.contains(ae) ? ae : lastTap;
    if (!box.current.contains(document.activeElement)) box.current.focus();
    return () => { tapShield(); document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); if (was?.isConnected && !/INPUT|TEXTAREA/.test(was.tagName)) was.focus(); };
  }, [title]);
  // A step inside the sheet changed and the focused button went with it: stay in the sheet (QA A7).
  useEffect(() => { if (document.activeElement === document.body) box.current.focus(); });
  return html`<div class="overlay" onClick=${(e) => e.target === e.currentTarget && performance.now() - born.current > 450 && onClose?.()}>
    <div class=${'sheet' + (full ? ' full' : '')} ref=${box} tabindex="-1" role="dialog" aria-modal="true" aria-label=${title}>
      ${!full && html`<div class="sheet-handle"></div>`}
      ${title && html`<div class="sheet-head">
        <h2>${title}</h2>
        <div class="row gap8">${right}
          <button class="icon-btn plain" aria-label="Close" onClick=${onClose}><${Icon} name="x" /></button>
        </div>
      </div>`}
      ${children}
    </div>
  </div>`;
}


// ---------- Plain-language tips (the little ⓘ) ----------
export const TIPS = {
  macros: ['What are macros?', 'Macros are the three main parts of food: protein, carbs and fat. Each one does a different job, so it helps to see all three. You don\u2019t need to hit them exactly. Close is great.'],
  protein: ['Why protein?', 'After 50, our bodies need a little more protein to keep muscle strong, and it helps you feel full. A little at each meal works well. It\u2019s a guide, not a test.'],
  carbs: ['What are carbs?', 'Carbs are your body\u2019s main fuel: fruit, grains, beans, potatoes and more. Choosing whole, fiber-rich ones tends to keep you fuller longer.'],
  reps: ['What are reps and sets?', 'A rep is one time doing a move, like one sit down and stand up. A set is a group of reps, followed by a rest. \u201c3 sets of 10\u201d means 10 reps, rest, three times.'],
  pr: ['What is a personal best?', 'A personal best is the most weight you have lifted in a move so far. Beating it is a lovely thing to notice, but a steady week matters just as much.'],
  rest: ['Why rest?', 'Resting between sets lets your muscles catch their breath so the next set feels good. Take the full time, or skip it when you feel ready.'],
  calories: ['What is a calorie target?', 'Calories are the energy in food. Your target is a gentle guide based on your body and goal. It is an estimate, not a test. Some days will be higher and some lower.'],
};
export function InfoTip({ id, label }) {
  const [open, setOpen] = useState(false);
  const t = TIPS[id];
  if (!t) return null;
  return html`<button type="button" class="info-tip" aria-label=${'Explain: ' + (label || t[0])} onClick=${(e) => { e.stopPropagation(); setOpen(true); }}><${Icon} name="info" size=${20} /></button>
    ${open && html`<${Sheet} title=${t[0]} onClose=${() => setOpen(false)}>
      <p style="font-size:1.0625rem">${t[1]}</p>
      <button class="btn block mt16" onClick=${() => setOpen(false)}>Got it</button>
    </${Sheet}>`}`;
}

// ---------- Ring ----------
// Numbers count up briefly (about 0.5 s). Reduced-motion users see the final value at once.
export function CountUp({ value, ms = 500 }) {
  const [n, setN] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const a = from.current, b = value;
    if (reduce || a === b || !isFinite(a) || !isFinite(b)) { from.current = b; setN(b); return; }
    let raf, t0;
    const step = (t) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      setN(Math.round(a + (b - a) * e));
      if (k < 1) raf = requestAnimationFrame(step); else from.current = b;
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); from.current = b; };
  }, [value]);
  return html`${Number(n).toLocaleString()}`;
}

export function Ring({ value, max, size = 150, stroke = 14, color = 'var(--sage)', track = 'var(--track)', children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const [shown, setShown] = useState(0);
  useEffect(() => { const t = requestAnimationFrame(() => setShown(pct)); return () => cancelAnimationFrame(t); }, [pct]);
  return html`<div class="ring-wrap" style=${`width:${size}px;height:${size}px;--ring:${size}px`}>
    <svg width=${size} height=${size} style="transform:rotate(-90deg)">
      <circle cx=${size / 2} cy=${size / 2} r=${r} fill="none" style=${`stroke:${track}`} stroke-width=${stroke} />
      <circle cx=${size / 2} cy=${size / 2} r=${r} fill="none" stroke=${color} stroke-width=${stroke}
        stroke-linecap="round" stroke-dasharray=${c} stroke-dashoffset=${c * (1 - shown)} />
    </svg>
    <div class="ring-label">${children}</div>
  </div>`;
}

export function MacroBar({ label, value, target, color, unit = 'g' }) {
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : 0;
  return html`<div class="macro">
    <div class="l">${label}</div>
    <div class="bar"><i style=${`width:${pct}%;background:${color}`}></i></div>
    <div class="mt8"><span class="v">${Math.round(value)}</span><span class="small" style="white-space:nowrap"> / ${Math.round(target)}${unit}</span></div>
  </div>`;
}

// ---------- Stepper ----------
export function Stepper({ value, onChange, step = 1, min = 0, max = 999, ariaLabel }) {
  const set = (v) => {
    const n = Math.min(max, Math.max(min, Math.round(Number(v) / step) * step));
    if (!Number.isNaN(n)) onChange(n);
  };
  // Typed text: always show the number actually used (a typo like 500 or -2 never lingers on screen), and say so when it was cut to the most allowed.
  const typed = (e) => {
    const raw = Number(String(e.target.value).replace(',', '.'));
    if (e.target.value.trim() === '' || Number.isNaN(raw)) { e.target.value = String(value); return; }
    const n = Math.min(max, Math.max(min, Math.round(raw / step) * step));
    if (raw > max) toast(`The most is ${max}, so I set it to ${max}.`, 'info');
    e.target.value = String(n);
    set(n);
  };
  return html`<div class="stepper">
    <button type="button" aria-label=${'Decrease ' + (ariaLabel || '')} onClick=${() => set(value - step)}>−</button>
    <input inputmode="numeric" aria-label=${ariaLabel} value=${value}
      onChange=${typed} onFocus=${(e) => e.target.select()} />
    <button type="button" aria-label=${'Increase ' + (ariaLabel || '')} onClick=${() => set(value + step)}>+</button>
  </div>`;
}

export function Seg({ options, value, onChange }) {
  return html`<div class=${'seg' + (options.length > 3 ? ' seg4' : '')} role="tablist">
    ${options.map((o) => html`<button role="tab" aria-selected=${value === o.id} class=${value === o.id ? 'on' : ''}
      onClick=${() => onChange(o.id)}>${o.label}</button>`)}
  </div>`;
}

// Friendly empty state: a small drawn illustration (house colours), a short warm line, and (optionally) one action button.
// `art` picks the picture; the old emoji prop still works and is mapped to the matching drawing.
const ART_FOR = { '⭐': 'star', '🥗': 'bowl', '🕘': 'clock', '🗓️': 'calendar', '📖': 'book', '🏆': 'cup', '📏': 'tape', '🖼️': 'photo', '🔎': 'search', '💪': 'weight', '🏋️‍♀️': 'weight' };
const ART = {
  star: '<path d="M40 22l5.4 11 12.1 1.7-8.8 8.5 2.1 12L40 49.4 29.2 55.2l2.1-12-8.8-8.5 12.1-1.7z" fill="#E8AA73" stroke="#6F6F6F" stroke-width="2.5" stroke-linejoin="round"/>',
  bowl: '<path d="M20 40h40a20 18 0 0 1-40 0z" fill="#6F6F6F"/><circle cx="32" cy="36" r="6" fill="#E8AA73"/><circle cx="44" cy="34" r="7" fill="#E49B5C"/><circle cx="52" cy="38" r="4.5" fill="#E8AA73"/>',
  clock: '<circle cx="40" cy="40" r="19" fill="#F9F9F9" stroke="#6F6F6F" stroke-width="3"/><path d="M40 29v12l8 5" fill="none" stroke="#E8AA73" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
  calendar: '<rect x="22" y="26" width="36" height="32" rx="7" fill="#F9F9F9" stroke="#6F6F6F" stroke-width="3"/><path d="M22 36h36" stroke="#6F6F6F" stroke-width="3"/><path d="M32 22v8M48 22v8" stroke="#6F6F6F" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="46" r="3" fill="#E8AA73"/><circle cx="47" cy="46" r="3" fill="#E49B5C"/>',
  book: '<path d="M40 30c-6-4-13-4-19-2v26c6-2 13-2 19 2 6-4 13-4 19-2V28c-6-2-13-2-19 2z" fill="#F9F9F9" stroke="#6F6F6F" stroke-width="3" stroke-linejoin="round"/><path d="M40 30v26" stroke="#6F6F6F" stroke-width="3"/><path d="M27 37h8M27 44h8M45 37h8" stroke="#E8AA73" stroke-width="3" stroke-linecap="round"/>',
  cup: '<path d="M30 24h20v14a10 10 0 0 1-20 0z" fill="#E8AA73" stroke="#6F6F6F" stroke-width="3" stroke-linejoin="round"/><path d="M30 28h-6v4a7 7 0 0 0 7 7M50 28h6v4a7 7 0 0 1-7 7" fill="none" stroke="#6F6F6F" stroke-width="3" stroke-linecap="round"/><path d="M40 48v7M32 57h16" stroke="#6F6F6F" stroke-width="3.5" stroke-linecap="round"/>',
  tape: '<rect x="18" y="32" width="44" height="16" rx="5" fill="#E8AA73" stroke="#6F6F6F" stroke-width="3"/><path d="M28 32v7M36 32v5M44 32v7M52 32v5" stroke="#6F6F6F" stroke-width="2.5" stroke-linecap="round"/>',
  photo: '<rect x="20" y="24" width="40" height="32" rx="7" fill="#F9F9F9" stroke="#6F6F6F" stroke-width="3"/><circle cx="48" cy="34" r="4" fill="#E8AA73"/><path d="M22 52l12-11 9 8 6-5 9 8" fill="#E49B5C" stroke="#6F6F6F" stroke-width="2.5" stroke-linejoin="round"/>',
  search: '<circle cx="37" cy="37" r="13" fill="#F9F9F9" stroke="#6F6F6F" stroke-width="3.5"/><path d="M47 47l11 11" stroke="#E8AA73" stroke-width="5" stroke-linecap="round"/>',
  weight: '<path d="M25 40h30" stroke="#6F6F6F" stroke-width="4" stroke-linecap="round"/><rect x="20" y="31" width="7" height="18" rx="3" fill="#E8AA73" stroke="#6F6F6F" stroke-width="2.5"/><rect x="53" y="31" width="7" height="18" rx="3" fill="#E8AA73" stroke="#6F6F6F" stroke-width="2.5"/>',
  chart: '<path d="M22 56V26M22 56h38" stroke="#6F6F6F" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M28 48l10-9 8 4 12-14" fill="none" stroke="#E8AA73" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  warn: '<path d="M40 24l17 30H23z" fill="#F9F9F9" stroke="#6F6F6F" stroke-width="3" stroke-linejoin="round"/><path d="M40 35v8" stroke="#E8AA73" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="48.5" r="2.2" fill="#E8AA73"/>',
};
export function Art({ name, size = 72 }) {
  const inner = ART[name] || ART.star;
  return html`<svg class="art" width=${size} height=${size} viewBox="0 0 80 80" aria-hidden="true" focusable="false"
    dangerouslySetInnerHTML=${{ __html: '<circle cx="40" cy="40" r="36" fill="#6F6F6F" fill-opacity=".12"/>' + inner }}></svg>`;
}
export function Empty({ emoji, art, children, action, onAction, card = false }) {
  const pic = art || ART_FOR[emoji] || (emoji ? 'star' : 'chart');
  return html`<div class=${'empty' + (card ? ' card' : '')}><div class="em"><${Art} name=${pic} /></div>${children}
    ${action && html`<div class="mt12"><button class="btn secondary sm" onClick=${onAction}>${action}</button></div>`}</div>`;
}
// Something went wrong: one calm sentence and ONE clear action.
export function ErrorState({ children, action = 'Try again', onAction }) {
  return html`<div class="empty err" role="alert"><div class="em"><${Art} name="warn" /></div>${children}
    ${onAction && html`<div class="mt12"><button class="btn secondary sm" onClick=${onAction}>${action}</button></div>`}</div>`;
}
// Calm placeholder while something loads (a soft pulse; still when reduced-motion is on).
export function Skeleton({ h = 16, w = '100%', r = 10, label = 'Loading' }) {
  return html`<span class="skel" role="status" aria-label=${label} style=${'display:block;height:' + (typeof h === 'number' ? h + 'px' : h) + ';width:' + (typeof w === 'number' ? w + 'px' : w) + ';border-radius:' + r + 'px'}></span>`;
}

export function Notice({ kind = 'info', children }) {
  const icon = kind === 'warn' ? 'info' : kind === 'err' ? 'alert' : 'info';
  return html`<div class=${'notice ' + kind}><${Icon} name=${icon} size=${18} /><div>${children}</div></div>`;
}

export function Confirm({ title, message, confirmLabel = 'Delete', onConfirm, onClose, danger = true }) {
  return html`<${Sheet} title=${title} onClose=${onClose}>
    <p class="sub" style="margin-top:0">${message}</p>
    <div class="grid2 mt16">
      <button class="btn secondary" onClick=${onClose}>Cancel</button>
      <button class=${'btn ' + (danger ? 'danger' : '')} onClick=${() => { onConfirm(); onClose(); }}>${confirmLabel}</button>
    </div>
  </${Sheet}>`;
}

/** Number input that keeps a local string while typing. */
export function NumInput({ value, onChange, placeholder, unit, step = 'any', ariaLabel }) {
  const [s, setS] = useState(value ?? '');
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } setS(value ?? ''); }, [value]);
  return html`<div class="input-unit">
    <input class="input" type="number" inputmode="decimal" step=${step} placeholder=${placeholder} aria-label=${ariaLabel}
      value=${s} onInput=${(e) => { setS(e.target.value); onChange(e.target.value === '' ? '' : Number(e.target.value)); }} />
    ${unit && html`<em>${unit}</em>`}
  </div>`;
}
// A long first name stays in one piece on a narrow phone at large text: its size stops growing where the longest word fits.
export const fitName = (n, base = '1em') => `font-size:min(${base},max(1.25rem,calc((100vw - 40px)/${(Math.max(1, ...String(n || '').split(/\s+/).map((w) => w.length)) * .64).toFixed(1)})))`;
