// Program library: browse six friendly programs, read a short intro, then add one to the Planner.
// Adding follows the same rules as "Get your 4-week plan": old workouts are never changed or removed.
import { html, useState } from '../lib.js';
import { store, uid } from '../store.js';
import { Icon, Sheet, toast, confetti, Confirm } from '../ui.js';
import { DOW, pe } from '../calc.js';
import { EXERCISES } from '../data/exercises.js';
import { programName, jargonNote } from '../names.js';
import { planRoutines } from '../programs.js';
import { anyProgram, orderedPrograms, buildLibraryProgram, programMinutes } from '../library.js';

const nm = (id) => (EXERCISES.find((e) => e.id === id) || {}).name || id;

export function ProgramsSheet({ onClose }) {
  const [pick, setPick] = useState(null);
  const [ask, setAsk] = useState(false);
  const s = store.get();
  const profile = s.profile || {};
  const meta = pick && anyProgram(pick);
  const prog = pick ? buildLibraryProgram(pick, profile) : null;
  const days = [...(profile.workoutDays || [])].sort();

  function add() {
    store.update((st) => {
      st.plan = { ...prog, startedAt: Date.now() };
      const mk = planRoutines(st, prog.weeks[0].workouts, uid);
      const weekly = { ...st.schedule.weekly };
      (st.profile?.workoutDays || []).slice().sort().forEach((d, i) => { if (mk[i]) weekly[d] = mk[i].id; });
      st.schedule = { ...st.schedule, weekly };
    });
    confetti();
    toast(`${programName(prog, profile.track)} is in your Plan`);
    onClose();
  }

  if (!pick) return html`<${Sheet} title="Programs" onClose=${onClose}>
    <p class="small" style="margin:0 0 12px">Pick one that sounds like you. Each is a gentle, step-by-step program. You can change your mind any time.</p>
    ${orderedPrograms(profile).map((p) => html`<button class="card mt8" style="width:100%;text-align:left;font:inherit;color:inherit;min-height:72px;display:flex;gap:14px;align-items:center" onClick=${() => setPick(p.id)}>
      <span style="font-size:1.9rem">${pe(p.emoji, profile.sex)}</span>
      <span class="grow"><b style="font-size:1.0625rem">${programName(p, profile.track).replace(/ (?=\d×$)/, " ")}</b>
        ${jargonNote(p.name, profile.track) && html`<div class="tiny" role="note">ⓘ ${jargonNote(p.name, profile.track)}</div>`}
        <div class="small">${p.weeks} weeks · <span style="display:inline-block">${p.days} days a week ·</span> ${p.tag}</div></span>
      <${Icon} name="right" size=${18} /></button>`)}
  </${Sheet}>`;

  return html`<${Sheet} title=${programName(meta, profile.track)} onClose=${onClose}>
    <div class="u-p16 card tint"><div style="font-size:1.9rem">${pe(meta.emoji, profile.sex)}</div>
      <p style="margin:8px 0 0;font-size:1.0625rem;line-height:1.5">${meta.intro}</p>
      <div class="small" style="margin-top:8px">${meta.note}</div></div>
    <div class="u-g8 grid2 mt12">
      <div class="card center" style="padding:12px;margin:0"><div class="stat"><div class="n">${meta.weeks}</div><div class="l">weeks</div></div></div>
      <div class="card center" style="padding:12px;margin:0"><div class="stat"><div class="n">${meta.days}</div><div class="l">days a week</div></div></div>
    </div>
    <h3 style="margin:18px 0 6px">Week 1 · about ${programMinutes(prog)} minutes each</h3>
    ${prog.weeks[0].workouts.map((w, i) => html`<div class="card mt8"><b>${w.name}</b>
      <div class="u-mt4 small">${w.exercises.map((x) => nm(x.exId)).join(' · ')}</div>
      ${days[i] != null && html`<div class="tiny" style="margin-top:6px">${DOW[days[i]]}</div>`}</div>`)}
    ${days.length > 0 && days.length !== meta.days && html`<p class="small mt12">This program has ${meta.days} workout days a week. We’ll use the first ${Math.min(days.length, meta.days)} of your days.</p>`}
    <div class="mt16">
      <button class="btn block" onClick=${() => (s.plan ? setAsk(true) : add())}>Start this program</button>
      <button class="btn ghost block mt8" onClick=${() => setPick(null)}>Back to all programs</button>
    </div>
    ${ask && html`<${Confirm} title="Switch programs?" message="This replaces your current plan. Your earlier workouts stay saved in My workouts."
      confirmLabel="Switch" onClose=${() => setAsk(false)} onConfirm=${add} />`}
  </${Sheet}>`;
}
