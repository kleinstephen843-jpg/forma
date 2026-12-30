// The daily streak on Home: a flame chip, a small sheet, and a gentle moment when it grows.
import { html, useState, useEffect } from '../lib.js';
import { store } from '../store.js';
import { Sheet, CountUp, confetti, toast } from '../ui.js';
import { chime } from '../awake.js';
import { STREAK_MOMENTS } from '../moments.js';
import { view, takeEvent, MILESTONES } from '../streak.js';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const Flame = ({ size = 22, on = true }) => html`<svg width=${size} height=${size} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5c.5 3.2-1.6 4.6-3.3 6.7C7.2 11 6 12.8 6 15.2 6 18.6 8.6 21.5 12 21.5s6-2.9 6-6.3c0-2.4-1.1-4-2.4-5.4-.3 1.2-.9 2.1-1.9 2.6.5-3.6-.4-7.6-1.7-9.9z" fill=${on ? 'var(--peach)' : 'var(--line)'}/><path d="M12 21.5c-1.9 0-3.3-1.5-3.3-3.4 0-1.7 1.2-2.5 2-3.7.4-.6.6-1.3.6-2.1 1.5 1.1 4 3 4 5.8 0 1.9-1.4 3.4-3.3 3.4z" fill=${on ? '#FBEDE1' : 'var(--surface)'} opacity=${on ? 0.85 : 1}/></svg>`;

/** The line under the chip on the day it changed. Never shames. */
export function momentText(ev, hasHistory = false) {
  if (!ev) return '';
  if (ev.event === 'saved') return 'A freeze kept your streak safe' + (ev.saved?.length ? ' on ' + dayName(ev.saved[0]) : '') + '.';
  if (ev.event === 'restart') return ev.best > 1 ? `New streak, day 1. Your best is ${ev.best} days.` : 'New streak, day 1.';
  if (ev.event === 'start' && hasHistory) return 'Day 1 of your streak. Good to see you again.';
  if (ev.event === 'start') return 'Day 1. Welcome, and see you tomorrow.';
  if (MILESTONES.includes(ev.current)) return `${ev.current} days in a row. That is a real habit.`;
  return `Day ${ev.current}. Nice to see you again.`;
}

const dayName = (d) => ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][new Date(d + 'T12:00:00').getDay()];
export function StreakChip({ s, today }) {
  const [ev, setEv] = useState(() => takeEvent());
  // The app can stay open across midnight (iPhone resumes it): pick up the new day's moment instead of keeping yesterday's line.
  useEffect(() => { const e = takeEvent(); if (e) setEv(e); }, [s.streak]);
  const [open, setOpen] = useState(false);
  const v = view(s.streak, today);
  useEffect(() => {
    if (!ev) return;
    if (ev.event === 'grow') chime({ vibrate: false });   // only plays if sounds are on and audio is already awake
    if (ev.event === 'grow' && MILESTONES.includes(ev.current)) {
      if (!STREAK_MOMENTS.includes(ev.current)) confetti();   // 7, 30, 100, 365 get the full-screen moment on Home instead
      toast(`${ev.current}-day streak. Well done!`);
      store.update((d) => { d.settings.badgesSeen = [...new Set([...(d.settings.badgesSeen || []), 'streak-' + ev.current])]; });
    }
  }, [ev]);
  if (!s.streak && !ev) return null;
  const n = v.current;
  const msg = momentText(ev, (s.history || []).length > 0);
  return html`<div class="streak-wrap">
    <button class="streak-chip" id="streak-chip" onClick=${() => setOpen(true)} aria-label=${`${n}-day streak. Tap for details.`}>
      <${Flame} on=${n > 0} /><span class="streak-n">${n > 0 ? html`<${CountUp} value=${n} /> ${n === 1 ? 'day' : 'days'}` : 'Start a streak'}</span>
    </button>
    ${msg && html`<div class="small streak-msg" id="streak-msg" role="status">${msg}</div>`}
    ${open && html`<${Sheet} title="Your daily streak" onClose=${() => setOpen(false)}>
      <div class="grid2" style="margin-bottom:14px">
        <div class="card center" style="padding:14px 4px"><div class="stat"><div class="n">${n}</div><div class="l">Current streak</div></div></div>
        <div class="card center" style="padding:14px 4px"><div class="stat"><div class="n">${v.best}</div><div class="l">Best streak</div></div></div>
      </div>
      <div class="streak-dots" role="img" aria-label=${`Last 14 days: ${v.dots.filter((d) => d.on).length} days opened`}>
        ${v.dots.map((d) => html`<div class="streak-dot-col"><span class=${'streak-dot' + (d.on ? ' on' : '')}></span><span class="tiny">${DAYS[new Date(d.day + 'T12:00:00').getDay()]}</span></div>`)}
      </div>
      ${(s.profile?.track || 'gentle') !== 'gentle' && html`<p class="small" id="streak-freezes" style="margin:12px 0 0">${v.freezes ? `You have ${v.freezes} streak ${v.freezes === 1 ? 'freeze' : 'freezes'}. A freeze keeps your streak safe on a day you miss.` : 'Streak freezes: finish a week with 3 or more days and you earn one. It keeps your streak safe on a day you miss.'}</p>`}
      ${v.frozen.length > 0 && (s.profile?.track || 'gentle') !== 'gentle' && html`<p class="small" id="streak-used" style="margin:6px 0 0">A freeze kept your streak safe on ${v.frozen.slice(-3).map(dayName).join(', ')}.</p>`}
      <p style="margin:16px 0 0">Open Kindstart each day to keep it going. ${v.freezes && (s.profile?.track || 'gentle') !== 'gentle' ? 'A freeze covers a day you miss.' : 'Miss a day and it starts again.'}</p>
      ${v.ended && html`<p class="small" style="margin:8px 0 0">New streak, day 1 the next time you open the app. Your best is ${v.best} days.</p>`}
    </${Sheet}>`}
  </div>`;
}
