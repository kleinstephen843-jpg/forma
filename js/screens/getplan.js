// "Get your 4-week plan" for people who already finished onboarding: a short quiz, then the plan
// is added to the Planner. Existing routines are never changed or removed.
import { html, useState } from '../lib.js';
import { store, uid } from '../store.js';
import { Icon, Sheet, toast, confetti } from '../ui.js';
import { DOW } from '../calc.js';
import { EXERCISES } from '../data/exercises.js';
import { buildProgram } from '../programs.js';
import { FOCUS, TROUBLE, MINUTES } from './onboarding.js';

const nm = (id) => (EXERCISES.find((e) => e.id === id) || {}).name || id;

export function PlanSheet({ onClose }) {
  const p0 = store.get().profile || {};
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ focus: p0.focus || '', trouble: p0.trouble || [], minutes: p0.minutes || 30 });
  const toggleT = (id) => setF((s) => {
    if (id === 'none') return { ...s, trouble: [] };
    return { ...s, trouble: s.trouble.includes(id) ? s.trouble.filter((x) => x !== id) : [...s.trouble, id] };
  });
  const profile = { ...p0, focus: f.focus || undefined, trouble: f.trouble, minutes: f.minutes };
  const prog = step === 3 ? buildProgram(profile) : null;
  const days = [...(p0.workoutDays || [])].sort();

  function add() {
    const program = buildProgram(profile);
    store.update((s) => {
      s.profile = { ...s.profile, focus: profile.focus, trouble: profile.trouble, minutes: profile.minutes };
      s.plan = { ...program, startedAt: Date.now() };
      const mk = program.weeks[0].workouts.map((w) => ({
        id: uid(), name: `Plan: ${w.name}`, note: 'From your 4-week plan',
        exercises: w.exercises.map((x) => ({ uid: uid(), ...x })), createdAt: Date.now(), updatedAt: Date.now(),
      }));
      s.routines = [...s.routines, ...mk];
      // Only fill days that have nothing scheduled yet.
      const weekly = { ...s.schedule.weekly };
      (s.profile.workoutDays || []).slice().sort().forEach((d, i) => {
        if (!weekly[d] && mk[i]) weekly[d] = mk[i].id;
      });
      s.schedule = { ...s.schedule, weekly };
    });
    confetti();
    toast('Your plan is in the Planner');
    onClose();
  }

  const opt = (on, onClick, emoji, label, sub) => html`<button class=${'option' + (on ? ' on' : '')} onClick=${onClick}>
    <span class="emoji">${emoji}</span><span class="col"><b>${label}</b>${sub && html`<span class="small">${sub}</span>`}</span>
    <span class="check"><${Icon} name="check" size=${14} stroke=${3} /></span></button>`;

  return html`<${Sheet} title="Your 4-week plan" onClose=${onClose}>
    ${step === 0 && html`<h3>What do you want most?</h3><p class="small" style="margin:4px 0 12px">Pick one. We’ll shape your plan around it.</p>
      ${FOCUS.map((g) => opt(f.focus === g.id, () => setF({ ...f, focus: g.id }), g.emoji, g.label, g.sub))}`}
    ${step === 1 && html`<h3>Anything we should go easy on?</h3><p class="small" style="margin:4px 0 12px">Choose any that bother you. We’ll lean on gentler moves.</p>
      <div class="grid2">${TROUBLE.map((g) => html`<button class=${'option' + ((g.id === 'none' ? !f.trouble.length : f.trouble.includes(g.id)) ? ' on' : '')}
        style="flex-direction:column;align-items:flex-start;margin:0" onClick=${() => toggleT(g.id)}>
        <span class="emoji">${g.emoji}</span><b>${g.label}</b></button>`)}</div>`}
    ${step === 2 && html`<h3>How long each time?</h3><p class="small" style="margin:4px 0 12px">So your plan fits the time you really have.</p>
      <div class="chips">${MINUTES.map((m) => html`<button class=${'chip' + (f.minutes === m ? ' on' : '')} style="min-width:76px;min-height:48px"
        onClick=${() => setF({ ...f, minutes: m })}>${m} min</button>`)}</div>`}
    ${step === 3 && html`<p class="small" style="margin:0 0 12px">A gentle 4-week start. Your current workouts stay just as they are.</p>
      <div class="grid2" style="gap:8px">${prog.weeks.map((w) => html`<div class=${'card' + (w.week === 1 ? ' tint' : '')} style="padding:12px;margin:0">
        <div class="small"><b>Week ${w.week}</b></div><div class="small" style="margin-top:4px">${w.note}</div></div>`)}</div>
      <h3 style="margin:18px 0 6px">This week</h3>
      ${prog.weeks[0].workouts.map((w, i) => html`<div class="card mt8"><b>${w.name}</b>
        <div class="small" style="margin-top:4px">${w.exercises.map((x) => nm(x.exId)).join(' · ')}</div>
        <div class="tiny" style="margin-top:6px">${w.exercises.length} moves${days[i] != null ? ' · ' + DOW[days[i]] : ''}</div></div>`)}`}
    <div class="mt16">
      ${step < 3
        ? html`${step < 2 && html`<button class="btn ghost block" style="margin-bottom:8px" onClick=${() => setStep(step + 1)}>Skip this one</button>`}
            <button class="btn block" onClick=${() => setStep(step + 1)}>Continue <${Icon} name="right" size=${18} /></button>`
        : html`<button class="btn block" onClick=${add}>Add to my planner</button>`}
      ${step > 0 && html`<button class="btn ghost block mt8" onClick=${() => setStep(step - 1)}>Back</button>`}
    </div>
  </${Sheet}>`;
}
