// E2.4: the level chip on Home, the Progress card and the full-screen level-up moment.
import { html, useState, useEffect } from '../lib.js';
import { store } from '../store.js';
import { confetti } from '../ui.js';
import { chime } from '../awake.js';
import { record } from '../moments.js';
import { levelName } from '../names.js';
import { trackOf } from '../track.js';
import { pointsOn, pointsFor, levelFor, LEVELS, POINTS } from '../points.js';

const nb = (x) => x.replace(/ /g, ' ');   // "Locked In" stays together
export function useLevel(s) {
  if (!pointsOn(s)) return null;
  const p = pointsFor(s);
  const t = trackOf(s.profile), lv = levelFor(p.total);
  return { p, lv: { ...lv, name: levelName(lv.name, t), next: lv.next && levelName(lv.next, t) } };
}

/** Full-screen moment when the level goes up. The first look just records the level (no moment for old data). */
export function LevelUp({ s }) {
  const L = useLevel(s);
  const seen = s.settings.levelSeen;
  const up = L && typeof seen === 'number' && L.lv.index > seen;
  useEffect(() => {
    if (!L) return;
    if (typeof seen !== 'number' || L.lv.index < seen) { store.update((d) => { d.settings.levelSeen = L.lv.index; }); return; }
    if (up) {
      const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce) confetti();
      chime({ vibrate: false });   // only plays if sounds are on
      store.update((d) => { record(d.settings, { seen: [], log: [{ id: 'level-' + L.lv.index, day: new Date().toISOString().slice(0, 10), text: 'Level up. ' + L.lv.name + '.' }] }); });
    }
  }, [L && L.lv.index, seen]);
  if (!up) return null;
  const close = () => store.update((d) => { d.settings.levelSeen = L.lv.index; });
  return html`<div id="level-up" class="level-up" role="dialog" aria-modal="true" aria-label="Level up" style="position:fixed;inset:0;z-index:300;background:var(--bg,#fff);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px">
    <div class="eyebrow">Level up</div>
    <h1 id="level-up-name" style="margin:8px 0;font-size:min(2rem,12vw);overflow-wrap:normal">${L.lv.name}</h1>
    <p>${L.p.total} points. You keep showing up, and it shows.</p>
    <button class="btn block mt12" id="level-up-ok" style="max-width:280px" autofocus onClick=${close}>Keep going</button>
  </div>`;
}

export function LevelChip({ s }) {
  const L = useLevel(s);
  const [open, setOpen] = useState(false);
  if (!L) return null;
  return html`<div class="level-wrap"><button class="streak-chip" id="level-chip" onClick=${() => setOpen(!open)} aria-expanded=${open} aria-label=${`Level ${L.lv.name}, ${L.p.total} points. Tap for details.`}><span class="streak-n">${L.lv.name} · ${L.p.total} pts</span></button>
    ${open && html`<div class="small" id="level-more">${L.lv.next ? `${L.lv.toNext} points to ${nb(L.lv.next)}.` : 'Top level. Nice work.'} See Progress for how points work.</div>`}</div>`;
}

export function LevelCard({ s }) {
  const L = useLevel(s);
  if (!L) return null;
  const { p, lv } = L;
  return html`<div class="card" id="level-card"><div class="row between u-wrap"><b>Level: ${lv.name}</b><span class="small">${p.total} points</span></div>
    <div class="bar mt8" role="progressbar" aria-valuenow=${lv.pct} aria-valuemin="0" aria-valuemax="100" aria-label="Progress to next level" style="height:8px;background:var(--line);border-radius:4px;overflow:hidden"><div style=${`width:${lv.pct}%;height:100%;background:var(--gold)`}></div></div>
    <div class="small mt8">${lv.next ? `${lv.toNext} points to ${nb(lv.next)}.` : 'You are at the top level.'}</div>
    <div class="tiny mt8">Workout ${POINTS.workout} · short workout ${POINTS.short} · food logged ${POINTS.food} · protein goal ${POINTS.protein} · personal best ${POINTS.pb}. Levels: ${LEVELS.map((l) => nb(levelName(l.name, trackOf(s.profile)))).join(', ')}.</div>
  </div>`;
}
